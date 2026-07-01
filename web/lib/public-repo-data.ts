import { capabilityMap } from "@/lib/product-data";
import snapshot from "@/data/public-snapshot.json";
import type {
  BenchmarkSummary,
  ComparisonRow,
  CostReport,
  ExperimentConfigCard,
  PricingEntry,
  ServerlessPricing,
} from "@/lib/types";

type PublicSnapshot = {
  repoRoot: string;
  configs: ExperimentConfigCard[];
  summaries: BenchmarkSummary[];
  pricing: PricingEntry[];
  serverlessPricing: ServerlessPricing[];
  comparisonRows: ComparisonRow[];
  summaryLedger: Array<Record<string, string>>;
  requestTimelines?: Record<string, Array<Record<string, unknown>>>;
  generatedAt: string;
};

const publicSnapshot = snapshot as PublicSnapshot;

export function computePublicCosts(
  summary: BenchmarkSummary | undefined,
  pricing: PricingEntry[],
  numGpus = 1,
): CostReport[] {
  if (!summary) return [];
  const hardware = summary.meta.hardware?.replace("-", "_").toUpperCase();
  const rows = pricing.filter((entry) => entry.gpu_type.toUpperCase() === hardware);
  const outputTokens = summary.tokens.total_output;
  const totalTokens = summary.tokens.total_output + summary.tokens.total_prompt;
  const successes = summary.counts.success;
  const gpuHours = (summary.wall_time_s / 3600) * numGpus;

  return rows
    .map((entry) => {
      const spend = gpuHours * entry.on_demand_price_per_hour;
      return {
        provider: entry.provider,
        gpu_type: entry.gpu_type,
        price_per_gpu_hr: entry.on_demand_price_per_hour,
        notes: entry.notes,
        spend_usd: spend,
        cost_per_million_output_tokens:
          outputTokens > 0 ? (spend * 1_000_000) / outputTokens : 0,
        cost_per_million_total_tokens: totalTokens > 0 ? (spend * 1_000_000) / totalTokens : 0,
        cost_per_request: successes > 0 ? spend / successes : 0,
        cost_per_1k_requests: successes > 0 ? (spend / successes) * 1000 : 0,
      };
    })
    .sort((a, b) => a.cost_per_million_output_tokens - b.cost_per_million_output_tokens);
}

export async function getPublicExperimentConfigs() {
  return publicSnapshot.configs;
}

export async function getPublicPricing() {
  return publicSnapshot.pricing;
}

export async function getPublicServerlessPricing() {
  return publicSnapshot.serverlessPricing;
}

export async function getPublicSummaries() {
  return publicSnapshot.summaries;
}

export async function getPublicRequestTimeline(summaryName: string) {
  return publicSnapshot.requestTimelines?.[summaryName] ?? [];
}

export async function getPublicComparisonRows() {
  return publicSnapshot.comparisonRows;
}

export async function getPublicSummaryLedger() {
  return publicSnapshot.summaryLedger;
}

export async function getPublicProjectSnapshot() {
  const latest = publicSnapshot.summaries[0];
  return {
    repoRoot: "public-snapshot",
    configs: publicSnapshot.configs,
    summaries: publicSnapshot.summaries,
    pricing: publicSnapshot.pricing,
    serverlessPricing: publicSnapshot.serverlessPricing,
    comparisonRows: publicSnapshot.comparisonRows,
    summaryLedger: publicSnapshot.summaryLedger,
    latest,
    capabilities: capabilityMap,
    costs: computePublicCosts(latest, publicSnapshot.pricing),
    generatedAt: publicSnapshot.generatedAt,
    deploymentMode: "public" as const,
  };
}
