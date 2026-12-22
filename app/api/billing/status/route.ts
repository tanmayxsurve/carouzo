import { NextResponse } from "next/server";
import { getPlanStatus } from "@/lib/server/data";
import { requireUserAndDb } from "@/lib/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The signed-in user's plan + AI-credit usage — powers the workspace plan bar,
 * header credit badge and AI panel. Cloud mode only.
 */
export async function GET() {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  try {
    return NextResponse.json(await getPlanStatus(auth.db, auth.userId));
  } catch (err) {
    console.error("Billing status failed:", err);
    return NextResponse.json(
      { error: "internal", message: "Couldn't read your plan." },
      { status: 500 }
    );
  }
}