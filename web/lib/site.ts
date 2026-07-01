export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://benchplane.dev";
export const productName = process.env.NEXT_PUBLIC_PRODUCT_NAME ?? "Benchplane";
export const deploymentMode = process.env.NEXT_PUBLIC_DEPLOYMENT_MODE ?? "public";
export const webAnalyticsToken = process.env.NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN;

export const siteDescription =
  "AI inference benchmarking intelligence for comparing latency, throughput, GPU utilization, and cost per million tokens across modern LLM serving stacks.";

export const publicRoutes = [
  "",
  "/platform",
  "/platform/benchmarks",
  "/platform/live",
  "/platform/results",
  "/platform/cost",
  "/platform/infrastructure",
  "/platform/monitoring",
  "/platform/enterprise",
  "/platform/settings",
];
