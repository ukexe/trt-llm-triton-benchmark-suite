# Performance Notes

## Baseline Before Premium UX Pass

The previous production build passed with:

- 12 static App Router pages.
- Dynamic API routes for configs, jobs, project snapshot, and results.
- Successful TypeScript and route generation.
- A Turbopack tracing warning caused by intentional parent-repository file access from `web/`.

Observed build output from the first version:

- Compile: about 19 seconds.
- TypeScript: about 11 seconds.
- Static generation: 12 pages.

## After Premium UX Pass

The upgraded production build passes with:

- 13 static App Router pages, adding `/platform/enterprise`.
- Same dynamic local API routes.
- Route-level loading/error/not-found surfaces.
- Accessible command palette and chart fallbacks.
- More analytics content from local artifacts.

Observed build output:

- Compile: 17.5 seconds.
- TypeScript: 15.4 seconds.
- Static generation: 13 pages in about 1.6 seconds.

## Known Warning

`next build` still reports a Turbopack tracing warning because server modules intentionally resolve and read one directory above `web/` to inspect the benchmark repository. This is expected for the local-control-plane design and does not fail the build.

## Optimization Choices

- Continuous animations now respect reduced-motion preferences in key animated surfaces.
- Chart components include non-visual table fallbacks.
- Route skeletons preserve layout during loading.
- The heaviest interactive surfaces remain isolated as client components while data loading stays in server pages and API routes.

## Future Performance Work

- Add route-level bundle analysis.
- Convert long marketing sections into smaller server/client islands.
- Move benchmark job updates from polling to Server-Sent Events.
- Add Playwright smoke tests for keyboard navigation and reduced motion.
