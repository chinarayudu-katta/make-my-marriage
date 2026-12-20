# MakeMyMarriage --- API Design Document

**Version:** 1.0\
**API style:** REST\
**Base path:** `/api/v1`\
**Backend:** Next.js Route Handlers / Node.js\
**Language:** TypeScript\
**Validation:** Zod

## 1. Purpose

This document defines the API conventions, endpoint inventory,
authorization expectations, request/response formats, and important
workflows for MakeMyMarriage.

The endpoint list is a proposed v1 contract. Exact field schemas and
final role permissions should be implemented from the approved product
rules and database design.

## 2. API principles

-   Use resource-oriented REST endpoints.
-   Use plural resource names.
-   Use `/api/v1` for versioning.
-   Use `GET`, `POST`, `PATCH`, and `DELETE` consistently.
-   Use JSON for ordinary request/response bodies.
-   Use secure HTTP-only session cookies for authenticated organizer
    APIs.
-   Use scoped guest tokens for public guest actions.
-   Validate input with Zod.
-   Enforce authorization on the server for every protected request.
-   Scope every wedding resource operation to the authorized
    `weddingId`.
-   Paginate large collections.
-   Do not expose raw MongoDB documents or sensitive fields.

## 3. Authentication model

### 3.1 Organizer authentication

-   Signup, login, logout, and current-user endpoints.
-   No mandatory email verification.
-   Passwords are hashed using Argon2id (recommended).
-   Sessions use secure HTTP-only cookies.
-   Password reset uses short-lived, single-use reset tokens stored as
    hashes.
-   Rate-limit signup, login, and password-reset requests.

### 3.2 Roles

-   `ADMIN`: full wedding workspace control, including settings and
    member management.
-   `MANAGER`: permitted wedding activity management; cannot manage
    workspace settings or members.
-   Guest: no account; uses narrowly scoped guest links.

### 3.3 Authorization matrix (baseline)

  ------------------------------------------------------------------------------
  Capability                         Admin            Manager              Guest
  --------------------- ------------------ ------------------ ------------------
  View private                         Yes                Yes                 No
  workspace                                                   

  Update workspace                     Yes                 No                 No
  settings                                                    

  Manage members/roles                 Yes                 No                 No

  Manage                               Yes              Yes\*                 No
  events/tasks/guests                                         

  Manage                               Yes              Yes\*                 No
  expenses/vendors                                            

  Manage albums/media                  Yes              Yes\*   Upload/view only
                                                                  by scoped link

  Approve guest uploads                Yes              Yes\*                 No

  RSVP                     No special role    No special role        Yes, scoped

  View guest website            If enabled         If enabled    Yes, subject to
                                                                      visibility
  ------------------------------------------------------------------------------

`*` Manager permissions are a proposed broad baseline. Fine-grained
restrictions may be added if the product requires them.

## 4. Standard response format

### Success

``` json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": "event_id",
    "name": "Wedding Ceremony"
  }
}
```

### Validation error

``` json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "name",
      "message": "Event name is required"
    }
  ]
}
```

### General error

``` json
{
  "success": false,
  "message": "You do not have permission to perform this action",
  "code": "FORBIDDEN"
}
```

Do not return stack traces, database internals, secrets, or sensitive
implementation details.

## 5. HTTP status conventions

  Status   Meaning
  -------- ----------------------------------------------------
  `200`    Successful read/update/action
  `201`    Resource created
  `202`    Accepted for asynchronous processing
  `204`    Successful delete with no response body
  `400`    Malformed request or invalid parameters
  `401`    Missing/invalid authentication
  `403`    Authenticated but not authorized
  `404`    Resource not found or not visible to caller
  `409`    Conflict, duplicate, or invalid state transition
  `422`    Semantically invalid input (if separated from 400)
  `429`    Rate limit exceeded
  `500`    Unexpected server error

Use `404` where appropriate to avoid disclosing whether another
wedding's resource exists.

## 6. Pagination, filtering, and sorting

For list endpoints, use a consistent query pattern:

`?page=1&limit=20&sortBy=createdAt&sortOrder=desc`

Example response:

``` json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 0
  }
}
```

Cap the maximum page size. Use cursor pagination for very large
activity/media lists if offset pagination becomes inefficient.

## 7. Endpoint inventory

All paths below are relative to `/api/v1`.

### 7.1 Authentication

  Method   Endpoint                  Access          Purpose
  -------- ------------------------- --------------- ---------------------------------
  POST     `/auth/signup`            Public          Create account and session
  POST     `/auth/login`             Public          Authenticate and create session
  POST     `/auth/logout`            Authenticated   Revoke current session
  GET      `/auth/me`                Authenticated   Get current user
  POST     `/auth/forgot-password`   Public          Request reset email
  POST     `/auth/reset-password`    Reset token     Set new password

Signup body:

``` json
{
  "name": "User Name",
  "email": "user@example.com",
  "password": "Strong-password"
}
```

Signup does not require email verification. Do not disclose whether an
email exists in forgot-password responses.

### 7.2 Weddings

  ------------------------------------------------------------------------------
  Method            Endpoint                 Access            Purpose
  ----------------- ------------------------ ----------------- -----------------
  POST              `/weddings`              Authenticated     Create wedding
                                                               workspace

  GET               `/weddings`              Authenticated     List user's
                                                               wedding
                                                               memberships

  GET               `/weddings/:weddingId`   Member            Get workspace

  PATCH             `/weddings/:weddingId`   Admin             Update workspace

  DELETE            `/weddings/:weddingId`   Admin             Archive/delete
                                                               according to
                                                               retention policy
  ------------------------------------------------------------------------------

Example create body:

``` json
{
  "title": "Ananya & Arjun Wedding",
  "couple": {
    "brideName": "Ananya",
    "groomName": "Arjun"
  },
  "weddingDate": "2027-05-15T03:30:00.000Z"
}
```

### 7.3 Members

  --------------------------------------------------------------------------------------------------
  Method            Endpoint                                     Access            Purpose
  ----------------- -------------------------------------------- ----------------- -----------------
  GET               `/weddings/:weddingId/members`               Admin/Member      List members

  POST              `/weddings/:weddingId/members/invitations`   Admin             Invite member

  POST              `/member-invitations/:token/accept`          Authenticated +   Accept invitation
                                                                 token             

  POST              `/member-invitations/:token/decline`         Token             Decline
                                                                                   invitation

  PATCH             `/weddings/:weddingId/members/:memberId`     Admin             Change
                                                                                   role/status

  DELETE            `/weddings/:weddingId/members/:memberId`     Admin             Remove member
  --------------------------------------------------------------------------------------------------

Invitation tokens must be random, scoped, revocable, and expire. Exact
expiry and single-use policy remain open. Because email is not verified,
acceptance must not rely only on a matching email address.

### 7.4 Dashboard

  Method   Endpoint                           Access   Purpose
  -------- ---------------------------------- -------- -------------------
  GET      `/weddings/:weddingId/dashboard`   Member   Dashboard summary

Return a bounded summary: wedding details, next events, task counts,
budget totals, guest RSVP counts, vendor payment summary, and recent
activity. Avoid returning every underlying record.

### 7.5 Events

  ----------------------------------------------------------------------------------------------
  Method            Endpoint                                 Access            Purpose
  ----------------- ---------------------------------------- ----------------- -----------------
  GET               `/weddings/:weddingId/events`            Member            List events

  POST              `/weddings/:weddingId/events`            Admin/Manager     Create event

  GET               `/weddings/:weddingId/events/:eventId`   Member            Get event

  PATCH             `/weddings/:weddingId/events/:eventId`   Admin/Manager     Update event

  DELETE            `/weddings/:weddingId/events/:eventId`   Admin/Manager     Delete/cancel
                                                                               event
  ----------------------------------------------------------------------------------------------

Example create body:

``` json
{
  "name": "Wedding Ceremony",
  "description": "Traditional Telugu wedding ceremony",
  "startAt": "2027-05-15T03:30:00.000Z",
  "endAt": "2027-05-15T06:30:00.000Z",
  "venue": {
    "name": "Wedding Hall",
    "address": "Example address",
    "city": "Nellore",
    "state": "Andhra Pradesh",
    "country": "India",
    "latitude": 14.4426,
    "longitude": 79.9865
  }
}
```

### 7.6 Tasks

  --------------------------------------------------------------------------------------------
  Method            Endpoint                               Access            Purpose
  ----------------- -------------------------------------- ----------------- -----------------
  GET               `/weddings/:weddingId/tasks`           Member            List/filter tasks

  POST              `/weddings/:weddingId/tasks`           Admin/Manager     Create task

  GET               `/weddings/:weddingId/tasks/:taskId`   Member            Get task

  PATCH             `/weddings/:weddingId/tasks/:taskId`   Admin/Manager     Update/complete
                                                                             task

  DELETE            `/weddings/:weddingId/tasks/:taskId`   Admin/Manager     Delete task
  --------------------------------------------------------------------------------------------

Useful filters: `status`, `priority`, `assignedTo`, `eventId`,
`dueBefore`, `dueAfter`.

### 7.7 Guest groups and guests

  ----------------------------------------------------------------------------------------------------
  Method            Endpoint                                       Access            Purpose
  ----------------- ---------------------------------------------- ----------------- -----------------
  GET               `/weddings/:weddingId/guest-groups`            Member            List groups

  POST              `/weddings/:weddingId/guest-groups`            Admin/Manager     Create group

  PATCH             `/weddings/:weddingId/guest-groups/:groupId`   Admin/Manager     Update group

  DELETE            `/weddings/:weddingId/guest-groups/:groupId`   Admin/Manager     Delete group

  GET               `/weddings/:weddingId/guests`                  Member            List/search
                                                                                     guests

  POST              `/weddings/:weddingId/guests`                  Admin/Manager     Create guest

  GET               `/weddings/:weddingId/guests/:guestId`         Member            Get guest

  PATCH             `/weddings/:weddingId/guests/:guestId`         Admin/Manager     Update guest

  DELETE            `/weddings/:weddingId/guests/:guestId`         Admin/Manager     Archive/delete
                                                                                     guest

  POST              `/weddings/:weddingId/guests/import`           Admin/Manager     Import guest
                                                                                     spreadsheet
  ----------------------------------------------------------------------------------------------------

### 7.8 Invitations and RSVP

  ---------------------------------------------------------------------------------------------------------------------
  Method            Endpoint                                                      Access            Purpose
  ----------------- ------------------------------------------------------------- ----------------- -------------------
  GET               `/weddings/:weddingId/invitations`                            Member            List
                                                                                                    invitation/RSVP
                                                                                                    records

  POST              `/weddings/:weddingId/invitations`                            Admin/Manager     Create event
                                                                                                    invitations

  POST              `/weddings/:weddingId/invitations/:invitationId/share-link`   Admin/Manager     Generate/retrieve
                                                                                                    guest link

  PATCH             `/weddings/:weddingId/invitations/:invitationId`              Admin/Manager     Update
                                                                                                    delivery/status
                                                                                                    metadata

  GET               `/public/rsvp/:token`                                         Guest token       Read RSVP form
                                                                                                    context

  POST              `/public/rsvp/:token`                                         Guest token       Submit/update
                                                                                                    permitted RSVP
  ---------------------------------------------------------------------------------------------------------------------

RSVP tokens must be scoped to the intended guest/group and event, have
an expiry/revocation policy, and grant no access to organizer APIs.
Validate party size and guest identity scope.

### 7.9 Expenses and budget

  --------------------------------------------------------------------------------------------------
  Method            Endpoint                                     Access            Purpose
  ----------------- -------------------------------------------- ----------------- -----------------
  GET               `/weddings/:weddingId/budget`                Member            Get budget
                                                                                   summary

  PATCH             `/weddings/:weddingId/budget`                Admin             Set/update budget

  GET               `/weddings/:weddingId/expenses`              Member            List expenses

  POST              `/weddings/:weddingId/expenses`              Admin/Manager     Create expense

  GET               `/weddings/:weddingId/expenses/:expenseId`   Member            Get expense

  PATCH             `/weddings/:weddingId/expenses/:expenseId`   Admin/Manager     Update expense

  DELETE            `/weddings/:weddingId/expenses/:expenseId`   Admin/Manager     Delete expense
  --------------------------------------------------------------------------------------------------

If payment instalment history is required, add a nested payments
resource rather than overwriting payment history.

### 7.10 Vendors

  ------------------------------------------------------------------------------------------------
  Method            Endpoint                                   Access            Purpose
  ----------------- ------------------------------------------ ----------------- -----------------
  GET               `/weddings/:weddingId/vendors`             Member            List vendors

  POST              `/weddings/:weddingId/vendors`             Admin/Manager     Create vendor

  GET               `/weddings/:weddingId/vendors/:vendorId`   Member            Get vendor

  PATCH             `/weddings/:weddingId/vendors/:vendorId`   Admin/Manager     Update vendor

  DELETE            `/weddings/:weddingId/vendors/:vendorId`   Admin/Manager     Delete vendor
  ------------------------------------------------------------------------------------------------

### 7.11 Wedding website

  -------------------------------------------------------------------------------------------------
  Method            Endpoint                                   Access            Purpose
  ----------------- ------------------------------------------ ----------------- ------------------
  GET               `/public/weddings/:slug`                   Public/website    Read published
                                                               policy            website data

  POST              `/public/weddings/:slug/unlock`            Public, if        Validate website
                                                               password          password
                                                               protected         

  PATCH             `/weddings/:weddingId/website`             Admin             Update website
                                                                                 settings/content

  POST              `/weddings/:weddingId/website/publish`     Admin             Publish website

  POST              `/weddings/:weddingId/website/unpublish`   Admin             Unpublish website
  -------------------------------------------------------------------------------------------------

Only explicitly public fields should be returned by the public endpoint.
Do not serialize the complete wedding document.

### 7.12 Albums and media

  ------------------------------------------------------------------------------------------------------
  Method            Endpoint                                         Access            Purpose
  ----------------- ------------------------------------------------ ----------------- -----------------
  GET               `/weddings/:weddingId/albums`                    Member            List albums

  POST              `/weddings/:weddingId/albums`                    Admin/Manager     Create album

  PATCH             `/weddings/:weddingId/albums/:albumId`           Admin/Manager     Update album

  DELETE            `/weddings/:weddingId/albums/:albumId`           Admin/Manager     Delete album

  POST              `/weddings/:weddingId/uploads/presign`           Authorized        Request presigned
                                                                     uploader          upload

  POST              `/weddings/:weddingId/uploads/complete`          Authorized        Confirm upload
                                                                     uploader          and create
                                                                                       metadata

  GET               `/weddings/:weddingId/media`                     Member            List media

  PATCH             `/weddings/:weddingId/media/:mediaId/approval`   Admin/Manager     Approve/reject
                                                                                       guest media

  DELETE            `/weddings/:weddingId/media/:mediaId`            Admin/Manager     Delete media

  POST              `/public/media-upload/:token/presign`            Guest upload      Request guest
                                                                     token             upload URL

  POST              `/public/media-upload/:token/complete`           Guest upload      Complete guest
                                                                     token             upload

  GET               `/public/weddings/:slug/gallery`                 Website policy    Read approved
                                                                                       public gallery
  ------------------------------------------------------------------------------------------------------

Upload flow: 1. Client requests a presigned URL. 2. API checks
user/guest permission, file type, size, album, and wedding scope. 3. API
returns a short-lived presigned S3 URL and required headers. 4. Client
uploads directly to S3. 5. Client calls completion endpoint. 6. API
records metadata; guest uploads enter `PENDING` approval.

### 7.13 Livestream and announcements

  ------------------------------------------------------------------------------------------------------------
  Method            Endpoint                                               Access            Purpose
  ----------------- ------------------------------------------------------ ----------------- -----------------
  PATCH             `/weddings/:weddingId/livestream`                      Admin/Manager     Set/update
                                                                                             YouTube Live URL

  GET               `/public/weddings/:slug/livestream`                    Website policy    Read published
                                                                                             livestream
                                                                                             details

  GET               `/weddings/:weddingId/announcements`                   Member            List
                                                                                             announcements

  POST              `/weddings/:weddingId/announcements`                   Admin/Manager     Create
                                                                                             announcement

  PATCH             `/weddings/:weddingId/announcements/:announcementId`   Admin/Manager     Update
                                                                                             announcement

  DELETE            `/weddings/:weddingId/announcements/:announcementId`   Admin/Manager     Delete
                                                                                             announcement

  GET               `/public/weddings/:slug/announcements`                 Website policy    Read
                                                                                             guest-visible
                                                                                             announcements
  ------------------------------------------------------------------------------------------------------------

### 7.14 Notifications and activity

  ---------------------------------------------------------------------------------------------
  Method            Endpoint                                Access            Purpose
  ----------------- --------------------------------------- ----------------- -----------------
  GET               `/notifications`                        Authenticated     List current
                                                                              user's
                                                                              notifications

  PATCH             `/notifications/:notificationId/read`   Owner             Mark notification
                                                                              read

  POST              `/notifications/read-all`               Authenticated     Mark all current
                                                                              user's
                                                                              notifications
                                                                              read

  GET               `/weddings/:weddingId/activities`       Member            Read wedding
                                                                              activity feed
  ---------------------------------------------------------------------------------------------

## 8. Important workflow details

### 8.1 Signup and create wedding

1.  `POST /auth/signup`.
2.  Server validates, hashes password, creates user, and starts session.
3.  User calls `POST /weddings`.
4.  Server creates wedding and initial Admin membership.
5.  Return workspace summary.

### 8.2 Invite and join member

1.  Admin calls `POST /weddings/:weddingId/members/invitations`.
2.  Server creates a random token, stores its hash and expiry, and
    queues email.
3.  Invitee opens link and signs in or signs up.
4.  Invitee accepts using the token.
5.  Server validates token, expiry, revocation, and invitation state.
6.  Server creates membership and consumes/revokes the token according
    to the final policy.

### 8.3 Guest RSVP

1.  Organizer creates event invitation for a guest or guest group.
2.  Guest receives a link.
3.  Guest opens `GET /public/rsvp/:token`.
4.  Guest submits `POST /public/rsvp/:token`.
5.  Server updates only the RSVP record(s) covered by the token.
6.  Organizer sees updated RSVP counts.

### 8.4 Guest photo upload

1.  Organizer creates an album and guest upload link/QR code.
2.  Guest requests a presigned upload URL using the scoped token.
3.  Guest uploads directly to S3.
4.  Completion endpoint creates media metadata with `PENDING` approval.
5.  Organizer/Manager reviews and approves or rejects.
6.  Approved media appears in the gallery according to visibility rules.

### 8.5 Email notification

1.  API/business service creates an `emailJobs` record.
2.  Worker atomically claims a small batch.
3.  Worker sends through Resend.
4.  Worker records success/failure and retries transient failures with
    capped backoff.

## 9. Security requirements

-   Authenticate private routes using the session cookie.
-   Use CSRF protections appropriate to cookie-authenticated
    state-changing requests (SameSite policy plus Origin/CSRF token
    strategy).
-   Rate-limit authentication, public token, RSVP, and upload
    authorization endpoints.
-   Validate all route params, query params, and bodies using Zod.
-   Enforce wedding membership and role checks server-side.
-   Validate that referenced records belong to the same wedding.
-   Store token hashes, not raw invitation/reset tokens.
-   Use short-lived presigned upload URLs and strict S3 object key
    construction.
-   Validate file MIME type and size; do not trust filename extensions
    alone.
-   Avoid leaking whether private resources exist across wedding
    boundaries.
-   Keep secrets and personal data out of logs.

## 10. API implementation conventions

Suggested module structure:

``` text
src/modules/events/
  event.routes.ts
  event.schemas.ts
  event.service.ts
  event.repository.ts
  event.types.ts
```

Route Handlers should remain thin: 1. Parse request. 2. Validate with
Zod. 3. Authenticate. 4. Authorize wedding and action. 5. Call service.
6. Map domain result to HTTP response.

Service layer owns business rules. Repository layer owns Mongoose
queries and must require wedding scope for wedding-owned data.

## 11. Testing strategy

-   Unit tests for validation and domain services.
-   API integration tests for create/read/update/delete flows.
-   Authorization tests for Admin versus Manager.
-   Cross-wedding isolation tests: user from Wedding A must not access
    Wedding B data.
-   Guest token scope and expiry tests.
-   RSVP state and duplicate submission tests.
-   Upload authorization, size/type, and completion tests.
-   Email worker retry and duplicate-claim tests.
-   Contract tests for standard response/error envelopes.

## 12. Open API decisions

1.  Exact Admin/Manager permissions for each module.
2.  Invitation expiry duration and single-use behavior.
3.  Guest RSVP link behavior for family groups and individual responses.
4.  Public/private website and gallery defaults.
5.  Upload limits and allowed file types.
6.  Whether API list pagination uses page/limit everywhere or cursor
    pagination for high-volume media/activity.
7.  Exact API behavior for workspace deletion/archive and data
    retention.
