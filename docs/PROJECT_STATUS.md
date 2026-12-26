# Project Status

**Last updated:** 2026-12-25

## Current milestone: Organizer authentication

**Status:** Core organizer authentication is implemented; local MongoDB-backed browser validation has passed.

**Implemented scope:** Added organizer signup, login, logout, and current-user APIs; Zod input validation; Argon2id password hashing; MongoDB user, session, and rate-limit records; opaque session cookies whose stored tokens are HMAC-SHA-256 hashed with `AUTH_TOKEN_PEPPER`; same-origin checks for auth mutations; and a protected homepage dashboard entry. Added login and signup pages. Signup sessions and remembered login sessions last 30 days; unchecked login sessions expire server-side after 24 hours and use a browser-session cookie. The dashboard still uses visibly labeled sample wedding data because wedding workspace creation and dashboard integration are not implemented yet.

**Validation:** `npm run lint` and `npm run typecheck` passed on 2026-12-25. A local MongoDB connection was available during manual browser validation on 2026-12-25. Chrome localhost:3000 validation passed twice for signup, empty/malformed email/short-password validation, wrong-password rejection, successful login, logout, and protected-dashboard redirect after logout. The rerun also confirmed remembered sign-in. Rate-limit response and cookie expiry headers have not been directly inspected. The user confirmed testing and code review are complete; no review findings or additional test details were provided. Automated tests have not been run.

**Remaining work and limitations:** Set a random `AUTH_TOKEN_PEPPER` of at least 32 characters in each environment before using the auth APIs. Rate limits use the rightmost `x-forwarded-for` address, so production must run behind a trusted proxy that overwrites the header or appends the direct peer address; caller-supplied `x-real-ip` is ignored. Cookie expiry and rate limiting have not been manually verified. The Windows DNS workaround in `src/server/database/mongoose.ts` changes Node's process-wide DNS resolvers and should be reviewed before deployment. Password reset and email delivery are not included in this milestone. Create the wedding workspace next, then replace the dashboard demo data with authorized wedding-scoped service data.

## Status history

### 2026-12-20 — Initial application scaffold

**Status:** Scaffold created.

**Implemented scope:** Added the initial Next.js application structure and project scripts, including the placeholder homepage. No wedding planning features or backend integrations were implemented in this milestone.

**Validation:** No validation result was recorded for this milestone.

**Remaining work and limitations:** Build product features on top of the scaffold; the homepage was subsequently replaced by the sample dashboard described above.

### 2026-12-25 — Homepage wedding dashboard UI

**Status:** UI implemented with sample data; backend integration remains incomplete.

**Implemented scope:** Replaced the scaffold placeholder with a responsive sample wedding dashboard. See the current milestone above for the screen contents and limitations.

**Validation:** `npm run typecheck` passed on 2026-12-25. Automated tests and visual/browser review have not been run.

**Remaining work and limitations:** At this milestone the page was presentation-only, with no authentication guard, API integration, persisted data, or working notifications/actions. The dashboard remains sample UI; connect summaries to authorized wedding-scoped services when those features are implemented.

### 2026-12-25 — Organizer authentication

**Status:** Core authentication implemented; runtime use depends on MongoDB and token-pepper configuration.

**Implemented scope:** Added signup, login, logout, current-user retrieval, session-backed dashboard protection, and same-origin auth forms. Passwords use Argon2id. Session tokens are opaque and only their HMAC-SHA-256 hashes are stored. Added MongoDB-backed auth rate-limit buckets.

**Validation:** `npm run lint` and `npm run typecheck` passed on 2026-12-25. Runtime and browser validation were not performed because `MONGODB_URI` is not configured locally.

**Remaining work and limitations:** Password reset and email delivery remain for a later auth milestone. The dashboard still displays sample wedding details until workspace creation and dashboard data integration are implemented.

### 2026-12-25 — Login experience refinement

**Status:** Login layout and controls implemented; browser review and live database login remain unverified.

**Implemented scope:** Reworked the login screen into a responsive split layout with a generated wedding photograph, added password visibility and a functional remember-me option. Remember-me sessions persist for 30 days; unchecked login cookies are browser-session cookies with a 24-hour server-side expiry. The forgot-password link is omitted until the reset flow and delivery are implemented.

**Validation:** `npm run typecheck` passed on 2026-12-25. Browser review and end-to-end login have not been run.

**Remaining work and limitations:** Password reset and email delivery remain unimplemented. Remember-me and browser-session cookie expiry duration were not measured directly. The dashboard still uses sample wedding data. The database design source of truth is present at `docs/DB_DESIGN.md`.


### 2026-12-25 — Organizer authentication browser validation

**Status:** Manual signup, sign-in, and sign-out flows passed in Chrome against localhost:3000.

**Implemented scope:** No product code changes. Created a manual test organizer account and exercised the existing auth UI and session-protected homepage.

**Validation:** Empty signup was blocked by required-field validation; malformed email was blocked by native email validation; a short password was rejected with the 12-character guidance. Valid signup created a session and opened the protected dashboard. Wrong login credentials produced a generic Email or password is incorrect. message. Correct credentials opened the dashboard. Sign-out returned to /login, and a direct visit to / while signed out redirected to /login. Repeated sign-out after successful login also returned to /login.

**Remaining work or limitations:** This was a manual happy/negative-path browser pass, not automated coverage. Cookie persistence/expiry and rate limiting were not tested. The dashboard content is explicitly sample data. Test-only accounts created during both manual browser passes remain in the local database pending cleanup confirmation. The database design source of truth is `docs/DB_DESIGN.md`.

### 2026-12-25 — Organizer authentication browser rerun

**Status:** Manual browser rerun passed in Chrome against localhost:3000.

**Implemented scope:** No product code changes. Repeated valid signup, invalid and valid sign-in (including Remember me), sign-out, and protected-route redirect using a fresh test account.

**Validation:** Fresh signup opened the protected dashboard. Wrong credentials showed the generic credential error. Correct credentials with Remember me checked opened the dashboard. Sign-out returned to /login; direct navigation to / while signed out returned to /login.

**Remaining work or limitations:** Cookie expiry and rate limiting were not directly tested. Two disposable test accounts remain in the local test database pending confirmation for permanent cleanup. docs/DB_DESIGN.md is the existing database design source of truth; earlier references to a missing docs/DATABASE_DESIGN.md were incorrect.
