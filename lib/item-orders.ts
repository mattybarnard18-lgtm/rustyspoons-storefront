// Server side of the Item Store: creating orders, matching them to Tip4Serv
// payments, and claiming them in game through the Discord bot.

import { randomBytes } from "node:crypto";
import { cleanName } from "@/lib/custom-kit";
import {
  buildCommands,
  isProductLine,
  linePrice,
  paymentValue,
  type DbClient,
  type KitItemLine,
} from "@/lib/kit-delivery";
import { ITEM_STORE_PRODUCT_SLUG } from "@/lib/checkout-products";
import { OrderError, quoteOrder } from "@/lib/item-store";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const ORDER_CODE_PATTERN = /\bRSI-[A-HJ-NP-Z2-9]{8}\b/g;
const MAX_PENDING_PER_HOUR = 20;

function newOrderCode() {
  const bytes = randomBytes(8);
  return `RSI-${[...bytes].map((b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("")}`;
}

/** Saves a priced order for a logged-in player before they pay. */
export async function createOrder(
  client: DbClient,
  opts: { discordId: string; discordName: string | null; playerName: unknown; items: unknown }
) {
  const player = cleanName(opts.playerName).slice(0, 64);
  if (player.length < 2) throw new OrderError("Enter the gamertag you play on, so we know who to deliver to.");
  const quote = quoteOrder(opts.items);
  if (!quote.ok) throw new OrderError(`The smallest order is £2.00. Add £${(quote.short / 100).toFixed(2)} more.`);

  const recent = await client.query(
    `SELECT COUNT(*)::int AS n FROM public.item_store_orders
     WHERE discord_id = $1 AND status = 'pending' AND created_at > NOW() - INTERVAL '1 hour'`,
    [opts.discordId]
  );
  if (Number(recent.rows[0]?.n) >= MAX_PENDING_PER_HOUR)
    throw new OrderError("You've started a lot of checkouts. Wait a few minutes, then try again.");

  const code = newOrderCode();
  const items: KitItemLine[] = quote.lines.map(({ code, name, quantity }) => ({ code, name, quantity }));
  const result = await client.query(
    `INSERT INTO public.item_store_orders
       (order_code, discord_id, discord_name, player_name, items, subtotal, discount, total)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8)
     RETURNING id`,
    [
      code,
      opts.discordId,
      opts.discordName,
      player,
      JSON.stringify(items),
      (quote.subtotal / 100).toFixed(2),
      (quote.discount / 100).toFixed(2),
      (quote.total / 100).toFixed(2),
    ]
  );
  return { id: Number(result.rows[0].id), code, playerName: player, quote };
}

/* ---------- Payments ---------- */

function collectStrings(value: unknown, out: string[], depth = 0) {
  if (depth > 6 || value == null || out.length > 500) return;
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.slice(0, 100).forEach((v) => collectStrings(v, out, depth + 1));
  else if (typeof value === "object") Object.values(value).forEach((v) => collectStrings(v, out, depth + 1));
}

/** Order codes anywhere in the payment's basket (they travel in a custom field). */
export function orderCodesIn(data: Record<string, unknown>): string[] {
  const strings: string[] = [];
  collectStrings(data.basket ?? data.products, strings);
  const codes = new Set<string>();
  for (const s of strings) for (const m of s.toUpperCase().matchAll(ORDER_CODE_PATTERN)) codes.add(m[0]);
  return [...codes].slice(0, 20);
}

/**
 * Without custom fields (a paid Tip4Serv feature) the order code can't travel
 * with the payment. Then each Item Store line in the basket is matched to the
 * buyer's pending order with the same total, or failing that their latest one.
 */
async function matchByBuyer(client: DbClient, data: Record<string, unknown>) {
  const user = (data.user && typeof data.user === "object" ? data.user : {}) as Record<string, unknown>;
  const discordId = typeof user.discord_id === "string" ? user.discord_id.trim() : "";
  if (!discordId) return [];
  const basket = Array.isArray(data.basket) ? data.basket : Array.isArray(data.products) ? data.products : [];
  const lines = basket.slice(0, 50).filter((l) => isProductLine(l, ITEM_STORE_PRODUCT_SLUG, "Item Store order"));
  const total = paymentValue(data).paid;
  const picked: Record<string, unknown>[] = [];
  for (const line of lines) {
    const amount = linePrice(line) ?? (lines.length === 1 ? total : null);
    const found = await client.query(
      `SELECT id, total, status, payment_id FROM public.item_store_orders
       WHERE discord_id = $1 AND status = 'pending' AND created_at > NOW() - INTERVAL '7 days'
         AND NOT (id = ANY($3::bigint[]))
       ORDER BY ($2::numeric IS NOT NULL AND ABS(total - $2::numeric) <= 0.01) DESC, created_at DESC
       LIMIT 1 FOR UPDATE`,
      [discordId, amount, picked.map((o) => o.id)]
    );
    if (found.rows[0]) picked.push(found.rows[0]);
    else console.warn("Item Store payment has no pending order to match", { discordId: discordId.slice(-4) });
  }
  return picked;
}

/**
 * Marks the orders in a successful payment as paid. Safe to call twice.
 * Orders the payment doesn't fully cover are held for staff review.
 */
export async function recordItemOrderPayment(
  client: DbClient,
  opts: { paymentId: string; data: Record<string, unknown>; mode: string; paidAt: Date; alreadyRefunded: boolean }
) {
  const codes = orderCodesIn(opts.data);
  let rows: Record<string, unknown>[] = [];
  if (codes.length) {
    const orders = await client.query(
      `SELECT id, total, status, payment_id FROM public.item_store_orders
       WHERE order_code = ANY($1::text[]) FOR UPDATE`,
      [codes]
    );
    rows = orders.rows;
  } else {
    rows = await matchByBuyer(client, opts.data);
  }
  const fresh = rows.filter((o) => o.status === "pending");
  if (!fresh.length) return 0;

  const { paid, currency } = paymentValue(opts.data);
  const expected = fresh.reduce((sum, o) => sum + Number(o.total), 0);
  const covered = currency === "GBP" && Number.isFinite(paid) && paid + 0.01 >= expected;

  const status = opts.alreadyRefunded ? "revoked" : covered ? "paid" : "review";
  const reason = opts.alreadyRefunded
    ? "refunded"
    : covered
      ? null
      : `paid ${Number.isFinite(paid) ? paid.toFixed(2) : "?"} ${currency || ""}, order total £${expected.toFixed(2)}`.trim();

  await client.query(
    `UPDATE public.item_store_orders
     SET status = $2, status_reason = $3, payment_id = $4, mode = $5, paid_at = $6, updated_at = NOW()
     WHERE id = ANY($1::bigint[]) AND status = 'pending'`,
    [fresh.map((o) => o.id), status, reason, opts.paymentId, opts.mode, opts.paidAt]
  );
  return fresh.length;
}

/** Stops orders from a refunded payment being claimed. Delivered orders keep their history. */
export async function revokeItemOrders(client: DbClient, paymentId: string) {
  await client.query(
    `UPDATE public.item_store_orders
     SET status = 'revoked', status_reason = 'refunded', updated_at = NOW()
     WHERE payment_id = $1 AND status IN ('paid', 'review', 'pending')`,
    [paymentId]
  );
}

/* ---------- Listing and claiming ---------- */

export type ItemOrder = {
  order_id: number;
  code: string;
  status: string;
  status_reason: string | null;
  player_name: string;
  items: KitItemLine[];
  total: number;
  test_purchase: boolean;
  paid_at: string | null;
  claimed_at: string | null;
};

function describe(row: Record<string, unknown>): ItemOrder {
  return {
    order_id: Number(row.id),
    code: String(row.order_code),
    status: String(row.status),
    status_reason: (row.status_reason as string) ?? null,
    player_name: String(row.player_name),
    items: row.items as KitItemLine[],
    total: Number(row.total),
    test_purchase: row.mode !== "live",
    paid_at: row.paid_at ? new Date(String(row.paid_at)).toISOString() : null,
    claimed_at: row.claimed_at ? new Date(String(row.claimed_at)).toISOString() : null,
  };
}

const ORDER_COLUMNS = `id, order_code, status, status_reason, player_name, items, total, mode, paid_at, claimed_at`;

/** A player's paid orders (not abandoned checkouts), newest first. */
export async function listItemOrders(client: DbClient, discordId: string, opts: { orderId?: number | null; limit?: number } = {}) {
  const result = await client.query(
    `SELECT ${ORDER_COLUMNS} FROM public.item_store_orders
     WHERE discord_id = $1 AND status <> 'pending' AND ($2::bigint IS NULL OR id = $2)
     ORDER BY COALESCE(paid_at, created_at) DESC LIMIT $3`,
    [discordId, opts.orderId ?? null, opts.limit ?? 50]
  );
  return result.rows.map(describe);
}

/** Locks every paid order (or just `orderId`) and returns the commands to deliver it. */
export async function claimItemOrders(
  client: DbClient,
  opts: { discordId: string; orderId?: number | null; deliverTo?: string | null }
) {
  await client.query("BEGIN");
  try {
    const rows = (
      await client.query(
        `SELECT ${ORDER_COLUMNS} FROM public.item_store_orders
         WHERE discord_id = $1 AND status = 'paid' AND ($2::bigint IS NULL OR id = $2)
         ORDER BY paid_at FOR UPDATE`,
        [opts.discordId, opts.orderId ?? null]
      )
    ).rows.map(describe);

    const claims = [];
    for (const order of rows) {
      const player = cleanName(opts.deliverTo || order.player_name).slice(0, 64);
      // No gamertag saved (bought as a plain Tip4Serv product): leave it ready.
      if (!player) continue;
      const commands = buildCommands(player, order.items);
      const inserted = await client.query(
        `INSERT INTO public.item_store_claims (order_id, player_name, commands)
         VALUES ($1, $2, $3::jsonb) RETURNING id`,
        [order.order_id, player, JSON.stringify(commands)]
      );
      await client.query(
        `UPDATE public.item_store_orders SET status = 'delivering', updated_at = NOW() WHERE id = $1`,
        [order.order_id]
      );
      claims.push({ claim_id: Number(inserted.rows[0].id), order, player_name: player, commands });
    }
    await client.query("COMMIT");
    return claims;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}

/**
 * Records how a delivery went. Anything that reached the player marks the
 * order claimed, so it can't be given twice. A failed delivery puts it back.
 */
export async function finishItemClaim(
  client: DbClient,
  claimId: number,
  orderId: number,
  outcome: "delivered" | "partial" | "failed",
  error?: string | null
) {
  await client.query(
    `UPDATE public.item_store_claims SET status = $2, error_message = $3, completed_at = NOW()
     WHERE id = $1 AND status = 'issued'`,
    [claimId, outcome, outcome === "delivered" ? null : String(error || "").slice(0, 500) || null]
  );
  await client.query(
    `UPDATE public.item_store_orders
     SET status = $2, claimed_at = CASE WHEN $2 = 'claimed' THEN NOW() ELSE claimed_at END,
         status_reason = $3, updated_at = NOW()
     WHERE id = $1 AND status = 'delivering'`,
    [
      orderId,
      outcome === "failed" ? "paid" : "claimed",
      outcome === "partial" ? `partly delivered: ${String(error || "").slice(0, 200)}` : null,
    ]
  );
}
