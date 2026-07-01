import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return NextResponse.json(
    {
      error: "Live benchmark execution is disabled on the public Cloudflare deployment.",
      mode: "public",
      id,
    },
    { status: 501 },
  );
}
