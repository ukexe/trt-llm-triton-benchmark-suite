import { spawn } from "node:child_process";
import path from "node:path";

import { localRepoRoot } from "@/lib/local-repo-data";
import type { BenchmarkJob } from "@/lib/types";

type JobStore = Map<string, BenchmarkJob>;

const globalForJobs = globalThis as typeof globalThis & {
  __benchmarkJobs?: JobStore;
};

const jobs: JobStore = globalForJobs.__benchmarkJobs ?? new Map();
globalForJobs.__benchmarkJobs = jobs;

function appendLog(job: BenchmarkJob, chunk: Buffer | string) {
  const text = chunk.toString();
  text
    .split(/\r?\n/)
    .filter(Boolean)
    .forEach((line) => job.logs.push(line));
  if (job.logs.length > 500) job.logs.splice(0, job.logs.length - 500);
}

function normalizeConfigPath(configPath: string) {
  const normalized = configPath.replaceAll("\\", "/");
  if (!normalized.startsWith("benchmarks/configs/") || !normalized.endsWith(".yaml")) {
    throw new Error("Config path must be a YAML file under benchmarks/configs.");
  }
  return normalized;
}

export function listJobs() {
  return Array.from(jobs.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getJob(id: string) {
  return jobs.get(id);
}

export function startBenchmarkJob(options: {
  configPath: string;
  numRequests?: number;
  maxSeconds?: number;
}) {
  const configPath = normalizeConfigPath(options.configPath);
  const id = crypto.randomUUID();
  const python = process.env.PYTHON || "python";
  const args = [
    "-m",
    "benchmarks.runner.client",
    "--config",
    configPath,
    "--backend",
    "mock",
    "--out",
    "results",
  ];

  if (options.numRequests) {
    args.push("--num-requests", String(options.numRequests));
  } else if (options.maxSeconds) {
    args.push("--max-seconds", String(options.maxSeconds));
  } else {
    args.push("--num-requests", "12");
  }

  const job: BenchmarkJob = {
    id,
    status: "queued",
    command: [python, ...args],
    configPath,
    createdAt: new Date().toISOString(),
    logs: ["Queued local mock benchmark."],
  };
  jobs.set(id, job);

  const child = spawn(python, args, {
    cwd: localRepoRoot,
    env: process.env,
    shell: false,
  });

  job.status = "running";
  job.startedAt = new Date().toISOString();
  appendLog(job, `Started: ${job.command.join(" ")}`);

  child.stdout.on("data", (chunk) => appendLog(job, chunk));
  child.stderr.on("data", (chunk) => appendLog(job, chunk));
  child.on("error", (error) => {
    job.status = "failed";
    job.finishedAt = new Date().toISOString();
    appendLog(job, `Failed to start benchmark: ${error.message}`);
  });
  child.on("close", (code) => {
    job.exitCode = code;
    job.status = code === 0 ? "completed" : "failed";
    job.finishedAt = new Date().toISOString();
    job.summaryName = path.basename(configPath, ".yaml");
    appendLog(job, `Process exited with code ${code}.`);
  });

  return job;
}
