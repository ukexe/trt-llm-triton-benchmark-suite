import type { BenchmarkSummary, PricingEntry } from "@/lib/types";

const requestedDeploymentMode = process.env.NEXT_PUBLIC_DEPLOYMENT_MODE as string | undefined;
const deploymentMode = requestedDeploymentMode === "local" ? "local" : "public";

export const isPublicDeployment = deploymentMode === "public";
export const repoRoot = isPublicDeployment ? "public-snapshot" : "local-repository";

async function localData() {
  return import("@/lib/local-repo-data");
}

async function publicData() {
  return import("@/lib/public-repo-data");
}

export async function getExperimentConfigs() {
  if (isPublicDeployment) return (await publicData()).getPublicExperimentConfigs();
  return (await localData()).getLocalExperimentConfigs();
}

export async function getPricing() {
  if (isPublicDeployment) return (await publicData()).getPublicPricing();
  return (await localData()).getLocalPricing();
}

export async function getServerlessPricing() {
  if (isPublicDeployment) return (await publicData()).getPublicServerlessPricing();
  return (await localData()).getLocalServerlessPricing();
}

export async function getSummaries() {
  if (isPublicDeployment) return (await publicData()).getPublicSummaries();
  return (await localData()).getLocalSummaries();
}

export async function getRequestTimeline(summaryName: string) {
  if (isPublicDeployment) return (await publicData()).getPublicRequestTimeline(summaryName);
  return (await localData()).getLocalRequestTimeline(summaryName);
}

export async function getComparisonRows() {
  if (isPublicDeployment) return (await publicData()).getPublicComparisonRows();
  return (await localData()).getLocalComparisonRows();
}

export async function getSummaryLedger() {
  if (isPublicDeployment) return (await publicData()).getPublicSummaryLedger();
  return (await localData()).getLocalSummaryLedger();
}

export function computeCosts(
  summary: BenchmarkSummary | undefined,
  pricing: PricingEntry[],
  numGpus = 1,
) {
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

export async function getProjectSnapshot() {
  if (isPublicDeployment) return (await publicData()).getPublicProjectSnapshot();
  return (await localData()).getLocalProjectSnapshot();
}
