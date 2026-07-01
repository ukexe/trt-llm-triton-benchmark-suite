import type { Capability, StatusKind } from "@/lib/types";

export const runtimeCards = [
  {
    name: "Triton + TensorRT-LLM",
    tone: "emerald",
    status: "template" as StatusKind,
    detail: "Client and core config template exist; runnable text ensemble and engine assets are external.",
    metrics: ["in-flight batching", "paged KV", "FP8/INT8/INT4 paths"],
  },
  {
    name: "vLLM",
    tone: "sky",
    status: "implemented" as StatusKind,
    detail: "OpenAI-compatible streaming client, smoke config, Compose/K8s templates.",
    metrics: ["PagedAttention", "continuous batching", "OpenAI API"],
  },
  {
    name: "LMDeploy",
    tone: "violet",
    status: "implemented" as StatusKind,
    detail: "OpenAI-style client path and deployment templates for TurboMind comparisons.",
    metrics: ["persistent batch", "blocked KV", "INT4 focus"],
  },
  {
    name: "TGI",
    tone: "amber",
    status: "implemented" as StatusKind,
    detail: "OpenAI-compatible benchmark path plus Compose/K8s deployment templates.",
    metrics: ["router batching", "HF ecosystem", "baseline runtime"],
  },
];

export const capabilityMap: Capability[] = [
  {
    name: "Config-driven benchmark harness",
    status: "implemented",
    detail: "Loads YAML experiments, sweeps, explicit runs, and backend fan-out.",
    path: "benchmarks/runner/config.py",
  },
  {
    name: "Closed-loop load generation",
    status: "implemented",
    detail: "Keeps configured in-flight concurrency stable while measuring TTFT and latency.",
    path: "benchmarks/runner/client.py",
  },
  {
    name: "Streaming backend adapters",
    status: "implemented",
    detail: "Supports mock, OpenAI chat/completions, and Triton generate_stream dialects.",
    path: "benchmarks/runner/backends.py",
  },
  {
    name: "Result aggregation",
    status: "implemented",
    detail: "Writes JSONL, summary JSON, CSV ledger, and Prometheus text exposition.",
    path: "benchmarks/runner/result_aggregator.py",
  },
  {
    name: "GPU sampling",
    status: "implemented",
    detail: "Samples nvidia-smi when available and degrades cleanly on CPU-only machines.",
    path: "benchmarks/runner/metrics_collector.py",
  },
  {
    name: "Cost analysis",
    status: "implemented",
    detail: "Converts GPU-hours and tokens into spend, cost/request, and cost per million tokens.",
    path: "cost/cost_analysis.py",
  },
  {
    name: "Prometheus/Grafana",
    status: "template",
    detail: "Compose provisioning and dashboard exist; benchmark metrics.prom ingestion is not wired.",
    path: "infra/grafana/dashboards/llm-inference-overview.json",
  },
  {
    name: "Kubernetes deployments",
    status: "template",
    detail: "GPU-node deployment manifests exist and need production hardening before real clusters.",
    path: "infra/k8s",
  },
  {
    name: "Persistent multi-user API",
    status: "planned",
    detail: "This build adds a local control plane; auth, teams, and DB-backed history remain roadmap.",
  },
];

export const architectureSteps = [
  "YAML config",
  "Experiment controller",
  "Closed-loop workers",
  "Streaming backend",
  "GPU sampler",
  "Result aggregator",
  "Cost model",
  "Reports + dashboards",
];

export const architectureNodes = [
  {
    title: "YAML config",
    status: "implemented" as StatusKind,
    path: "benchmarks/configs/*.yaml",
    detail: "Defines backend, model, precision, workload shape, concurrency, warmup, and duration.",
    input: "User-selected experiment template",
    output: "ExperimentConfig objects",
  },
  {
    title: "Experiment controller",
    status: "implemented" as StatusKind,
    path: "benchmarks/runner/client.py",
    detail: "Loads experiments, applies CLI overrides, warms up, and orchestrates each run.",
    input: "ExperimentConfig",
    output: "Closed-loop benchmark run",
  },
  {
    title: "Closed-loop workers",
    status: "implemented" as StatusKind,
    path: "benchmarks/runner/client.py",
    detail: "Keeps exactly the configured number of requests in flight to avoid open-loop queue artifacts.",
    input: "Prompt + load config",
    output: "RequestResult records",
  },
  {
    title: "Streaming backend",
    status: "implemented" as StatusKind,
    path: "benchmarks/runner/backends.py",
    detail: "Normalizes mock, OpenAI-compatible, and Triton generate_stream APIs into one async stream.",
    input: "Prompt, max_tokens, sampling params",
    output: "Generated text chunks",
  },
  {
    title: "GPU sampler",
    status: "implemented" as StatusKind,
    path: "benchmarks/runner/metrics_collector.py",
    detail: "Samples nvidia-smi utilization, memory, and power when available.",
    input: "Local GPU host telemetry",
    output: "GPU summary block",
  },
  {
    title: "Result aggregator",
    status: "implemented" as StatusKind,
    path: "benchmarks/runner/result_aggregator.py",
    detail: "Computes percentiles, TTFT, ITL, TPS, RPS, error rate, and exports artifacts.",
    input: "RequestResult records + GPU summary",
    output: "summary.json, results.jsonl, metrics.prom, ledger.csv",
  },
  {
    title: "Cost model",
    status: "implemented" as StatusKind,
    path: "cost/cost_analysis.py",
    detail: "Turns GPU-hours and token counts into spend, cost per request, and cost per million tokens.",
    input: "summary.json + gpu_pricing.yaml",
    output: "cost.json and provider comparison",
  },
  {
    title: "Observability stack",
    status: "template" as StatusKind,
    path: "infra/prometheus + infra/grafana",
    detail: "Prometheus and Grafana templates exist; benchmark textfile ingestion remains explicit future wiring.",
    input: "metrics.prom, DCGM, backend metrics",
    output: "Grafana panels and scrape targets",
  },
];

export const roadmap = [
  "Wire metrics.prom into Prometheus via textfile collector or Pushgateway.",
  "Add tokenizer-verified output accounting for publication-grade benchmark math.",
  "Ship a full Triton text ensemble and validated TensorRT-LLM engine placement docs.",
  "Harden K8s manifests with probes, autoscaling, resource requests, and DCGM wiring.",
  "Promote the local app into a persisted multi-user service with projects and run history.",
];
