# MakeMyMarriage --- Database Design Document

**Version:** 1.0\
**Database:** MongoDB Atlas\
**ODM:** Mongoose\
**Language:** TypeScript

## 1. Purpose and principles

This document defines the proposed MongoDB collections, relationships,
common fields, indexes, and data rules for MakeMyMarriage.

Design principles: - Every wedding is an independent workspace. -
Wedding-owned documents carry `weddingId`. - Keep growing collections
separate rather than embedding unlimited arrays in a wedding document. -
Store references between entities where records have independent
lifecycles. - Store media files in S3; MongoDB stores metadata only. -
Validate incoming data with Zod and persistence structure with
Mongoose. - Enforce authorization in services, not only in schemas or
UI.

## 2. Collection overview

  -----------------------------------------------------------------------
  Collection              Purpose                 Ownership
  ----------------------- ----------------------- -----------------------
  `users`                 User identity and       Global
                          password hash           

  `sessions`              Server-side session     User
                          records                 

  `weddings`              Workspace and couple    Root workspace
                          details                 

  `weddingMembers`        User membership and     Wedding
                          role in a wedding       

  `events`                Wedding functions and   Wedding
                          venues                  

  `tasks`                 Planning tasks and      Wedding
                          assignments             

  `guestGroups`           Family/guest groups     Wedding

  `guests`                Individual guest        Wedding
                          records                 

  `invitations`           Event invitation and    Wedding
                          RSVP tracking           

  `expenses`              Budget and expense      Wedding
                          records                 

  `vendors`               Vendor details and      Wedding
                          bookings                

  `albums`                Gallery albums          Wedding

  `media`                 S3 object metadata and  Wedding
                          approval state          

  `announcements`         Wedding updates         Wedding

  `notifications`         In-app notification     User and optionally
                          records                 wedding

  `activities`            Audit/activity history  Wedding

  `emailJobs`             Background email queue  System / optional
                                                  wedding
  -----------------------------------------------------------------------

## 3. Common conventions

### 3.1 Identifiers

Use MongoDB `ObjectId` for internal identifiers. API responses should
expose stable string IDs, not raw internal Mongoose objects.

### 3.2 Timestamps

Use `createdAt` and `updatedAt` consistently with Mongoose timestamps.
Use explicit domain dates for wedding/event dates.

### 3.3 Wedding ownership

Most collections include:

``` ts
{
  weddingId: Types.ObjectId;
}
```

Every query for wedding-owned data must include the authorized
`weddingId`.

### 3.4 Soft deletion

Use `deletedAt` only where recovery/audit needs justify it. Avoid
applying soft delete indiscriminately. For guest/media records, decide
retention and deletion behavior before launch.

## 4. Collection designs

The following are logical schema designs. Exact optionality and enum
values should be finalized in implementation.

### 4.1 `users`

Purpose: account identity and authentication.

``` ts
type User = {
  _id: ObjectId;
  name: string;
  email: string;              // normalized lowercase
  passwordHash: string;
  status: "ACTIVE" | "DISABLED";
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};
```

Rules: - Unique index on normalized `email`. - Never return
`passwordHash` in API responses. - Signup does not require email
verification. - Add password-reset token records or a dedicated
reset-token collection if reset lifecycle needs separate tracking; store
only token hashes and expiry.

### 4.2 `sessions`

Purpose: server-side session lifecycle.

``` ts
type Session = {
  _id: ObjectId;
  userId: ObjectId;
  tokenHash: string;
  expiresAt: Date;
  revokedAt?: Date;
  createdAt: Date;
  lastUsedAt?: Date;
  userAgent?: string;
};
```

Indexes: - Unique `tokenHash`. - `userId`. - TTL index on `expiresAt`
where appropriate; application logic must still reject expired sessions.

### 4.3 `weddings`

Purpose: root workspace and couple information.

``` ts
type Wedding = {
  _id: ObjectId;
  slug: string;
  title: string;
  couple: {
    brideName: string;
    groomName: string;
    story?: string;
    coverImageKey?: string;
    profileImageKey?: string;
  };
  weddingDate?: Date;
  description?: string;
  venue?: Location;
  websiteSettings: {
    visibility: "PUBLIC" | "PRIVATE" | "PASSWORD";
    passwordHash?: string;
    themeId?: string;
  };
  status: "ACTIVE" | "ARCHIVED";
  createdBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

type Location = {
  name?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode?: string;
  latitude: number;
  longitude: number;
  googleMapsUrl?: string;
};
```

Indexes: - Unique `slug`. - `status`. - Optional date index for upcoming
wedding lists if required.

### 4.4 `weddingMembers`

Purpose: connect users to a wedding and define role.

``` ts
type WeddingMember = {
  _id: ObjectId;
  weddingId: ObjectId;
  userId: ObjectId;
  role: "ADMIN" | "MANAGER";
  status: "ACTIVE" | "INVITED" | "REMOVED";
  invitedBy?: ObjectId;
  joinedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};
```

Indexes: - Unique compound `{ weddingId: 1, userId: 1 }`. -
`{ userId: 1, status: 1 }`. - `{ weddingId: 1, role: 1, status: 1 }`.

A user-to-wedding cardinality rule is still to be confirmed. The initial
product intent is a wedding collaboratively managed by its members.

### 4.5 `events`

Purpose: functions such as engagement, haldi, wedding, and reception.

``` ts
type Event = {
  _id: ObjectId;
  weddingId: ObjectId;
  name: string;
  description?: string;
  startAt: Date;
  endAt?: Date;
  venue?: Location;
  imageKey?: string;
  status: "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";
  createdBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
};
```

Indexes: - `{ weddingId: 1, startAt: 1 }`. -
`{ weddingId: 1, status: 1 }`.

Store dates as UTC instants and define the wedding's display timezone so
local event times are rendered correctly.

### 4.6 `tasks`

Purpose: planning checklist and assignment.

``` ts
type Task = {
  _id: ObjectId;
  weddingId: ObjectId;
  eventId?: ObjectId;
  title: string;
  description?: string;
  assignedTo?: ObjectId;
  dueAt?: Date;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "TODO" | "IN_PROGRESS" | "COMPLETED";
  createdBy: ObjectId;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};
```

Indexes: - `{ weddingId: 1, status: 1, dueAt: 1 }`. -
`{ weddingId: 1, assignedTo: 1, status: 1 }`. -
`{ weddingId: 1, eventId: 1 }`.

### 4.7 `guestGroups`

Purpose: represent families or guest groups.

``` ts
type GuestGroup = {
  _id: ObjectId;
  weddingId: ObjectId;
  name: string;
  side: "BRIDE" | "GROOM" | "SHARED";
  primaryContactName?: string;
  primaryContactPhone?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
};
```

Indexes: - `{ weddingId: 1, side: 1 }`. - `{ weddingId: 1, name: 1 }`.

### 4.8 `guests`

Purpose: individual invitees and their contact/preferences.

``` ts
type Guest = {
  _id: ObjectId;
  weddingId: ObjectId;
  guestGroupId?: ObjectId;
  name: string;
  phone?: string;
  email?: string;
  side: "BRIDE" | "GROOM" | "SHARED";
  dietaryPreference?: string;
  accommodationPreference?: string;
  notes?: string;
  status: "ACTIVE" | "ARCHIVED";
  createdAt: Date;
  updatedAt: Date;
};
```

Indexes: - `{ weddingId: 1, name: 1 }`. -
`{ weddingId: 1, guestGroupId: 1 }`. - Optional normalized phone/email
indexes only if deduplication/search requirements are defined.

### 4.9 `invitations`

Purpose: track invitations and event-specific RSVP responses.

``` ts
type Invitation = {
  _id: ObjectId;
  weddingId: ObjectId;
  guestId: ObjectId;
  eventId: ObjectId;
  deliveryMethod?: "LINK" | "WHATSAPP" | "EMAIL" | "MANUAL";
  invitationStatus: "DRAFT" | "SENT" | "VIEWED";
  rsvpStatus: "PENDING" | "ACCEPTED" | "DECLINED";
  partySize?: number;
  responseNote?: string;
  respondedAt?: Date;
  guestTokenHash?: string;
  tokenExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};
```

Indexes: - Unique `{ weddingId: 1, guestId: 1, eventId: 1 }` if one
invitation per guest/event is the intended rule. -
`{ weddingId: 1, eventId: 1, rsvpStatus: 1 }`. - Unique sparse
`guestTokenHash` if token is stored on this record.

If family-level RSVP links are required, the token may resolve to a
guest group and allow each guest response separately. Model that
explicitly rather than treating one family response as the status for
every individual.

### 4.10 `expenses`

Purpose: budget, payment, and family contribution tracking.

``` ts
type Expense = {
  _id: ObjectId;
  weddingId: ObjectId;
  eventId?: ObjectId;
  vendorId?: ObjectId;
  title: string;
  category: string;
  estimatedAmount?: number;
  totalAmount: number;
  paidAmount: number;
  currency: string;
  payerUserId?: ObjectId;
  contributionSide: "BRIDE" | "GROOM" | "SHARED";
  paymentStatus: "UNPAID" | "PARTIAL" | "PAID";
  paymentMethod?: string;
  paymentDate?: Date;
  receiptMediaId?: ObjectId;
  notes?: string;
  createdBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
};
```

Rules: - Validate amounts as non-negative. - Define currency
consistently per wedding or expense. - Remaining balance is
`totalAmount - paidAmount`; do not allow paid amount to exceed total
unless overpayment is an explicit supported case. - For multiple
instalments, consider a separate `expensePayments` collection rather
than repeatedly overwriting a single payment date/method.

Indexes: - `{ weddingId: 1, category: 1 }`. -
`{ weddingId: 1, eventId: 1 }`. - `{ weddingId: 1, paymentStatus: 1 }`.

### 4.11 `vendors`

Purpose: vendor contact, booking, and payment summary.

``` ts
type Vendor = {
  _id: ObjectId;
  weddingId: ObjectId;
  name: string;
  category: string;
  phone?: string;
  email?: string;
  location?: Location;
  eventIds: ObjectId[];
  bookingAmount?: number;
  advancePaid?: number;
  remainingAmount?: number;
  bookingStatus: "LEAD" | "CONTACTED" | "BOOKED" | "CANCELLED";
  paymentStatus: "UNPAID" | "PARTIAL" | "PAID";
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
};
```

Indexes: - `{ weddingId: 1, category: 1 }`. -
`{ weddingId: 1, bookingStatus: 1 }`.

If vendor payment history becomes important, use a separate vendor
payment collection or link vendor bookings to expenses.

### 4.12 `albums`

Purpose: group photos/videos by event or theme.

``` ts
type Album = {
  _id: ObjectId;
  weddingId: ObjectId;
  eventId?: ObjectId;
  title: string;
  description?: string;
  visibility: "PUBLIC" | "PRIVATE";
  createdBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
};
```

Indexes: - `{ weddingId: 1, eventId: 1 }`.

### 4.13 `media`

Purpose: metadata for files stored in S3.

``` ts
type Media = {
  _id: ObjectId;
  weddingId: ObjectId;
  albumId?: ObjectId;
  eventId?: ObjectId;
  s3Key: string;
  originalFileName: string;
  mimeType: string;
  sizeBytes: number;
  mediaType: "IMAGE" | "VIDEO" | "DOCUMENT";
  uploadedByUserId?: ObjectId;
  guestUploaderLabel?: string;
  source: "ORGANIZER" | "GUEST";
  approvalStatus: "NOT_REQUIRED" | "PENDING" | "APPROVED" | "REJECTED";
  createdAt: Date;
  updatedAt: Date;
};
```

Indexes: -
`{ weddingId: 1, albumId: 1, approvalStatus: 1, createdAt: -1 }`. -
`{ weddingId: 1, eventId: 1 }`. - Unique `s3Key`.

Do not store file bytes in MongoDB. Validate file type and size before
issuing upload authorization and verify upload completion.

### 4.14 `announcements`

Purpose: publish schedule changes and wedding-day updates.

``` ts
type Announcement = {
  _id: ObjectId;
  weddingId: ObjectId;
  title: string;
  message: string;
  publishToGuests: boolean;
  publishedAt?: Date;
  createdBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
};
```

Indexes: - `{ weddingId: 1, publishedAt: -1 }`.

### 4.15 `notifications`

Purpose: in-app notifications.

``` ts
type Notification = {
  _id: ObjectId;
  userId: ObjectId;
  weddingId?: ObjectId;
  type: string;
  title: string;
  message: string;
  readAt?: Date;
  targetUrl?: string;
  createdAt: Date;
};
```

Indexes: - `{ userId: 1, readAt: 1, createdAt: -1 }`. -
`{ weddingId: 1, createdAt: -1 }`.

### 4.16 `activities`

Purpose: audit-friendly activity feed.

``` ts
type Activity = {
  _id: ObjectId;
  weddingId: ObjectId;
  actorUserId?: ObjectId;
  actorLabel?: string;
  action: string;
  entityType: string;
  entityId?: ObjectId;
  summary: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
};
```

Indexes: - `{ weddingId: 1, createdAt: -1 }`. -
`{ weddingId: 1, entityType: 1, entityId: 1 }`.

Do not put secrets or unnecessary personal data in metadata.

### 4.17 `emailJobs`

Purpose: lightweight background email queue.

``` ts
type EmailJob = {
  _id: ObjectId;
  to: string;
  template: string;
  payload: Record<string, unknown>;
  weddingId?: ObjectId;
  status: "PENDING" | "PROCESSING" | "SENT" | "FAILED";
  attempts: number;
  scheduledAt: Date;
  lockedAt?: Date;
  lockOwner?: string;
  sentAt?: Date;
  lastError?: string;
  createdAt: Date;
  updatedAt: Date;
};
```

Indexes: - `{ status: 1, scheduledAt: 1 }`. -
`{ status: 1, lockedAt: 1 }` for stale-lease recovery.

Use atomic job claiming and a bounded retry policy. Avoid storing
secrets in payloads.

## 5. Relationship overview

``` mermaid
erDiagram
    USERS ||--o{ WEDDING_MEMBERS : joins
    WEDDINGS ||--o{ WEDDING_MEMBERS : has
    WEDDINGS ||--o{ EVENTS : contains
    WEDDINGS ||--o{ TASKS : contains
    WEDDINGS ||--o{ GUEST_GROUPS : contains
    GUEST_GROUPS ||--o{ GUESTS : groups
    WEDDINGS ||--o{ GUESTS : contains
    GUESTS ||--o{ INVITATIONS : receives
    EVENTS ||--o{ INVITATIONS : targets
    WEDDINGS ||--o{ EXPENSES : tracks
    WEDDINGS ||--o{ VENDORS : manages
    WEDDINGS ||--o{ ALBUMS : contains
    ALBUMS ||--o{ MEDIA : contains
    WEDDINGS ||--o{ ANNOUNCEMENTS : publishes
    USERS ||--o{ NOTIFICATIONS : receives
    WEDDINGS ||--o{ ACTIVITIES : records
```

## 6. Index strategy

Start with indexes supporting: - Unique user email. - Unique wedding
slug. - Membership lookup by `weddingId` and `userId`. - Wedding-scoped
lists sorted by date/created time. - Common status filters. - Guest
search and group membership. - RSVP status by event. - Media listing by
album and approval status. - User notifications by unread/read state. -
Pending email job scheduling.

Do not add indexes for every field. Measure actual query patterns and
index only useful access paths.

## 7. Validation and consistency rules

-   Zod validates API input before service execution.
-   Mongoose schemas enforce types, required fields, enums, and basic
    constraints.
-   Validate every referenced record belongs to the same `weddingId`.
-   Validate `eventId`, `guestId`, `vendorId`, and `albumId` references
    within the current wedding.
-   Enforce role authorization separately from schema validation.
-   Use transactions for operations that must update multiple documents
    atomically.
-   Avoid storing derived values if they can be safely calculated; if
    storing summaries for performance, define how they stay consistent.

## 8. Security and privacy

-   Exclude `passwordHash`, session token hashes, guest token hashes,
    and reset-token hashes from ordinary API serialization.
-   Store only hashes of opaque tokens.
-   Keep S3 private.
-   Restrict media reads based on wedding/album visibility and guest
    link scope.
-   Use least-privilege database and AWS credentials.
-   Do not log secrets.
-   Define retention/deletion behavior for guest records and media.

## 9. Sample document examples

### Wedding

``` json
{
  "_id": "ObjectId",
  "slug": "ananya-and-arjun",
  "title": "Ananya & Arjun Wedding",
  "couple": {
    "brideName": "Ananya",
    "groomName": "Arjun"
  },
  "weddingDate": "2027-05-15T03:30:00.000Z",
  "status": "ACTIVE"
}
```

### Task

``` json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "title": "Confirm wedding photographer",
  "priority": "HIGH",
  "status": "IN_PROGRESS"
}
```

### Media metadata

``` json
{
  "_id": "ObjectId",
  "weddingId": "ObjectId",
  "albumId": "ObjectId",
  "s3Key": "weddings/{weddingId}/gallery/{albumId}/photo-001.jpg",
  "mimeType": "image/jpeg",
  "sizeBytes": 2048000,
  "source": "GUEST",
  "approvalStatus": "PENDING"
}
```

## 10. Open database decisions

1.  Can a user belong to more than one wedding workspace?
2.  Should member invitations and guest RSVP links be separate
    collections, or should the final schema use a unified
    token/invitation abstraction? Keep separate scopes even if
    implementation shares helpers.
3.  Confirm invitation expiry and single-use behavior.
4.  Confirm gallery visibility defaults and guest upload retention.
5.  Decide whether expense payments need a separate collection for
    instalment history.
6.  Decide whether password reset tokens use a separate collection or
    fields on the user record.

## 11. Implementation checklist

-   Define TypeScript interfaces and Mongoose schemas.
-   Add unique and compound indexes.
-   Add Zod request schemas.
-   Add repository/service functions with wedding scoping.
-   Add reference ownership checks.
-   Add seed data for local development.
-   Add tests for uniqueness, validation, authorization, and
    cross-wedding isolation.
-   Document backup and restore procedure before production launch.
