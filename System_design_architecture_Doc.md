# MakeMyMarriage --- System Design & Architecture Document

**Version:** 1.0\
**Status:** Architecture baseline; deployment decisions partly open

## 1. Purpose

This document describes the proposed application architecture, major
components, data flows, security boundaries, and operational approach
for MakeMyMarriage.

The design prioritizes a simple, maintainable system for a wedding
workspace shared by a couple and their family. It intentionally avoids
microservices and unnecessary infrastructure.

## 2. Architecture summary

Use a **modular monolith**: - One Next.js application provides the web
UI and REST API through Route Handlers. - Business capabilities are
separated into modules within the same codebase. - MongoDB Atlas is the
primary application database. - AWS S3 stores uploaded files; CloudFront
delivers eligible media. - A lightweight Node.js worker processes queued
background email jobs. - Resend provides transactional email delivery.

A modular monolith is not a microservice architecture. Modules share a
deployment and repository while maintaining clear ownership of business
logic.

## 3. High-level component view

``` mermaid
flowchart TD
    Browser[Organizer / Manager / Guest Browser]
    CDN[CloudFront CDN]
    Web[Next.js Web Application]
    API[REST API - Route Handlers]
    Auth[Authentication and Authorization]
    Modules[Domain Modules]
    DB[(MongoDB Atlas)]
    S3[(Private AWS S3 Bucket)]
    Resend[Resend Email API]
    Jobs[(Email Jobs Collection)]
    Worker[Lightweight Node.js Worker]

    Browser --> CDN
    Browser --> Web
    Web --> API
    API --> Auth
    Auth --> Modules
    Modules --> DB
    Browser -->|Presigned upload| S3
    API -->|Issue presigned URL| S3
    API --> Jobs
    Worker --> Jobs
    Worker --> Resend
    Worker --> DB
    CDN -->|Authorized media delivery policy| S3
```

## 4. Technology decisions

  Layer               Decision
  ------------------- -----------------------------------
  Frontend            Next.js + React
  Backend             Next.js Route Handlers / Node.js
  Language            TypeScript everywhere
  Architecture        Modular monolith
  API                 REST, versioned under `/api/v1`
  Database            MongoDB Atlas
  ODM                 Mongoose
  Authentication      Custom authentication
  Password hashing    Argon2id recommended
  Session transport   Secure HTTP-only cookies
  Validation          Zod
  File storage        AWS S3
  CDN                 CloudFront
  Email               Resend
  Background jobs     Lightweight Node.js worker
  Logging             Basic structured application logs

## 5. Application layers

### 5.1 Presentation layer

-   Next.js App Router pages and layouts.
-   Server Components for server-rendered/read-oriented UI where
    appropriate.
-   Client Components for interactive controls.
-   UI must not be trusted to enforce permissions; server-side
    authorization is authoritative.

### 5.2 API layer

-   Route Handlers expose REST endpoints.
-   Parse and validate input using Zod.
-   Authenticate the request where required.
-   Resolve wedding membership and role permissions.
-   Call module services and return consistent response envelopes.
-   Avoid returning raw Mongoose documents.

### 5.3 Domain modules

Suggested modules: - `auth` - `wedding` - `members` - `events` -
`tasks` - `guests` - `invitations` - `expenses` - `vendors` -
`website` - `gallery` - `announcements` - `notifications` - `activity`

Each module owns its business rules, services, validation schemas, and
persistence access for that capability.

### 5.4 Shared infrastructure

-   Database connection and model registry.
-   Authentication/session helpers.
-   Authorization helpers.
-   Zod schemas and common response utilities.
-   S3 storage adapter and presigned URL generation.
-   Resend email adapter.
-   Logging and error utilities.

## 6. Authentication and authorization

### 6.1 Account flow

1.  User submits name, email, and password.
2.  Server validates input.
3.  Server hashes the password using Argon2id.
4.  Server creates the account.
5.  Server creates an authenticated session and sets a secure HTTP-only
    cookie.
6.  User can create a wedding or accept an invitation to join one.

Email verification is intentionally not required at signup or invitation
acceptance.

### 6.2 Session handling

-   Use opaque, high-entropy session identifiers.
-   Store only a hash of the session token in the database if
    server-side sessions are persisted.
-   Set cookies with `HttpOnly`, `Secure` in production, and an
    appropriate `SameSite` policy.
-   Enforce session expiry and revocation.
-   Rotate session identifiers after login and sensitive account
    changes.
-   Add rate limits to login and password-reset endpoints.

### 6.3 Roles

-   `ADMIN`: full workspace control, including settings and member
    management.
-   `MANAGER`: access to permitted wedding activity modules; cannot
    manage workspace settings or membership.
-   Guests have no application account or role. Their token grants only
    a specific guest action.

Authorization must be checked on the server for every wedding-scoped
operation. Never rely only on a client-supplied `weddingId`.

### 6.4 Invitation security

-   Generate cryptographically random invitation tokens.
-   Store token hashes rather than raw tokens.
-   Scope tokens to a wedding and intended action.
-   Support expiry and revocation.
-   Decide whether acceptance is single-use and set an expiry duration
    before launch.
-   Do not treat an unverified email address as proof of identity.

## 7. Database and tenancy boundary

MongoDB Atlas is the primary database. Mongoose models represent users,
weddings, memberships, events, tasks, guests, invitations, expenses,
vendors, albums, media, notifications, activity, sessions, and email
jobs.

Every wedding-owned document includes `weddingId`. For every request: 1.
Authenticate the user (unless the endpoint is deliberately
public/token-based). 2. Resolve membership for the requested wedding. 3.
Check the required role/permission. 4. Query and mutate data using the
authorized wedding scope. 5. Avoid cross-wedding reads or writes.

Do not place all wedding data in one giant document. Use separate
collections and references for growing lists.

## 8. Media storage architecture

### 8.1 Storage

-   Keep the S3 bucket private.
-   Store media binary objects in S3, not MongoDB.
-   Store metadata and ownership/approval state in MongoDB.
-   Use logical object key prefixes, for example:
    -   `weddings/{weddingId}/cover/`
    -   `weddings/{weddingId}/couple/`
    -   `weddings/{weddingId}/gallery/{albumId}/`
    -   `weddings/{weddingId}/receipts/`
    -   `weddings/{weddingId}/documents/`

### 8.2 Upload flow

1.  Browser requests an upload authorization from the API.
2.  API authenticates/authorizes the user or validates the guest upload
    token.
3.  API validates file type, size, target album, and permissions.
4.  API creates a short-lived presigned S3 upload URL.
5.  Browser uploads directly to S3.
6.  Browser calls completion endpoint.
7.  API verifies expected object metadata as appropriate and
    creates/updates the media record.
8.  Guest uploads are marked `PENDING_APPROVAL`.

No image resizing or processing pipeline is planned initially.

### 8.3 Delivery and privacy

-   CloudFront may deliver approved public media.
-   Private media requires controlled access, such as short-lived signed
    delivery URLs/cookies or an authenticated media endpoint.
-   Do not make the whole bucket public.
-   Define website/gallery privacy defaults before launch.

## 9. Email and background processing

### 9.1 Email queue

Store email jobs in MongoDB. Suggested fields: - `to` - `template` -
`payload` - `status`: `PENDING`, `PROCESSING`, `SENT`, `FAILED` -
`attempts` - `scheduledAt` - `lockedAt` / lease metadata - `lastError`
(sanitized) - timestamps

### 9.2 Worker behavior

-   Run a lightweight Node.js worker from the same repository.
-   Fetch small batches, for example 10 jobs at a time.
-   Atomically claim jobs to avoid two workers processing the same job.
-   Send using Resend with bounded concurrency.
-   Mark success or failure.
-   Retry transient failures with capped backoff.
-   Move permanently failing jobs to a terminal failed state for
    inspection.
-   Make processing idempotent where possible.

A separate worker process is recommended; exact production hosting
topology remains open. Redis, Kafka, and a large queue platform are not
required initially.

## 10. Location model

Use a reusable location shape for wedding venues, events, vendors, and
future accommodation:

``` ts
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

Validate latitude from -90 to 90 and longitude from -180 to 180. Use a
GeoJSON `Point` and `2dsphere` index only if proximity queries become a
real requirement.

## 11. Logging and error handling

Use basic structured application logs initially. Log: - Application
startup/shutdown. - Authentication failures (without credentials or
tokens). - Authorization denials. - Unexpected API errors. - Database
connection/errors. - Email delivery failures. - Upload failures. -
Important business actions where useful.

Never log passwords, cookies, session tokens, invitation tokens, reset
tokens, or sensitive guest details unnecessarily.

Return consistent API error responses. Do not expose stack traces or
internal database errors to clients.

## 12. Deployment and environments

Recommended environments: - Local development. - Staging/test. -
Production.

Use environment-specific secrets and database credentials. Back up
MongoDB Atlas and define restore procedures. Use least-privilege AWS IAM
permissions for S3 and delivery configuration.

**Hosting is not finalized.** Options previously discussed include: -
Next.js and worker on AWS ECS/Fargate. - Next.js on Vercel with the
worker hosted separately.

The choice should be made based on operational comfort, cost, worker
requirements, and deployment needs. AWS S3/CloudFront selection does not
by itself mean the application must run on AWS.

MongoDB Atlas Mumbai region (`ap-south-1`) is a recommendation, not a
confirmed deployment decision.

## 13. Reliability and performance

-   Add indexes for `weddingId` and common filter/sort patterns.
-   Paginate guests, expenses, media, activities, and notifications.
-   Use atomic updates for queue job claiming.
-   Use MongoDB transactions only for workflows that require
    multi-document consistency and where the deployment supports them.
-   Set request size and upload size limits.
-   Use timeouts and bounded retries for external email/storage
    operations.
-   Keep external service calls out of long-running web requests where
    possible.

## 14. Proposed repository structure

``` text
makemymarriage/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   ├── wedding/
│   │   │   └── [slug]/
│   │   └── api/
│   │       └── v1/
│   ├── modules/
│   │   ├── auth/
│   │   ├── wedding/
│   │   ├── members/
│   │   ├── events/
│   │   ├── tasks/
│   │   ├── guests/
│   │   ├── invitations/
│   │   ├── expenses/
│   │   ├── vendors/
│   │   ├── gallery/
│   │   ├── notifications/
│   │   └── activity/
│   ├── shared/
│   │   ├── database/
│   │   ├── middleware/
│   │   ├── validation/
│   │   ├── storage/
│   │   ├── email/
│   │   └── utilities/
│   └── types/
├── worker/
│   ├── jobs/
│   ├── services/
│   └── index.ts
├── tests/
└── package.json
```

This is a starting structure, not a requirement to create every folder
on day one.

## 15. Architecture decisions and open items

### Confirmed baseline

-   Modular monolith.
-   Next.js/React and Node.js Route Handlers.
-   TypeScript.
-   MongoDB Atlas and Mongoose.
-   REST API.
-   Custom authentication.
-   No mandatory email verification.
-   Zod validation.
-   AWS S3 and CloudFront.
-   Resend.
-   Lightweight Node.js worker.
-   Basic logs; no external observability platform initially.
-   No image-processing pipeline initially.

### Open decisions

1.  Hosting platform and worker deployment.
2.  MongoDB Atlas region.
3.  Invitation expiry and one-time-use policy.
4.  Public/private defaults for wedding website and gallery.
5.  Final user-to-wedding membership cardinality.
6.  Production backup retention and recovery objectives.

## 16. Risks and mitigations

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Cross-wedding data exposure         Enforce wedding-scoped
                                      authorization in every
                                      service/query

  Guest token leakage                 High-entropy tokens, hashed
                                      storage, scoped permissions,
                                      expiry/revocation

  Private media exposure              Private S3 bucket and controlled
                                      CDN delivery

  Duplicate email delivery            Atomic job claims, idempotency,
                                      retry policy

  Large list performance              Pagination and workload-driven
                                      indexes

  Unverified signup email             Do not use email alone as identity
                                      proof for invitations or sensitive
                                      changes

  Monolith becoming tightly coupled   Clear module boundaries and service
                                      ownership
  -----------------------------------------------------------------------
