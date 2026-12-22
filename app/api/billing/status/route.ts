import { NextResponse } from "next/server";
import {
  getMonthlyGenerations,
  getUserPlan,
} from "@/lib/server/data";
import { requireUserAndDb } from "@/lib/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The signed-in user's plan + quota usage — powers the workspace plan bar
 * (free vs pro, generations used this month). Cloud mode only.
 */
export async function GET() {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;
  try {
    const plan = await getUserPlan(auth.db, auth.userId);
    const used = await getMonthlyGenerations(auth.db, auth.userId);
    return NextResponse.json({
      plan: plan.plan,
      status: plan.status,
      limit: plan.limit,
      used,
      subscriptionActive: plan.subscriptionActive,
      periodEnd: plan.periodEnd,
    });
  } catch (err) {
    console.error("Billing status failed:", err);
    return NextResponse.json(
      { error: "internal", message: "Couldn't read your plan." },
      { status: 500 }
    );
  }
}