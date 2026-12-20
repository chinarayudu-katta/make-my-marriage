# MakeMyMarriage --- Product Requirements Document (PRD)

**Version:** 1.0\
**Status:** Working baseline for implementation planning\
**Product:** MakeMyMarriage\
**Initial market:** Traditional South Indian weddings, with an initial
focus on Telugu weddings

## 1. Product vision

MakeMyMarriage is a wedding-planning workspace that helps a couple and
their families plan, coordinate, manage, and celebrate a wedding from
one place.

The product should feel simple and approachable. It should bring
together planning tasks, events, guests, invitations, expenses, vendors,
wedding information, and shared photos without requiring guests to
create accounts.

## 2. Goals

-   Give a couple and their family a shared place to coordinate wedding
    preparation.
-   Make wedding events, tasks, guests, invitations, expenses, and
    vendors easier to manage.
-   Provide a simple guest-facing wedding website and RSVP experience.
-   Allow guests to contribute photos through controlled, no-login
    links.
-   Support traditional South Indian wedding workflows, especially
    Telugu wedding functions.
-   Launch with a focused, maintainable product rather than an
    over-engineered platform.

## 3. Non-goals for the initial release

The following are not part of the initial release unless separately
approved: - A vendor marketplace or vendor login portal. - Built-in
video streaming infrastructure; use an embedded YouTube Live link. -
Automated WhatsApp Business API messaging; use native WhatsApp sharing
and manual reminders. - Travel, hotel, room allocation, and pickup/drop
management. - Seating charts, gift registry, advanced analytics, or AI
wedding assistant. - Payment collection or money transfers between
family members. - Support for every regional wedding tradition at
launch.

## 4. Users and roles

### 4.1 Organizer Admin

The bride and groom are the primary Organizer Admins. Admins have full
control over the wedding workspace, settings, members, and wedding
modules.

### 4.2 Manager

Family members or trusted helpers can be invited as Managers. Managers
can work on wedding activity modules but cannot change workspace-level
settings or manage member roles.

### 4.3 Guests

Guests do not create accounts and do not sign in. They access only the
public or token-protected functions shared with them, such as RSVP,
wedding information, and photo uploads.

## 5. Core product principles

-   One wedding is an independent workspace.
-   Multiple family members collaborate within that wedding.
-   Every private operation must be scoped to the wedding and authorized
    server-side.
-   Guest access is limited to the specific link and action provided.
-   Prefer straightforward workflows and a modular monolith.
-   Do not add infrastructure unless a real product requirement needs
    it.

## 6. Functional requirements

### 6.1 Wedding workspace and setup

-   Create a wedding workspace after signup.
-   Capture couple details, wedding title, date, description,
    cover/profile images, and preferences.
-   Store venue/location details including address, city, state,
    country, latitude, and longitude.
-   Allow authorized admins to update workspace settings.
-   Display a wedding countdown where appropriate.

### 6.2 Authentication and member management

-   Support signup, login, logout, current-user retrieval,
    forgot-password, and reset-password.
-   Signup does not require email verification.
-   Users can create a wedding or join an existing wedding through an
    invitation.
-   Admins can invite members, assign Admin or Manager roles, remove
    members, and change roles.
-   Invitation links should be unpredictable, scoped, revocable, and
    time-limited. Expiry duration and single-use policy remain to be
    confirmed.
-   Because signup email is not verified, an invitation email address
    alone must not be treated as verified identity.

### 6.3 Dashboard

-   Show wedding and couple details.
-   Show countdown, upcoming events, task progress, budget summary,
    guest/RSVP summary, vendor payment summary, and recent activity.
-   Dashboard data must be limited to the current user's authorized
    wedding workspace.

### 6.4 Event management

-   Create, view, update, and delete wedding events.
-   Capture event name, description, date/time, venue/location, image,
    and status.
-   Associate relevant guests, tasks, and expenses with events.
-   Provide calendar and list views.
-   Support configurable Telugu wedding event templates, such as
    engagement, pellikuthuru, pellikoduku, haldi, mehendi, sangeet,
    wedding, and reception.

### 6.5 Tasks and checklists

-   Create, update, assign, complete, and delete tasks.
-   Capture title, description, assigned member, event association, due
    date, priority, and status.
-   Support To Do, In Progress, and Completed states.
-   Provide filtering and sorting by status, assignee, priority, and due
    date.

### 6.6 Guests and guest groups

-   Maintain individual guests and family/guest groups.
-   Categorize guests by bride side, groom side, or shared/other.
-   Capture contact details and relevant dietary/accommodation
    preferences.
-   Support spreadsheet import.
-   Associate guests with one or more wedding events.
-   Track invitation and RSVP state per guest and event.
-   Allow a family group link while retaining individual RSVP responses.

### 6.7 Invitations and RSVP

-   Generate guest-facing invitation links and shareable invitation
    content.
-   Include couple names, wedding date, venue, event details, and RSVP
    link.
-   Support native WhatsApp sharing, copy-link, and downloadable
    invitation image/PDF where implemented.
-   Track invitation status and RSVP responses.
-   Allow guests to RSVP without creating an account.
-   Automated WhatsApp Business API messaging is excluded initially.

### 6.8 Budget and expenses

-   Track the overall wedding budget.
-   Track estimated and actual costs by category and event.
-   Capture amount, description, payment date/method, payer, advance,
    paid amount, and pending balance.
-   Attach receipts or supporting documents.
-   Track family contribution attribution: bride side, groom side,
    shared expense, and payer.
-   Provide basic budget-versus-actual and category/event summaries.
-   This module records contributions; it does not transfer money.

### 6.9 Vendor management

-   Store vendor name, category, contact information, address/location,
    booking details, event association, quotations/contracts, notes, and
    payment details.
-   Track booking amount, advance, paid amount, and remaining amount.
-   Track booking/payment status and relevant history.
-   Vendor accounts/logins are not included initially.

### 6.10 Wedding website

-   Provide a unique public wedding URL.
-   Display couple details, story, photos, wedding date/countdown,
    events, venue/map, RSVP, invitation, gallery, livestream link, and
    contact information as enabled.
-   Provide a small set of predefined themes, colors, and fonts.
-   Support public access and optional password/private-link protection.
-   Ensure responsive mobile and desktop layouts.

### 6.11 Gallery and media

-   Support albums associated with the wedding and optionally an event.
-   Allow Admins and Managers to upload media.
-   Allow guests to upload through scoped links or QR codes without
    signing in.
-   Guest uploads should be pending organizer approval before appearing
    in the shared gallery.
-   Support multi-file uploads, upload progress, file validation, and
    size limits.
-   Allow authorized users to view, download, approve, or delete media.
-   Store binary media in AWS S3; store metadata in MongoDB.
-   Do not build an image-processing pipeline in the initial release.

### 6.12 YouTube livestream

-   Allow an Admin/Manager with permission to add or update a YouTube
    Live URL.
-   Embed the link on the wedding website/guest page.
-   YouTube controls stream availability and its own privacy settings.

### 6.13 Wedding-day information and announcements

-   Publish schedules, event timings, venue details, and contact
    information.
-   Allow authorized users to publish announcements and timing updates.
-   Optionally expose selected announcements on the guest-facing
    website.

### 6.14 Notifications

-   Provide in-app notifications for relevant events.
-   Use Resend for transactional email such as member invitations,
    password resets, and selected reminders.
-   Keep email sending lightweight, in small batches, through a simple
    background worker.
-   WhatsApp reminders are manual/native sharing initially.

### 6.15 Activity history

-   Record important actions such as
    event/task/expense/guest/member/media changes.
-   Capture actor, action, target, timestamp, and useful non-sensitive
    metadata.
-   Do not store passwords, session cookies, or invitation secrets in
    activity records.

### 6.16 Future scope

Travel and accommodation management may be considered in a later
release, including arrival details, hotel information, room allocation,
and pickup/drop coordination.

## 7. High-level non-functional requirements

### Security and privacy

-   Use secure password hashing (recommended: Argon2id).
-   Use secure, HTTP-only, SameSite cookies for sessions.
-   Enforce authorization on every protected API request.
-   Keep S3 buckets private by default.
-   Use short-lived or otherwise controlled access for private media.
-   Store guest-link tokens securely and scope them to specific actions.
-   Never log passwords, cookies, session tokens, or invitation tokens.

### Performance and reliability

-   Paginate potentially large lists such as guests, media, expenses,
    and activities.
-   Add indexes for common access patterns and wedding scoping.
-   Use direct browser-to-S3 uploads with backend-issued presigned URLs.
-   Keep the app deployable as a modular monolith with a lightweight
    worker.

### Maintainability

-   Use TypeScript throughout.
-   Use Zod for request validation and Mongoose for persistence schemas.
-   Keep modules organized by business capability.
-   Use REST APIs under `/api/v1`.

## 8. Proposed technology baseline

  Area               Decision
  ------------------ -----------------------------------
  Architecture       Modular monolith
  Web application    Next.js + React
  Backend            Next.js Route Handlers / Node.js
  Language           TypeScript
  API                REST, `/api/v1`
  Database           MongoDB Atlas
  ODM                Mongoose
  Authentication     Custom authentication
  Password hashing   Argon2id (recommended)
  Sessions           Secure HTTP-only cookies
  Validation         Zod
  Media storage      AWS S3
  CDN                AWS CloudFront
  Email              Resend
  Background jobs    Lightweight Node.js worker
  Logging            Basic structured application logs

## 9. Success measures to define before launch

Suggested measures: - Number of wedding workspaces created. - Percentage
of created workspaces with at least one event and task. - Guest
invitation and RSVP completion rates. - Weekly active organizers per
wedding. - Media upload success rate. - Email delivery and failure
rates. - User-reported ease of completing core planning tasks.

Targets should be set after initial user testing rather than invented
now.

## 10. Open decisions

1.  Hosting: AWS ECS/Fargate versus Vercel or another platform.
2.  MongoDB Atlas deployment region; Mumbai (`ap-south-1`) is a
    recommendation, not a confirmed choice.
3.  Member invitation expiry duration and whether invitation tokens are
    strictly single-use.
4.  Exact privacy defaults for wedding websites and galleries.
5.  Whether the worker runs as a separate process/container in
    production; a separate lightweight process is recommended.
6.  Exact account-to-wedding membership cardinality. The initial product
    intent is one wedding workspace collaboratively managed by its
    members; confirm whether a user may ever belong to multiple
    weddings.

## 11. Release approach

Start with the essential planning journey: authentication, wedding
workspace, members, events, tasks, guests, invitations/RSVP, expenses,
vendors, wedding website, and gallery. Add announcements, notifications,
and livestream as the core workflow is stabilized. Keep
travel/accommodation and advanced features out of the first release.
