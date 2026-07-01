import { NextResponse } from "next/server";

import { computeCosts, getPricing, getSummaries } from "@/lib/repo-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const [summaries, pricing] = await Promise.all([getSummaries(), getPricing()]);
  return NextResponse.json({
    summaries,
    latest: summaries[0],
    costs: computeCosts(summaries[0], pricing),
  });
}
