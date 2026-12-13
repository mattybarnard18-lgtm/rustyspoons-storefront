import { NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";
import { SERVER_GOAL_MONTHLY_GBP } from "@/lib/server-goal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Completed GBP payments this calendar month (UK time). Refunded payments are
// marked 'refunded' by the webhook, so they drop out of the total.
export async function GET() {
  const month = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    month: "long",
  }).format(new Date());

  try {
    const db = getDatabase();
    const result = await db.pool.query<{ raised: string | null }>(
      `SELECT COALESCE(SUM(amount), 0) AS raised
       FROM public.tip4serv_payments
       WHERE payment_status = 'paid'
         AND refunded_at IS NULL
         AND mode = 'live'
         AND currency = 'GBP'
         AND paid_at >= (date_trunc('month', NOW() AT TIME ZONE 'Europe/London') AT TIME ZONE 'Europe/London')
         AND paid_at < ((date_trunc('month', NOW() AT TIME ZONE 'Europe/London') + INTERVAL '1 month') AT TIME ZONE 'Europe/London')`
    );

    const raised = Math.round(Number(result.rows[0]?.raised ?? 0) * 100) / 100;

    return NextResponse.json(
      { raised, goal: SERVER_GOAL_MONTHLY_GBP, currency: "GBP", month },
      {
        headers: {
          "Cache-Control": "public, max-age=0, must-revalidate",
          "Netlify-CDN-Cache-Control":
            "public, s-maxage=120, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error(
      "Server goal unavailable:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Server goal unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
