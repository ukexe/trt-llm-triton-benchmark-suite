# Domain Shortlist

## Recommended Brand

**Benchplane**

Why:

- Short and easy to pronounce.
- Professional enough for an AI infrastructure company.
- Describes a benchmark/control-plane product without locking the brand to one runtime, GPU, or model.
- More durable than names tied to Triton, TensorRT, tokens, or one cloud provider.

## Preferred Domains To Check

1. `benchplane.dev`
2. `benchplane.ai`
3. `benchplane.io`
4. `benchplane.cloud`
5. `benchplane.app`

The app is currently wired to `https://benchplane.dev` through `NEXT_PUBLIC_SITE_URL`. If another domain wins the registrar check, update:

- `NEXT_PUBLIC_SITE_URL` in Cloudflare Workers Builds.
- `wrangler.jsonc` vars.
- any custom-domain configuration in the Cloudflare dashboard.

## Candidates Rejected During Public-Signal Research

- `EvalGrid`: existing AI evaluation packages/projects.
- `InfraLens`: existing civil engineering and infrastructure observability projects.
- `RunLens`: existing AI run debugging projects.
- `ModelMeter`: existing model usage/cost products.
- `OpsBench`: existing DevOps/agent benchmark projects.
- `TokenGrid`: unrelated academic/security/web3 usage.

## Fallback Names

- `Inferbench.dev`
- `LatencyOps.dev`
- `BenchOps.dev`
- `Tokenplane.dev`
- `Evalplane.dev`

## Availability Caveat

Search-engine checks are not authoritative. Before configuring the official custom domain, use Cloudflare Registrar or another registrar to perform a real-time availability and pricing check. Do not purchase premium-priced domains without explicit confirmation.
