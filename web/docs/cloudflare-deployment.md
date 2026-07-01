# Cloudflare Deployment Architecture

## Decision

The official public site should deploy to **Cloudflare Workers with OpenNext for Cloudflare**.

This gives the project:

- App Router support.
- Route handlers for read-only public APIs.
- Workers Assets for static files.
- Future access to Cloudflare bindings such as D1, R2, KV, Queues, and Durable Objects.
- Git-backed preview and production deployments through Cloudflare Workers Builds.

## Runtime Modes

### Public Mode

`NEXT_PUBLIC_DEPLOYMENT_MODE=public`

Public mode is used for the Cloudflare deployment. It is production-safe and read-only:

- Reads from a bundled static snapshot in `web/data/public-snapshot.json`.
- Disables Python subprocess benchmark execution.
- Keeps benchmark pages, results, costs, monitoring, and architecture explorer available using sanitized demo/local artifacts.
- Avoids runtime parent-repository filesystem reads.
- Avoids exposing local filesystem paths.

### Local Mode

`NEXT_PUBLIC_DEPLOYMENT_MODE=local`

Local mode is for development on the repository machine:

- Reads benchmark configs, pricing, and result artifacts from the parent repo.
- Allows mock benchmark jobs through the Python CLI.
- Uses in-memory job status inside the local Next.js process.

Local mode must not be exposed as the official public site without auth, durable storage, rate limiting, and an external runner.

## Why The Existing Local API Cannot Be Deployed Directly

The local app originally depended on:

- `node:fs` reads outside `web/`.
- `node:child_process` to spawn `python -m benchmarks.runner.client`.
- Process-local memory for job state.
- Local GPU/runtime assumptions such as `nvidia-smi`, Docker, Triton, vLLM, and result directories.

Cloudflare Workers can run Next.js through OpenNext, but they cannot be used as a GPU benchmark host or a general Python subprocess runner. The production website therefore presents the product and a read-only artifact-backed dashboard, while future real benchmark execution should use a queue plus external Python/GPU runner.

## Future Production Runner

A full hosted benchmark system should use:

- Cloudflare Worker route handlers for authenticated job creation.
- D1 for job/run metadata.
- R2 for artifacts.
- Queues or Workflows for async orchestration.
- An external Python/GPU runner that consumes jobs and uploads results.
- Cloudflare Access/RBAC for admin surfaces.
- WAF and rate limiting for public APIs.

## Domain Recommendation

Primary brand candidate: **Benchplane**.

Preferred domain order for manual Cloudflare Registrar check:

1. `benchplane.dev`
2. `benchplane.ai`
3. `benchplane.io`
4. `benchplane.cloud`
5. `benchplane.app`

The app uses `NEXT_PUBLIC_SITE_URL`, so the final domain can be changed after registration.
