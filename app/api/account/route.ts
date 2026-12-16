import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";
import { readSession } from "@/lib/discord-auth";
import { listKits } from "@/lib/kit-delivery";
import { listItemOrders, type ItemOrder } from "@/lib/item-orders";
import { LOYALTY_TIERS, customerKeyFor, loyaltySummary, qualifyingSpend } from "@/lib/loyalty";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
  const user = readSession(request);
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401, headers: noStore });

  const key = customerKeyFor(user.id);
  const client = await getDatabase().pool.connect();
  try {
    const [spend, payments, kits, orders] = await Promise.all([
      qualifyingSpend(client, key),
      client.query(
        `SELECT payment_id, amount, currency, payment_status, paid_at, mode, items
         FROM public.tip4serv_payments WHERE customer_key = $1
         ORDER BY paid_at DESC LIMIT 50`,
        [key]
      ),
      listKits(client, { discordId: user.id }),
      listItemOrders(client, user.id, { limit: 30 }),
    ]);

    return NextResponse.json(
      {
        user,
        loyalty: loyaltySummary(spend),
        tiers: LOYALTY_TIERS,
        purchases: payments.rows.map((row: Record<string, unknown>) => ({
          id: String(row.payment_id),
          amount: Number(row.amount),
          currency: String(row.currency),
          status: row.payment_status,
          paidAt: row.paid_at,
          test: row.mode !== "live",
          items: Array.isArray(row.items) ? row.items : [],
        })),
        kits: kits.map((k: Awaited<ReturnType<typeof listKits>>[number]) => ({
          id: k.kit_id,
          name: k.kit_name,
          plan: k.plan,
          status: k.status,
          cooldownHours: k.cooldown_hours,
          nextClaimAt: k.next_claim_at,
          expiresAt: k.expires_at,
          playerName: k.player_name,
          test: k.test_purchase,
          items: k.items,
        })),
        orders: (orders as ItemOrder[]).map((o) => ({
          id: o.order_id,
          status: o.status,
          playerName: o.player_name,
          total: o.total,
          paidAt: o.paid_at,
          claimedAt: o.claimed_at,
          test: o.test_purchase,
          items: o.items,
        })),
      },
      { headers: noStore }
    );
  } catch (error) {
    console.error("Account lookup failed:", error);
    return NextResponse.json({ error: "Could not load your account" }, { status: 500, headers: noStore });
  } finally {
    client.release();
  }
}
