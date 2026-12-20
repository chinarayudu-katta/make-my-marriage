# Background worker

The worker will run as a separate Node.js process from this repository and
reuse infrastructure under `src/server/`. Add its executable entry point when
the first background job is implemented; no queue behavior is scaffolded yet.
