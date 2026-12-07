
import { NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type LeaderboardPeriod = "daily" | "month" | "all";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const period = (searchParams.get("period") || "all") as LeaderboardPeriod;

  if (!["daily", "month", "all"].includes(period)) {
    return NextResponse.json(
      { error: "Invalid leaderboard period" },
      { status: 400 }
    );
  }

  // Build the period condition using UK local time.
  // PostgreSQL converts the London midnight to the correct UTC instant,
  // including British Summer Time changes.

  let periodCondition = "";

  if (period === "daily") {
    periodCondition = `
      AND paid_at >= (
        date_trunc(
          'day',
          NOW() AT TIME ZONE 'Europe/London'
        ) AT TIME ZONE 'Europe/London'
      )
    `;
  }

  if (period === "month") {
    periodCondition = `
      AND paid_at >= (
        date_trunc(
          'month',
          NOW() AT TIME ZONE 'Europe/London'
        ) AT TIME ZONE 'Europe/London'
      )
    `;
  }

  try {
    const db = getDatabase();
    const client = await db.pool.connect();

    try {
      const result = await client.query(
        `
        SELECT
          customer_key,
          MAX(NULLIF(BTRIM(display_name), '')) AS username,
          SUM(amount)::numeric(12, 2) AS total_revenue,
          COUNT(*)::integer AS payments

        FROM public.tip4serv_payments

        WHERE
          payment_status = 'paid'
          AND mode = 'live'
          AND currency = 'GBP'
          AND campaign_eligible = TRUE
          AND display_opt_in = TRUE
          AND display_name IS NOT NULL
          AND BTRIM(display_name) <> ''
          AND paid_at <= NOW()
          ${periodCondition}

        GROUP BY customer_key

        ORDER BY
          SUM(amount) DESC,
          COUNT(*) DESC,
          MAX(BTRIM(display_name)) ASC

        LIMIT 50
        `
      );

      const customers = result.rows.map((row: {
        username: string;
        total_revenue: string | number;
        payments: string | number;
      }) => ({
        username: row.username,
        totalRevenue: Number(row.total_revenue),
        payments: Number(row.payments),
        avatar: null,
      }));

      return NextResponse.json(
        {
          customers,
          currency: "GBP",
          period,
        },
        {
          headers: {
            "Cache-Control": "no-store, max-age=0",
          },
        }
      );
    } finally {
      client.release();
    }
  } catch (error) {
    console.error(
      "Leaderboard database request failed:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return NextResponse.json(
      { error: "Unable to load leaderboard" },
      { status: 500 }
    );
  }
}
