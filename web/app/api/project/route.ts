import { NextResponse } from "next/server";

import { getProjectSnapshot } from "@/lib/repo-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getProjectSnapshot());
}
