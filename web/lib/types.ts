export type StatusKind = "implemented" | "template" | "planned" | "experimental";

export type Capability = {
  name: string;
  status: StatusKind;
  detail: string;
  path?: string;
};

export type ExperimentConfigCard = {
  name: string;
  file: string;
  path: string;
  raw: string;
  parsed: Record<string, unknown>;
  summary: string;
  backends: string[];
  status: StatusKind;
};

export type PricingEntry = {
  gpu_type: string;
  provider: string;
  on_demand_price_per_hour: number;
  notes?: string;
};

export type BenchmarkSummary = {
  meta: {
    name?: string;
    backend?: string;
    model?: string;
    precision?: string;
    hardware?: string;
    concurrency?: number;
    prompt_tokens?: number;
    output_tokens?: number;
  };
  generated_at?: string;
  wall_time_s: number;
  counts: {
    total: number;
    success: number;
    errors: number;
    error_rate: number;
  };
  latency_s: StatBlock;
  ttft_s: StatBlock;
  itl_ms: StatBlock;
  throughput: {
    output_tps: number;
    total_tps: number;
    rps: number;
  };
  tokens: {
    total_output: number;
    total_prompt: number;
    mean_output_per_request: number;
  };
  gpu?: {
    available: boolean;
    reason?: string;
    samples?: number;
    interval_s?: number;
    gpus?: Record<
      string,
      {
        util_pct?: StatMini;
        mem_used_mb?: StatMini;
        mem_total_mb?: number;
        power_w?: StatMini;
      }
    >;
  };
  path?: string;
};

export type StatBlock = {
  count: number;
  mean: number;
  min: number;
  max: number;
  p50: number;
  p95: number;
  p99: number;
};

export type StatMini = {
  mean: number;
  max: number;
};

export type CostReport = {
  provider: string;
  gpu_type: string;
  price_per_gpu_hr: number;
  notes?: string;
  spend_usd: number;
  cost_per_million_output_tokens: number;
  cost_per_million_total_tokens: number;
  cost_per_request: number;
  cost_per_1k_requests: number;
};

export type ServerlessPricing = {
  model: string;
  together_input?: number;
  together_output?: number;
};

export type ComparisonRow = {
  backend: string;
  precision: string;
  success: string;
  errors: string;
  output_tps: string;
  rps: string;
  ttft_p50_ms: string;
  ttft_p95_ms: string;
  latency_p50_s: string;
  latency_p95_s: string;
  latency_p99_s: string;
  itl_p50_ms: string;
  gpu_util_mean_pct: string;
};

export type BenchmarkJob = {
  id: string;
  status: "queued" | "running" | "completed" | "failed";
  command: string[];
  configPath: string;
  createdAt: string;
  startedAt?: string;
  finishedAt?: string;
  exitCode?: number | null;
  logs: string[];
  summaryName?: string;
};
