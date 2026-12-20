# MakeMyMarriage

MakeMyMarriage is a wedding-planning workspace built as a modular monolith
with Next.js App Router, TypeScript, MongoDB Atlas, and Mongoose.

## Getting started

1. Install the declared dependencies with your chosen package manager.
2. Copy `.env.example` to `.env.local` and set the values for your environment.
3. Run `npm run dev` to start the local application.

The app shell is intentionally small. Feature routes and modules should be
added as their workflows are implemented.

## Code ownership

- `src/app/` contains Next.js pages, layouts, and thin HTTP Route Handlers.
- `src/modules/<feature>/` contains feature UI, schemas, types, domain rules,
  and feature-owned Mongoose models under `models/`.
- `src/server/` contains cross-feature server infrastructure such as database,
  session/auth, storage, email, and logging adapters.
- `worker/` is the root-level background process and job area.
- `tests/` contains unit, integration, and end-to-end tests.

Do not add a global Mongoose models directory. Add module directories and
service/repository abstractions when a feature needs them.

## Project documents

The PRD, system design, database design, and API design are in `docs/`.
