import { NextResponse } from "next/server";

import { getExperimentConfigs } from "@/lib/repo-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ configs: await getExperimentConfigs() });
}
