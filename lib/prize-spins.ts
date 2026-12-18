// Server side of Prize Spins: buying spins, spinning, and handing prizes out
// in game or on Discord through the bot's /claim command.
//
// 1. The player checks out on /prize-spins. A pending order is saved against
//    their Discord account, and Tip4Serv charges the "prize-spins" donation
//    product for the total.
// 2. The payment webhook matches the payment to that order and marks it paid.
// 3. Each spin is picked here on the server and saved as a win to deliver.
// 4. /claim gives item prizes over RCON, gives the Discord role for lifetime
//    kits, and asks the player to screenshot one-time kit and kit timer reset
//    wins and open a ticket, so staff can hand them out.

import { randomBytes, randomInt } from "node:crypto";
import { cleanName } from "@/lib/custom-kit";
import { isProductLine, linePrice, paymentValue, type DbClient, type KitItemLine } from "@/lib/kit-delivery";
import { PRIZE_SPINS_PRODUCT_SLUG } from "@/lib/checkout-products";
import { MAX_SPINS_PER_ORDER, tierPrice } from "@/lib/prize-spin-tiers";
import { specialItems } from "@/lib/store-specials";
import { fetchFromTip4Serv } from "@/lib/api-client";

export class SpinError extends Error {}

const MAX_PENDING_PER_HOUR = 20;
const DAY_MS = 24 * 60 * 60 * 1000;

/* ---------- Wipes ---------- */

type Config = { enabled: boolean; boosted: number; anchor: Date; intervalDays: number };

export async function loadConfig(client: DbClient): Promise<Config | null> {
  const row = (
    await client.query(
      `SELECT enabled, spins_per_wipe_boosted, wipe_anchor, wipe_interval_days
       FROM public.prize_spin_config WHERE id = 1`
    )
  ).rows[0];
  if (!row) return null;
  return {
    enabled: Boolean(row.enabled),
    boosted: Number(row.spins_per_wipe_boosted),
    anchor: new Date(String(row.wipe_anchor)),
    intervalDays: Number(row.wipe_interval_days),
  };
}

/** When the current wipe started (the latest wipe time at or before now). */
export function currentWipeStart(anchor: Date, intervalDays: number, now = Date.now()) {
  const interval = intervalDays * DAY_MS;
  const steps = Math.floor((now - anchor.getTime()) / interval);
  return new Date(anchor.getTime() + steps * interval);
}

/* ---------- Checkout ---------- */

export async function createSpinOrder(
  client: DbClient,
  opts: { discordId: string; discordName: string | null; playerName: unknown; tier: unknown; quantity: unknown }
) {
  const config = await loadConfig(client);
  if (!config?.enabled) throw new SpinError("Prize Spins aren't open right now.");
  const tier = Number(opts.tier);
  const price = tierPrice(tier);
  if (!price) throw new SpinError("Pick a tier first.");
  const quantity = Number(opts.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_SPINS_PER_ORDER)
    throw new SpinError(`You can buy 1 to ${MAX_SPINS_PER_ORDER} spins at a time.`);
  const player = cleanName(opts.playerName).slice(0, 64);
  if (player.length < 2) throw new SpinError("Enter the gamertag you play on, so /claim knows who to send prizes to.");

  const recent = await client.query(
    `SELECT COUNT(*)::int AS n FROM public.prize_spin_orders
     WHERE discord_id = $1 AND status = 'pending' AND created_at > NOW() - INTERVAL '1 hour'`,
    [opts.discordId]
  );
  if (Number(recent.rows[0]?.n) >= MAX_PENDING_PER_HOUR)
    throw new SpinError("You've started a lot of checkouts. Wait a few minutes, then try again.");

  const total = price * quantity;
  const result = await client.query(
    `INSERT INTO public.prize_spin_orders
       (discord_id, discord_name, player_name, tier, quantity, unit_price, total)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [opts.discordId, opts.discordName, player, tier, quantity, price.toFixed(2), total.toFixed(2)]
  );
  return { id: Number(result.rows[0].id), tier, quantity, total, playerName: player };
}

/* ---------- Payments ---------- */

/**
 * Marks the spin orders in a successful payment as paid. Each Prize Spins
 * line is matched to the buyer's pending order with the same total, or
 * failing that their newest one. Safe to call twice for the same payment.
 */
export async function recordSpinPayment(
  client: DbClient,
  opts: { paymentId: string; data: Record<string, unknown>; mode: string; paidAt: Date; alreadyRefunded: boolean }
) {
  const user = (opts.data.user && typeof opts.data.user === "object" ? opts.data.user : {}) as Record<string, unknown>;
  const discordId = typeof user.discord_id === "string" ? user.discord_id.trim() : "";
  const basket = Array.isArray(opts.data.basket)
    ? opts.data.basket
    : Array.isArray(opts.data.products)
      ? opts.data.products
      : [];
  const lines = basket.slice(0, 50).filter((l) => isProductLine(l, PRIZE_SPINS_PRODUCT_SLUG, "Prize spins"));
  if (!lines.length) return 0;
  if (!discordId) {
    console.warn("Prize Spins payment has no Discord ID", { paymentId: opts.paymentId });
    return 0;
  }

  const already = await client.query(
    `SELECT 1 FROM public.prize_spin_orders WHERE payment_id = $1 LIMIT 1`,
    [opts.paymentId]
  );
  if (already.rowCount) return 0;

  const { paid, currency } = paymentValue(opts.data);
  const picked: { id: number; total: number }[] = [];
  for (const line of lines) {
    const amount = linePrice(line) ?? (lines.length === 1 ? paid : null);
    const found = await client.query(
      `SELECT id, total FROM public.prize_spin_orders
       WHERE discord_id = $1 AND status = 'pending' AND created_at > NOW() - INTERVAL '7 days'
         AND NOT (id = ANY($3::bigint[]))
       ORDER BY ($2::numeric IS NOT NULL AND ABS(total - $2::numeric) <= 0.01) DESC, created_at DESC
       LIMIT 1 FOR UPDATE`,
      [discordId, amount, picked.map((o) => o.id)]
    );
    const row = found.rows[0];
    if (row) picked.push({ id: Number(row.id), total: Number(row.total) });
    else console.warn("Prize Spins payment has no pending order to match", { discordId: discordId.slice(-4) });
  }
  if (!picked.length) return 0;

  const expected = picked.reduce((sum, o) => sum + o.total, 0);
  // Other products in the same basket also count towards `paid`, so this is
  // only a guard against obviously short payments.
  const covered = currency === "GBP" && Number.isFinite(paid) && paid + 0.01 >= expected;
  const status = opts.alreadyRefunded ? "revoked" : covered ? "paid" : "review";
  const reason = opts.alreadyRefunded
    ? "refunded"
    : covered
      ? null
      : `paid ${Number.isFinite(paid) ? paid.toFixed(2) : "?"} ${currency || ""}, spins total £${expected.toFixed(2)}`.trim();

  await client.query(
    `UPDATE public.prize_spin_orders
     SET status = $2, status_reason = $3, payment_id = $4, mode = $5, paid_at = $6, updated_at = NOW()
     WHERE id = ANY($1::bigint[]) AND status = 'pending'`,
    [picked.map((o) => o.id), status, reason, opts.paymentId, opts.mode, opts.paidAt]
  );
  return picked.length;
}

/** A refund stops the unused spins and any prizes from them that haven't been handed out. */
export async function revokeSpinOrders(client: DbClient, paymentId: string) {
  const orders = await client.query(
    `UPDATE public.prize_spin_orders
     SET status = 'revoked', status_reason = 'refunded', updated_at = NOW()
     WHERE payment_id = $1 AND status IN ('pending', 'paid', 'review')
     RETURNING id`,
    [paymentId]
  );
  const ids = orders.rows.map((r) => Number(r.id));
  if (!ids.length) return;
  await client.query(
    `UPDATE public.prize_spin_deliveries d
     SET delivery_status = 'revoked', last_error = 'refunded', updated_at = NOW()
     FROM public.prize_spin_results r
     WHERE d.spin_id = r.spin_id AND r.order_id = ANY($1::bigint[])
       AND d.delivery_status IN ('pending', 'failed', 'staff')`,
    [ids]
  );
}

/* ---------- Spinning ---------- */

export type PrizeRow = {
  prize_id: string;
  prize_name: string;
  rarity: string;
  standard_odds: number;
  boosted_odds: number;
  tier: number;
  kit_type: "lifetime" | "one_time" | null;
  product_id: number | null;
};

/** How a prize reaches the player. */
export function deliveryMethod(prize: { kit_type: string | null; product_id: number | null }): "items" | "role" | "staff" {
  if (prize.kit_type === "lifetime") return "role";
  if (prize.kit_type == null && specialItems(prize.product_id)) return "items";
  return "staff";
}

function pick(prizes: PrizeRow[], key: "standard_odds" | "boosted_odds") {
  // Work in 1/10000ths of a percent so the odds stay exact.
  const weights = prizes.map((p) => Math.round(Number(p[key]) * 10_000));
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = randomInt(total);
  for (let i = 0; i < prizes.length; i++) {
    roll -= weights[i];
    if (roll < 0) return prizes[i];
  }
  return prizes[prizes.length - 1];
}

function newWinCode() {
  return `PS-${randomBytes(4).toString("hex").toUpperCase()}`;
}

/** Spends one paid spin on the tier and saves the prize it lands on. */
export async function spin(client: DbClient, discordId: string, tierValue: unknown) {
  const tier = Number(tierValue);
  if (!tierPrice(tier)) throw new SpinError("Pick a tier first.");

  await client.query("BEGIN");
  try {
    // One spin at a time per player, so the boosted count can't be raced.
    await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [`prize-spins:${discordId}`]);
    const config = await loadConfig(client);
    if (!config?.enabled) throw new SpinError("Prize Spins aren't open right now.");

    const order = (
      await client.query(
        `SELECT id, player_name FROM public.prize_spin_orders
         WHERE discord_id = $1 AND tier = $2 AND status = 'paid' AND spins_used < quantity
         ORDER BY paid_at, id LIMIT 1 FOR UPDATE`,
        [discordId, tier]
      )
    ).rows[0];
    if (!order) throw new SpinError("You don't have any spins left on this tier. Buy some to spin.");

    const prizes = (
      await client.query(
        `SELECT prize_id, prize_name, rarity, standard_odds, boosted_odds, tier, kit_type, product_id
         FROM public.prize_spin_prizes WHERE active = TRUE AND tier = $1 ORDER BY display_order`,
        [tier]
      )
    ).rows as unknown as PrizeRow[];
    if (!prizes.length) throw new SpinError("This tier has no prizes right now.");

    const wipeStart = currentWipeStart(config.anchor, config.intervalDays);
    const count = Number(
      (
        await client.query(
          `SELECT COUNT(*)::int AS n FROM public.prize_spin_results
           WHERE customer_key = $1 AND wipe_started_at = $2`,
          [discordId, wipeStart]
        )
      ).rows[0]?.n ?? 0
    );
    const boosted = count < config.boosted;
    const key = boosted ? "boosted_odds" : "standard_odds";
    const prize = pick(prizes, key);

    const result = await client.query(
      `INSERT INTO public.prize_spin_results
         (customer_key, prize_id, wipe_started_at, odds_type, odds_used, spin_number_in_wipe, order_id, tier)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING spin_id, created_at`,
      [discordId, prize.prize_id, wipeStart, boosted ? "boosted" : "standard", prize[key], count + 1, order.id, tier]
    );
    const spinId = String(result.rows[0].spin_id);
    const winCode = newWinCode();
    await client.query(
      `INSERT INTO public.prize_spin_deliveries
         (spin_id, customer_key, prize_id, discord_id, player_name, method, win_code)
       VALUES ($1, $2, $3, $2, $4, $5, $6)`,
      [spinId, discordId, prize.prize_id, order.player_name, deliveryMethod(prize), winCode]
    );
    await client.query(
      `UPDATE public.prize_spin_orders SET spins_used = spins_used + 1, updated_at = NOW() WHERE id = $1`,
      [order.id]
    );
    await client.query("COMMIT");
    return {
      spinId,
      winCode,
      prizeId: prize.prize_id,
      boosted,
      method: deliveryMethod(prize),
      createdAt: new Date(String(result.rows[0].created_at)).toISOString(),
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}

/* ---------- Player summary ---------- */

export type PrizeWin = {
  win_id: string;
  win_code: string;
  prize_id: string;
  prize_name: string;
  rarity: string;
  kit_type: "lifetime" | "one_time" | null;
  product_id: number | null;
  tier: number;
  method: "items" | "role" | "staff";
  status: string;
  player_name: string | null;
  boosted: boolean;
  won_at: string;
  test_purchase: boolean;
};

const WIN_COLUMNS = `d.delivery_id, d.win_code, d.prize_id, p.prize_name, p.rarity, p.kit_type, p.product_id,
  p.tier, d.method, d.delivery_status, d.player_name, r.odds_type, r.created_at, o.mode`;
const WIN_FROM = `public.prize_spin_deliveries d
  JOIN public.prize_spin_results r ON r.spin_id = d.spin_id
  JOIN public.prize_spin_prizes p ON p.prize_id = d.prize_id
  LEFT JOIN public.prize_spin_orders o ON o.id = r.order_id`;

function describeWin(row: Record<string, unknown>): PrizeWin {
  return {
    win_id: String(row.delivery_id),
    win_code: String(row.win_code),
    prize_id: String(row.prize_id),
    prize_name: String(row.prize_name),
    rarity: String(row.rarity),
    kit_type: (row.kit_type as PrizeWin["kit_type"]) ?? null,
    product_id: row.product_id == null ? null : Number(row.product_id),
    tier: Number(row.tier),
    method: (row.method as PrizeWin["method"]) ?? "staff",
    status: String(row.delivery_status),
    player_name: (row.player_name as string) ?? null,
    boosted: row.odds_type === "boosted",
    won_at: new Date(String(row.created_at)).toISOString(),
    test_purchase: row.mode != null && row.mode !== "live",
  };
}

export async function listWins(client: DbClient, discordId: string, opts: { limit?: number; openOnly?: boolean } = {}) {
  const result = await client.query(
    `SELECT ${WIN_COLUMNS} FROM ${WIN_FROM}
     WHERE d.discord_id = $1 ${opts.openOnly ? `AND d.delivery_status IN ('pending', 'failed', 'staff', 'processing')` : ""}
     ORDER BY r.created_at DESC LIMIT $2`,
    [discordId, opts.limit ?? 25]
  );
  return result.rows.map(describeWin);
}

/** Spins left per tier, pending checkouts and boosted spins left this wipe. */
export async function spinSummary(client: DbClient, discordId: string) {
  const config = await loadConfig(client);
  const balances = await client.query(
    `SELECT tier, SUM(quantity - spins_used)::int AS left
     FROM public.prize_spin_orders WHERE discord_id = $1 AND status = 'paid'
     GROUP BY tier`,
    [discordId]
  );
  const other = await client.query(
    `SELECT
       COUNT(*) FILTER (WHERE status = 'pending' AND created_at > NOW() - INTERVAL '2 hours')::int AS pending,
       COUNT(*) FILTER (WHERE status = 'review')::int AS review
     FROM public.prize_spin_orders WHERE discord_id = $1`,
    [discordId]
  );
  let boostedLeft = 0;
  if (config) {
    const wipeStart = currentWipeStart(config.anchor, config.intervalDays);
    const used = Number(
      (
        await client.query(
          `SELECT COUNT(*)::int AS n FROM public.prize_spin_results WHERE customer_key = $1 AND wipe_started_at = $2`,
          [discordId, wipeStart]
        )
      ).rows[0]?.n ?? 0
    );
    boostedLeft = Math.max(0, config.boosted - used);
  }
  const spins: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
  for (const row of balances.rows) spins[Number(row.tier)] = Number(row.left);
  return {
    spins,
    boostedLeft,
    pendingCheckouts: Number(other.rows[0]?.pending ?? 0),
    heldForReview: Number(other.rows[0]?.review ?? 0),
  };
}

/* ---------- Claiming ---------- */

/** Locks the player's unclaimed prizes with the given delivery methods. */
export async function lockClaimableWins(client: DbClient, discordId: string, methods: PrizeWin["method"][]) {
  await client.query("BEGIN");
  try {
    const rows = (
      await client.query(
        `SELECT ${WIN_COLUMNS} FROM ${WIN_FROM}
         WHERE d.discord_id = $1 AND d.delivery_status IN ('pending', 'failed') AND d.method = ANY($2::text[])
         ORDER BY r.created_at FOR UPDATE OF d`,
        [discordId, methods]
      )
    ).rows.map(describeWin);
    if (rows.length) {
      await client.query(
        `UPDATE public.prize_spin_deliveries
         SET delivery_status = 'processing', attempts = attempts + 1, updated_at = NOW()
         WHERE delivery_id = ANY($1::uuid[])`,
        [rows.map((w) => w.win_id)]
      );
    }
    await client.query("COMMIT");
    return rows;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}

export async function finishWin(
  client: DbClient,
  winId: string,
  outcome: "delivered" | "failed" | "pending" | "staff",
  opts: { error?: string | null; playerName?: string | null } = {}
) {
  await client.query(
    `UPDATE public.prize_spin_deliveries
     SET delivery_status = $2,
         last_error = $3,
         player_name = COALESCE($4, player_name),
         delivered_at = CASE WHEN $2 = 'delivered' THEN NOW() ELSE delivered_at END,
         updated_at = NOW()
     WHERE delivery_id = $1 AND delivery_status = 'processing'`,
    [winId, outcome, opts.error ? String(opts.error).slice(0, 500) : null, opts.playerName ?? null]
  );
}

/** The game items an item prize gives. */
export function winItems(win: PrizeWin): KitItemLine[] {
  return specialItems(win.product_id) ?? [];
}

/* ---------- Discord roles for lifetime kits ---------- */

const roleCache = new Map<number, { roles: string[]; at: number }>();

/** The Discord roles Tip4Serv gives for a product, read from its delivery actions. */
export async function productRoles(productId: number): Promise<string[]> {
  const cached = roleCache.get(productId);
  if (cached && Date.now() - cached.at < 10 * 60 * 1000) return cached.roles;
  const response = await fetchFromTip4Serv(`/store/product/${productId}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`Tip4Serv product ${productId} lookup failed with HTTP ${response.status}`);
  const product = (await response.json()) as { actions?: unknown };
  const roles = new Set<string>();
  const actions = product.actions && typeof product.actions === "object" ? Object.values(product.actions) : [];
  for (const action of actions) {
    const commands = (action as { payment_command?: unknown })?.payment_command;
    if (!Array.isArray(commands)) continue;
    for (const command of commands) {
      const role = (command as { give_role?: unknown })?.give_role;
      if (typeof role === "string" && /^\d{5,25}$/.test(role)) roles.add(role);
    }
  }
  const list = [...roles];
  roleCache.set(productId, { roles: list, at: Date.now() });
  return list;
}
