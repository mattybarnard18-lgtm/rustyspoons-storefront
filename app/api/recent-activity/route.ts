import { NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";
import {
  ACTIVITY_WINDOW_DAYS,
  type RecentActivity,
} from "@/lib/recent-activity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type StoredItem = { product_id?: number | null; name?: string; quantity?: number };

type PurchaseRow = {
  payment_id: string;
  display_name: string;
  items: StoredItem[] | null;
  paid_at: Date;
};

type PrizeRow = {
  spin_id: string;
  display_name: string;
  prize_name: string;
  created_at: Date;
};

const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=0, must-revalidate",
  "Netlify-CDN-Cache-Control":
    "public, s-maxage=60, stale-while-revalidate=120",
};

function cleanName(value: string) {
  return value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 24);
}

// Only public-safe fields leave this route: display name, item name and time.
// Never emails, platform IDs or amounts.
export async function GET() {
  try {
    const db = getDatabase();

    const [purchases, prizes] = await Promise.all([
      db.pool.query<PurchaseRow>(
        `SELECT payment_id, display_name, items, paid_at
         FROM public.tip4serv_payments
         WHERE payment_status = 'paid'
           AND refunded_at IS NULL
           AND mode = 'live'
           AND display_opt_in = TRUE
           AND display_name IS NOT NULL
           AND jsonb_array_length(items) > 0
           AND paid_at >= NOW() - make_interval(days => $1)
           AND paid_at <= NOW()
         ORDER BY paid_at DESC
         LIMIT 20`,
        [ACTIVITY_WINDOW_DAYS]
      ),
      db.pool.query<PrizeRow>(
        `SELECT r.spin_id::text AS spin_id,
                n.display_name,
                p.prize_name,
                r.created_at
         FROM public.prize_spin_results r
         JOIN public.prize_spin_prizes p ON p.prize_id = r.prize_id
         LEFT JOIN public.prize_spin_purchases sp
           ON sp.payment_id = r.payment_id
         JOIN LATERAL (
           SELECT t.display_name
           FROM public.tip4serv_payments t
           WHERE t.customer_key = r.customer_key
             AND t.display_opt_in = TRUE
             AND t.display_name IS NOT NULL
           ORDER BY t.paid_at DESC
           LIMIT 1
         ) n ON TRUE
         WHERE r.created_at >= NOW() - make_interval(days => $1)
           AND (sp.payment_id IS NULL OR sp.payment_status = 'paid')
         ORDER BY r.created_at DESC
         LIMIT 20`,
        [ACTIVITY_WINDOW_DAYS]
      ),
    ]);

    const activity: RecentActivity[] = [];

    for (const row of purchases.rows as PurchaseRow[]) {
      const name = cleanName(row.display_name);
      const storedItems: StoredItem[] = Array.isArray(row.items) ? row.items : [];
      const items = storedItems.filter(
        (item: StoredItem) => typeof item?.name === "string" && item.name.trim()
      );
      if (!name || items.length === 0) continue;

      activity.push({
        id: `p_${row.payment_id}`,
        type: "purchase",
        name,
        item: items[0].name!.trim().slice(0, 80),
        productId:
          typeof items[0].product_id === "number" ? items[0].product_id : null,
        extraItems: items.length - 1,
        at: new Date(row.paid_at).toISOString(),
      });
    }

    for (const row of prizes.rows as PrizeRow[]) {
      const name = cleanName(row.display_name);
      if (!name) continue;
      activity.push({
        id: `s_${row.spin_id}`,
        type: "prize",
        name,
        item: row.prize_name.slice(0, 80),
        productId: null,
        extraItems: 0,
        at: new Date(row.created_at).toISOString(),
      });
    }

    activity.sort((a, b) => b.at.localeCompare(a.at));

    return NextResponse.json(
      { activity: activity.slice(0, 20) },
      { headers: CACHE_HEADERS }
    );
  } catch (error) {
    console.error(
      "Recent activity unavailable:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json({ activity: [] }, { status: 200 });
  }
}
