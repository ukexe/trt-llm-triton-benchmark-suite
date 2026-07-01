# Prioritized Enhancements

## P0: Trust And Resilience

- Add route-level loading, error, and not-found states.
- Make focus states visible and consistent.
- Give the command palette proper dialog semantics, focus management, arrow-key navigation, and recent actions.
- Improve job polling with loading, degraded, success, and failure states.

## P1: Decision-Grade Analytics

- Add latency tail spread, p50/p95/p99 context, and throughput comparisons.
- Surface artifact provenance: `summary.json`, `results.jsonl`, `summary_ledger.csv`, `metrics.prom`, and optional comparison files.
- Expand cost analytics with output-token cost, total-token cost, request cost, 1K request cost, provider notes, GPU count assumptions, and pricing freshness.
- Provide accessible table fallbacks for visualizations.

## P2: Interactive Architecture

- Replace passive flow cards with selectable stages.
- Show each stage's source files, produced artifacts, implementation status, and role in the data path.
- Animate packets only where they clarify data flow, and disable them under reduced motion.

## P3: Enterprise Product Depth

- Add honest prototype surfaces for teams, templates, reports, audit logs, webhooks, notifications, API integrations, and RBAC.
- Keep future capabilities visually separate from implemented local behavior.
- Add export/share affordances as prototypes until a backend exists.

## P4: Performance And Polish

- Dynamically import chart-heavy panels where practical.
- Keep animations on transform and opacity.
- Add skeletons that preserve page structure while data loads.
- Replace scaffold README with product-specific usage and known limitations.

## Remaining Stretch Goals

- Add persisted run history with SQLite or a small local database.
- Add real-time Server-Sent Events for benchmark logs instead of polling.
- Add tokenizer-verified token accounting.
- Add Playwright accessibility and keyboard regression tests.
- Add a deployable backend adapter for multi-user auth, projects, and shared reports.
