import { promises as fs } from "node:fs";
import path from "node:path";
import * as yaml from "js-yaml";

const webRoot = process.cwd();
const repoRoot = path.resolve(webRoot, "..");
const outDir = path.join(webRoot, "data");
const outPath = path.join(outDir, "public-snapshot.json");

const configsDir = path.join(repoRoot, "benchmarks", "configs");
const resultsDir = path.join(repoRoot, "results");
const pricingPath = path.join(repoRoot, "cost", "gpu_pricing.yaml");

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function parseCsv(raw) {
  const [headerLine, ...lines] = raw.trim().split(/\r?\n/);
  if (!headerLine) return [];
  const headers = headerLine.split(",").map((header) => header.trim());
  return lines.filter(Boolean).map((line) => {
    const values = line.split(",");
    return Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
  });
}

function asRecord(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function stringFrom(value, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function backendsFromConfig(parsed) {
  if (Array.isArray(parsed.backends)) return parsed.backends.map(String);
  if (Array.isArray(parsed.experiments)) {
    return Array.from(
      new Set(
        parsed.experiments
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

function summarizeConfig(parsed) {
  if (Array.isArray(parsed.backends)) return "Backend fan-out comparison";
  if (Array.isArray(parsed.experiments)) return `${parsed.experiments.length} explicit experiments`;
  if (parsed.sweep) return "Cartesian sweep";
  return "Single experiment";
}

async function readConfigs() {
  if (!(await exists(configsDir))) return [];
  const files = (await fs.readdir(configsDir)).filter((file) => file.endsWith(".yaml"));
  const configs = await Promise.all(
    files.map(async (file) => {
      const fullPath = path.join(configsDir, file);
      const raw = await fs.readFile(fullPath, "utf8");
      const parsed = yaml.load(raw) ?? {};
      return {
        name: stringFrom(parsed.name, file.replace(/\.yaml$/, "")),
        file,
        path: path.relative(repoRoot, fullPath).replaceAll("\\", "/"),
        raw,
        parsed,
        summary: summarizeConfig(parsed),
        backends: backendsFromConfig(parsed),
        status: "implemented",
      };
    }),
  );
  return configs.sort((a, b) => a.name.localeCompare(b.name));
}

async function readPricing() {
  if (!(await exists(pricingPath))) return { pricing: [], serverlessPricing: [] };
  const parsed = yaml.load(await fs.readFile(pricingPath, "utf8")) ?? {};
  const pricing = Array.isArray(parsed.pricing)
    ? parsed.pricing.map((entry) => ({
        gpu_type: stringFrom(entry.gpu_type),
        provider: stringFrom(entry.provider),
        on_demand_price_per_hour: Number(entry.on_demand_price_per_hour ?? 0),
        notes: stringFrom(entry.notes),
      }))
    : [];
  const serverlessRows = asRecord(parsed.serverless_per_mtok);
  const serverlessPricing = Object.entries(serverlessRows).map(([model, value]) => {
    const record = asRecord(value);
    return {
      model,
      together_input: Number(record.together_input ?? 0),
      together_output: Number(record.together_output ?? 0),
    };
  });
  return { pricing, serverlessPricing };
}

async function readSummaries() {
  if (!(await exists(resultsDir))) return [];
  const entries = await fs.readdir(resultsDir, { withFileTypes: true });
  const summaries = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        const summaryPath = path.join(resultsDir, entry.name, "summary.json");
        if (!(await exists(summaryPath))) return null;
        const summary = JSON.parse(await fs.readFile(summaryPath, "utf8"));
        return {
          ...summary,
          path: path.relative(repoRoot, summaryPath).replaceAll("\\", "/"),
        };
      }),
  );
  return summaries
    .filter(Boolean)
    .sort((a, b) => new Date(b.generated_at ?? 0).getTime() - new Date(a.generated_at ?? 0).getTime());
}

async function readTimeline(summaryName) {
  if (!summaryName) return [];
  const safeName = path.basename(summaryName);
  const filePath = path.join(resultsDir, safeName, "results.jsonl");
  if (!(await exists(filePath))) return [];
  const raw = await fs.readFile(filePath, "utf8");
  return raw
    .split(/\r?\n/)
    .filter(Boolean)
    .slice(0, 400)
    .map((line) => JSON.parse(line));
}

async function readCsvIfPresent(fileName) {
  const filePath = path.join(resultsDir, fileName);
  if (!(await exists(filePath))) return [];
  return parseCsv(await fs.readFile(filePath, "utf8"));
}

const configs = await readConfigs();
const { pricing, serverlessPricing } = await readPricing();
const summaries = await readSummaries();
const latest = summaries[0];

const snapshot = {
  mode: "public",
  generatedAt: new Date().toISOString(),
  repoRoot: "public-snapshot",
  configs,
  summaries,
  pricing,
  serverlessPricing,
  comparisonRows: await readCsvIfPresent("comparison.csv"),
  summaryLedger: await readCsvIfPresent("summary_ledger.csv"),
  requestTimelines: latest?.meta?.name ? { [latest.meta.name]: await readTimeline(latest.meta.name) } : {},
};

await fs.mkdir(outDir, { recursive: true });
await fs.writeFile(outPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
console.log(`Wrote ${path.relative(webRoot, outPath)} with ${configs.length} config(s) and ${summaries.length} summary artifact(s).`);
