import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    jobs: [],
    disabled: true,
    reason:
      "Live benchmark execution is disabled on the public Cloudflare deployment. Use the local Python CLI or a future external runner to create new artifacts.",
  });
}

export async function POST() {
  return NextResponse.json(
    {
      error: "Live benchmark execution is disabled on the public Cloudflare deployment.",
      mode: "public",
      nextStep: "Run `python -m benchmarks.runner.client ...` locally, then regenerate the public data snapshot.",
    },
    { status: 501 },
  );
}
