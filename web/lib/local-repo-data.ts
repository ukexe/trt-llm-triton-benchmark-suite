import { promises as fs } from "node:fs";
import path from "node:path";
import * as yaml from "js-yaml";

import { capabilityMap } from "@/lib/product-data";
import type {
  BenchmarkSummary,
  ComparisonRow,
  CostReport,
  ExperimentConfigCard,
  PricingEntry,
  ServerlessPricing,
} from "@/lib/types";

export const localRepoRoot = path.resolve(/* turbopackIgnore: true */ process.cwd(), "..");
const configsDir = path.join(localRepoRoot, "benchmarks", "configs");
const resultsDir = path.join(localRepoRoot, "results");
const pricingPath = path.join(localRepoRoot, "cost", "gpu_pricing.yaml");
const comparisonPath = path.join(resultsDir, "comparison.csv");
const summaryLedgerPath = path.join(resultsDir, "summary_ledger.csv");

async function exists(filePath: string) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readYaml(filePath: string) {
  const raw = await fs.readFile(filePath, "utf8");
  return { raw, parsed: (yaml.load(raw) ?? {}) as Record<string, unknown> };
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function stringFrom(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function backendsFromConfig(parsed: Record<string, unknown>) {
  const explicit = parsed.backends;
  if (Array.isArray(explicit)) return explicit.map(String);
  const experiments = parsed.experiments;
  if (Array.isArray(experiments)) {
    return Array.from(
      new Set(
        experiments
          .map((item) => {
            const exp = asRecord(item);
            const backend = exp.backend;
            if (typeof backend === "string") return backend;
            return stringFrom(asRecord(backend).type);
          })
          .filter(Boolean),
      ),
    );
  }
  const backend = parsed.backend;
  if (typeof backend === "string") return [backend];
  const nested = stringFrom(asRecord(backend).type);
  return nested ? [nested] : ["mock"];
}

function summarizeConfig(parsed: Record<string, unknown>) {
  if (Array.isArray(parsed.backends)) return "Backend fan-out comparison";
  if (Array.isArray(parsed.experiments)) return `${parsed.experiments.length} explicit experiments`;
  if (parsed.sweep) return "Cartesian sweep";
  return "Single experiment";
}

function parseCsv(raw: string) {
  const [headerLine, ...lines] = raw.trim().split(/\r?\n/);
  if (!headerLine) return [];
  const headers = headerLine.split(",").map((header) => header.trim());
  return lines
    .filter(Boolean)
    .map((line) => {
      const values = line.split(",");
      return Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
    });
}

export async function getLocalExperimentConfigs(): Promise<ExperimentConfigCard[]> {
  if (!(await exists(configsDir))) return [];
  const files = (await fs.readdir(configsDir)).filter((file) => file.endsWith(".yaml"));
  const configs = await Promise.all(
    files.map(async (file) => {
      const fullPath = path.join(configsDir, file);
      const { raw, parsed } = await readYaml(fullPath);
      return {
        name: stringFrom(parsed.name, file.replace(/\.yaml$/, "")),
        file,
        path: path.relative(localRepoRoot, fullPath).replaceAll("\\", "/"),
        raw,
        parsed,
        summary: summarizeConfig(parsed),
        backends: backendsFromConfig(parsed),
        status: "implemented" as const,
      };
    }),
  );
  return configs.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getLocalPricing(): Promise<PricingEntry[]> {
  if (!(await exists(pricingPath))) return [];
  const { parsed } = await readYaml(pricingPath);
  const rows = Array.isArray(parsed.pricing) ? parsed.pricing : [];
  return rows.map((row) => {
    const entry = asRecord(row);
    return {
      gpu_type: stringFrom(entry.gpu_type),
      provider: stringFrom(entry.provider),
      on_demand_price_per_hour: Number(entry.on_demand_price_per_hour ?? 0),
      notes: stringFrom(entry.notes),
    };
  });
}

export async function getLocalServerlessPricing(): Promise<ServerlessPricing[]> {
  if (!(await exists(pricingPath))) return [];
  const { parsed } = await readYaml(pricingPath);
  const rows = asRecord(parsed.serverless_per_mtok);
  return Object.entries(rows).map(([model, value]) => {
    const record = asRecord(value);
    return {
      model,
      together_input: Number(record.together_input ?? 0),
      together_output: Number(record.together_output ?? 0),
    };
  });
}

export async function getLocalSummaries(): Promise<BenchmarkSummary[]> {
  if (!(await exists(resultsDir))) return [];
  const entries = await fs.readdir(resultsDir, { withFileTypes: true });
  const summaries = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        const summaryPath = path.join(resultsDir, entry.name, "summary.json");
        if (!(await exists(summaryPath))) return null;
        const summary = JSON.parse(await fs.readFile(summaryPath, "utf8")) as BenchmarkSummary;
        summary.path = path.relative(localRepoRoot, summaryPath).replaceAll("\\", "/");
        return summary;
      }),
  );
  return summaries
    .filter((summary): summary is BenchmarkSummary => Boolean(summary))
    .sort((a, b) => {
      const aTime = new Date(a.generated_at ?? 0).getTime();
      const bTime = new Date(b.generated_at ?? 0).getTime();
      return bTime - aTime;
    });
}

export async function getLocalRequestTimeline(summaryName: string) {
  const safeName = path.basename(summaryName);
  const resultsPath = path.join(resultsDir, safeName, "results.jsonl");
  if (!(await exists(resultsPath))) return [];
  const raw = await fs.readFile(resultsPath, "utf8");
  return raw
    .split(/\r?\n/)
    .filter(Boolean)
    .slice(0, 400)
    .map((line) => JSON.parse(line) as Record<string, unknown>);
}

export async function getLocalComparisonRows(): Promise<ComparisonRow[]> {
  if (!(await exists(comparisonPath))) return [];
  const rows = parseCsv(await fs.readFile(comparisonPath, "utf8"));
  return rows.map((row) => row as ComparisonRow);
}

export async function getLocalSummaryLedger() {
  if (!(await exists(summaryLedgerPath))) return [];
  return parseCsv(await fs.readFile(summaryLedgerPath, "utf8"));
}

export function computeLocalCosts(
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

export async function getLocalProjectSnapshot() {
  const [configs, summaries, pricing, serverlessPricing, comparisonRows, summaryLedger] =
    await Promise.all([
      getLocalExperimentConfigs(),
      getLocalSummaries(),
      getLocalPricing(),
      getLocalServerlessPricing(),
      getLocalComparisonRows(),
      getLocalSummaryLedger(),
    ]);
  const latest = summaries[0];
  return {
    repoRoot: localRepoRoot,
    configs,
    summaries,
    pricing,
    serverlessPricing,
    comparisonRows,
    summaryLedger,
    latest,
    capabilities: capabilityMap,
    costs: computeLocalCosts(latest, pricing),
    generatedAt: new Date().toISOString(),
    deploymentMode: "local" as const,
  };
}
