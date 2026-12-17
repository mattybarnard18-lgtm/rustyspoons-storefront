// In-game delivery for custom kit builder orders.
//
// Tip4Serv tells us about a custom kit purchase through the payment webhook.
// The kit is stored as an "entitlement" the player owns. The Discord bot's
// claim command then calls the game delivery API, which checks the kit's
// cooldown and hands back the console commands to run on the server.

import { createHash, timingSafeEqual } from "node:crypto";
import {
  cleanName,
  KitError,
  quoteKit,
  sanitiseDraft,
  type KitDraft,
  type Layout,
} from "@/lib/custom-kit";
import { CUSTOM_KIT_PRODUCT_SLUG } from "@/lib/checkout-products";

export type DbClient = {
  query: (
    text: string,
    params?: unknown[]
  ) => Promise<{ rows: Record<string, unknown>[]; rowCount: number | null }>;
};

export const DEFAULT_GIVE_COMMAND = 'inventory.giveto "{player}" {item} {amount}';
const MONTHLY_DAYS = 31;

/* ---------- Bot authentication ---------- */

/** True when the request carries the game delivery API key as a bearer token. */
export function botAuthorised(header: string | null): boolean {
  const key = process.env.GAME_DELIVERY_API_KEY;
  if (!key || !header?.startsWith("Bearer ")) return false;
  const hash = (v: string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(hash(header.slice(7).trim()), hash(key));
}

/* ---------- Reading kits out of the Tip4Serv webhook ---------- */

type Fields = Map<string, string>;

// Tip4Serv's webhook format for custom fields isn't fixed, so collect every
// string value under a basket line, keyed by its own name and by any
// name/marker/label on the object that holds it.
function collectFields(value: unknown, fields: Fields, key = "", depth = 0) {
  if (depth > 5 || value == null) return;
  if (typeof value === "string" || typeof value === "number") {
    if (key && !fields.has(key)) fields.set(key, String(value));
    return;
  }
  if (Array.isArray(value)) {
    value.slice(0, 100).forEach((v) => collectFields(v, fields, key, depth + 1));
    return;
  }
  if (typeof value !== "object") return;
  const obj = value as Record<string, unknown>;
  const label = [obj.marker, obj.name, obj.key, obj.label, obj.slug].find(
    (v) => typeof v === "string" && v.startsWith("kit_")
  ) as string | undefined;
  if (label && (typeof obj.value === "string" || typeof obj.value === "number")) {
    fields.set(label, String(obj.value));
  }
  for (const [k, v] of Object.entries(obj)) collectFields(v, fields, k.toLowerCase(), depth + 1);
}

function parseLayout(text: string): Layout | null {
  if (!text.includes("wear")) return null;
  try {
    const parsed = JSON.parse(text);
    if (parsed && Array.isArray(parsed.wear) && Array.isArray(parsed.main) && Array.isArray(parsed.belt)) {
      return parsed as Layout;
    }
  } catch {
    // not JSON
  }
  return null;
}

type KitOrder = { lineIndex: number; draft: KitDraft; expectedPence: number; playerName?: string | null };

/** True when a basket line is the given checkout-only Tip4Serv product. */
export function isProductLine(line: unknown, slug: string, name: string): boolean {
  if (!line || typeof line !== "object") return false;
  const l = line as Record<string, unknown>;
  const nested = (l.product && typeof l.product === "object" ? l.product : {}) as Record<string, unknown>;
  const slugs = [l.slug, nested.slug].filter((v) => typeof v === "string");
  if (slugs.includes(slug)) return true;
  const names = [l.name, l.product_name, nested.name].filter((v): v is string => typeof v === "string");
  return names.some((n) => n.trim().toLowerCase() === name.toLowerCase());
}

/** The amount Tip4Serv charged for one basket line, if it says. */
export function linePrice(line: unknown): number | null {
  if (!line || typeof line !== "object") return null;
  const l = line as Record<string, unknown>;
  const value = Number(l.donation_amount ?? l.price ?? l.total_price ?? l.amount);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function kitOrdersFrom(basket: unknown[], isSubscription: boolean): KitOrder[] {
  const orders: KitOrder[] = [];
  basket.slice(0, 50).forEach((line, lineIndex) => {
    const fields: Fields = new Map();
    collectFields(line, fields);
    const layout =
      parseLayout(fields.get("kit_layout") || "") ??
      [...fields.values()].map(parseLayout).find(Boolean) ??
      null;
    if (!layout) return;

    const planField = fields.get("kit_plan");
    const draft = sanitiseDraft({
      name: fields.get("kit_name") || "",
      plan: planField === "lifetime" || planField === "monthly" ? planField : isSubscription ? "monthly" : "lifetime",
      // Default to the longest cooldown if the field didn't come through.
      cooldownHours: Number(fields.get("kit_cooldown")) || 24,
      layout,
    });
    try {
      const quote = quoteKit(draft);
      orders.push({ lineIndex, draft: { ...draft, name: quote.name }, expectedPence: quote.price });
    } catch (error) {
      console.warn("Custom kit in payment is not valid:", error instanceof KitError ? error.message : error);
    }
  });
  return orders;
}

export function playerNameFrom(data: Record<string, unknown>): string | null {
  const fields: Fields = new Map();
  collectFields(data.user, fields);
  collectFields(data.basket ?? data.products, fields);
  for (const key of ["ingame_username", "rust_username", "gamertag", "kit_gamertag", "username"]) {
    const name = cleanName(fields.get(key)).slice(0, 64);
    if (name) return name;
  }
  return null;
}

/**
 * What a payment is worth towards an order: the amount charged plus any gift
 * card, coupon, loyalty points or cart discount Tip4Serv applied.
 */
export function paymentValue(data: Record<string, unknown>): { paid: number; currency: string } {
  const amount = data.amount as { total_paid?: unknown; currency?: unknown } | undefined;
  const discount = (data.discount && typeof data.discount === "object" ? data.discount : {}) as Record<string, unknown>;
  const credit = (v: unknown) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
  const charged = Number(amount?.total_paid ?? 0);
  return {
    paid: charged + credit(discount.discount_amount) + credit(discount.cart_discount_amount),
    currency: String(amount?.currency || "GBP").toUpperCase(),
  };
}

/**
 * Stores every custom kit in a successful payment. Safe to call twice for the
 * same payment. Returns how many kits were recorded.
 */
export async function recordKitOrders(
  client: DbClient,
  opts: {
    paymentId: string;
    data: Record<string, unknown>;
    mode: string;
    paidAt: Date;
    isSubscription: boolean;
    alreadyRefunded: boolean;
    /** False for renewals, which must not pick up a new saved kit. */
    matchCheckouts?: boolean;
  }
): Promise<number> {
  const { data } = opts;
  const basket = Array.isArray(data.basket) ? data.basket : Array.isArray(data.products) ? data.products : [];
  const orders = kitOrdersFrom(basket, opts.isSubscription);

  const user = (data.user && typeof data.user === "object" ? data.user : {}) as Record<string, unknown>;
  const discordId = typeof user.discord_id === "string" && user.discord_id.trim() ? user.discord_id.trim() : null;
  const steamId = typeof user.steam_id === "string" && user.steam_id.trim() ? user.steam_id.trim() : null;
  const checkoutName = playerNameFrom(data);

  // Kits whose contents didn't come with the payment: match the kit the
  // player saved at checkout (same Discord ID, same amount).
  if (opts.matchCheckouts !== false && discordId) {
    const kitLines = basket
      .slice(0, 50)
      .map((line, lineIndex) => ({ line, lineIndex }))
      .filter(
        ({ line, lineIndex }) =>
          !orders.some((o) => o.lineIndex === lineIndex) && isProductLine(line, CUSTOM_KIT_PRODUCT_SLUG, "Custom kit")
      );
    const total = paymentValue(data).paid;
    for (const { line, lineIndex } of kitLines) {
      const already = await client.query(
        `SELECT 1 FROM public.custom_kit_payments WHERE payment_id = $1 AND line_index = $2`,
        [opts.paymentId, lineIndex]
      );
      if (already.rowCount) continue;
      const amount = linePrice(line) ?? (kitLines.length === 1 ? total : null);
      const found = await client.query(
        `SELECT id, draft, player_name FROM public.custom_kit_checkouts
         WHERE discord_id = $1 AND status = 'pending' AND created_at > NOW() - INTERVAL '14 days'
         ORDER BY ($2::numeric IS NOT NULL AND ABS(price - $2::numeric) <= 0.01) DESC, created_at DESC
         LIMIT 1 FOR UPDATE SKIP LOCKED`,
        [discordId, amount]
      );
      const row = found.rows[0];
      if (!row) {
        console.warn("Custom kit payment has no saved kit to match", { paymentId: opts.paymentId, lineIndex });
        continue;
      }
      try {
        const draft = sanitiseDraft(row.draft);
        const quote = quoteKit(draft);
        orders.push({
          lineIndex,
          draft: { ...draft, name: quote.name },
          expectedPence: quote.price,
          playerName: typeof row.player_name === "string" ? row.player_name : null,
        });
        await client.query(
          `UPDATE public.custom_kit_checkouts SET status = 'paid', payment_id = $2, paid_at = NOW() WHERE id = $1`,
          [row.id, opts.paymentId]
        );
      } catch (error) {
        console.warn("Saved custom kit is not valid:", error instanceof KitError ? error.message : error);
      }
    }
  }
  if (!orders.length) return 0;

  // Tip4Serv charges the product's own price, so check the payment covered
  // what the builder quoted. Underpaid kits wait for staff review.
  const { paid, currency } = paymentValue(data);
  const expectedTotal = orders.reduce((sum, o) => sum + o.expectedPence, 0) / 100;
  const underpaid = currency === "GBP" && Number.isFinite(paid) && paid + 0.01 < expectedTotal;

  const status = opts.alreadyRefunded ? "revoked" : underpaid ? "review" : "active";
  const reason = opts.alreadyRefunded
    ? "refunded"
    : underpaid
      ? `paid £${paid.toFixed(2)}, kit price £${expectedTotal.toFixed(2)}`
      : null;

  let recorded = 0;
  for (const order of orders) {
    const seen = await client.query(
      `SELECT 1 FROM public.custom_kit_payments WHERE payment_id = $1 AND line_index = $2`,
      [opts.paymentId, order.lineIndex]
    );
    if (seen.rowCount) continue;

    const playerName = order.playerName || checkoutName;
    const owner = discordId
      ? `discord:${discordId}`
      : playerName
        ? `player:${playerName.toLowerCase()}`
        : `payment:${opts.paymentId}:${order.lineIndex}`;
    const { draft } = order;
    const key = createHash("sha256")
      .update(`${owner}|${draft.plan}|${draft.cooldownHours}|${JSON.stringify(draft.layout)}`)
      .digest("hex");
    const quote = quoteKit(draft);
    const items = quote.lines.map(({ code, name, quantity }) => ({ code, name, quantity }));

    const result = await client.query(
      `INSERT INTO public.custom_kit_entitlements
         (entitlement_key, discord_id, player_name, steam_id, kit_name, plan,
          cooldown_hours, layout, items, expected_price, status, status_reason,
          expires_at, mode, last_payment_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10, $11, $12,
               CASE WHEN $6 = 'lifetime' THEN NULL
                    ELSE $13::timestamptz + make_interval(days => $14) END,
               $15, $16)
       ON CONFLICT (entitlement_key) DO UPDATE SET
         player_name = COALESCE(EXCLUDED.player_name, public.custom_kit_entitlements.player_name),
         steam_id = COALESCE(EXCLUDED.steam_id, public.custom_kit_entitlements.steam_id),
         kit_name = EXCLUDED.kit_name,
         status = EXCLUDED.status,
         status_reason = EXCLUDED.status_reason,
         expires_at = CASE
           WHEN EXCLUDED.plan = 'lifetime' THEN NULL
           ELSE GREATEST(COALESCE(public.custom_kit_entitlements.expires_at, NOW()), NOW())
                + make_interval(days => $14)
         END,
         mode = EXCLUDED.mode,
         last_payment_id = EXCLUDED.last_payment_id,
         updated_at = NOW()
       RETURNING id`,
      [
        key,
        discordId,
        playerName,
        steamId,
        draft.name,
        draft.plan,
        draft.cooldownHours,
        JSON.stringify(draft.layout),
        JSON.stringify(items),
        (order.expectedPence / 100).toFixed(2),
        status,
        reason,
        opts.paidAt,
        MONTHLY_DAYS,
        opts.mode,
        opts.paymentId,
      ]
    );

    await client.query(
      `INSERT INTO public.custom_kit_payments (payment_id, line_index, entitlement_id)
       VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
      [opts.paymentId, order.lineIndex, result.rows[0].id]
    );
    recorded++;
  }
  return recorded;
}

/**
 * Gives the monthly kits a subscription paid for another month after a
 * renewal. A kit that still has 20+ days left isn't extended again, so a
 * resent renewal event can't add a second month.
 */
export async function extendKitSubscription(
  client: DbClient,
  paymentId: string,
  data: Record<string, unknown> = {}
) {
  const result = await client.query(
    `UPDATE public.custom_kit_entitlements
     SET expires_at = GREATEST(COALESCE(expires_at, NOW()), NOW()) + make_interval(days => $2),
         updated_at = NOW()
     WHERE plan = 'monthly'
       AND status <> 'revoked'
       AND (expires_at IS NULL OR expires_at < NOW() + INTERVAL '20 days')
       AND id IN (SELECT entitlement_id FROM public.custom_kit_payments WHERE payment_id = $1)`,
    [paymentId, MONTHLY_DAYS]
  );
  if (result.rowCount) return result.rowCount;

  // Renewals can carry their own payment ID. Then extend the player's
  // monthly kit that costs what was paid and is due to run out.
  const user = (data.user && typeof data.user === "object" ? data.user : {}) as Record<string, unknown>;
  const discordId = typeof user.discord_id === "string" ? user.discord_id.trim() : "";
  if (!discordId) return 0;
  const { paid } = paymentValue(data);
  const fallback = await client.query(
    `WITH due AS (
       SELECT id FROM public.custom_kit_entitlements
       WHERE discord_id = $1 AND plan = 'monthly' AND status <> 'revoked'
         AND (expires_at IS NULL OR expires_at < NOW() + INTERVAL '20 days')
         AND ($3::numeric <= 0 OR ABS(expected_price - $3::numeric) <= 0.01)
       ORDER BY expires_at NULLS FIRST
       LIMIT 1
     )
     UPDATE public.custom_kit_entitlements e
     SET expires_at = GREATEST(COALESCE(e.expires_at, NOW()), NOW()) + make_interval(days => $2),
         last_payment_id = $4, updated_at = NOW()
     FROM due WHERE e.id = due.id
     RETURNING e.id`,
    [discordId, MONTHLY_DAYS, Number.isFinite(paid) ? paid : 0, paymentId]
  );
  for (const row of fallback.rows) {
    await client.query(
      `INSERT INTO public.custom_kit_payments (payment_id, line_index, entitlement_id)
       VALUES ($1, 0, $2) ON CONFLICT DO NOTHING`,
      [paymentId, row.id]
    );
  }
  return fallback.rowCount ?? 0;
}

/** Stops kits paid for by a refunded payment from being claimed. */
export async function revokeKitOrders(client: DbClient, paymentId: string) {
  await client.query(
    `UPDATE public.custom_kit_entitlements
     SET status = 'revoked', status_reason = 'refunded', updated_at = NOW()
     WHERE id IN (SELECT entitlement_id FROM public.custom_kit_payments WHERE payment_id = $1)`,
    [paymentId]
  );
}

/* ---------- Claims ---------- */

export type KitItemLine = { code: string; name: string; quantity: number };

export function buildCommands(player: string, items: KitItemLine[]): string[] {
  const template = process.env.GAME_GIVE_COMMAND?.trim() || DEFAULT_GIVE_COMMAND;
  return items.map((line) =>
    template
      .replaceAll("{player}", player)
      .replaceAll("{item}", line.code)
      .replaceAll("{amount}", String(line.quantity))
  );
}

export type Lookup = { discordId?: string | null; player?: string | null; kitId?: number | null };

const OWNER_SQL = `(($1::text IS NOT NULL AND e.discord_id = $1)
                 OR ($2::text IS NOT NULL AND LOWER(e.player_name) = LOWER($2)))
               AND ($3::bigint IS NULL OR e.id = $3)`;

const KIT_COLUMNS = `e.id, e.kit_name, e.plan, e.cooldown_hours, e.items, e.status,
  e.status_reason, e.expires_at, e.player_name, e.discord_id, e.mode,
  (SELECT MAX(c.created_at) FROM public.custom_kit_claims c
    WHERE c.entitlement_id = e.id AND c.status <> 'failed') AS last_claim_at`;

function nextClaimAt(row: Record<string, unknown>): Date | null {
  const last = row.last_claim_at ? new Date(String(row.last_claim_at)) : null;
  if (!last) return null;
  const next = new Date(last.getTime() + Number(row.cooldown_hours) * 3_600_000);
  return next.getTime() > Date.now() ? next : null;
}

function isExpired(row: Record<string, unknown>) {
  return row.expires_at != null && new Date(String(row.expires_at)).getTime() <= Date.now();
}

function describe(row: Record<string, unknown>) {
  const next = nextClaimAt(row);
  const claimable = row.status === "active" && !isExpired(row) && !next;
  return {
    kit_id: Number(row.id),
    kit_name: row.kit_name,
    plan: row.plan,
    cooldown_hours: Number(row.cooldown_hours),
    status: isExpired(row) ? "expired" : row.status === "active" && next ? "cooldown" : row.status,
    status_reason: row.status_reason ?? null,
    expires_at: row.expires_at ?? null,
    player_name: row.player_name ?? null,
    discord_id: row.discord_id ?? null,
    test_purchase: row.mode !== "live",
    claimable,
    next_claim_at: next?.toISOString() ?? null,
    items: row.items as KitItemLine[],
  };
}

/** Every custom kit a player owns, including expired and refunded ones. */
export async function listKits(client: DbClient, lookup: Lookup) {
  const result = await client.query(
    `SELECT ${KIT_COLUMNS} FROM public.custom_kit_entitlements e
     WHERE ${OWNER_SQL} ORDER BY e.created_at`,
    [lookup.discordId || null, lookup.player || null, lookup.kitId ?? null]
  );
  return result.rows.map(describe);
}

/**
 * Claims every ready kit the player owns (or just `kitId`) and returns the
 * commands to run. Kits still on cooldown come back in `not_ready`.
 */
export async function claimKits(client: DbClient, lookup: Lookup & { deliverTo?: string | null }) {
  await client.query("BEGIN");
  try {
    // Lock the player's kits so two claim commands can't both pass the cooldown check.
    await client.query(
      `SELECT e.id FROM public.custom_kit_entitlements e WHERE ${OWNER_SQL} FOR UPDATE`,
      [lookup.discordId || null, lookup.player || null, lookup.kitId ?? null]
    );
    const kits = (
      await client.query(
        `SELECT ${KIT_COLUMNS} FROM public.custom_kit_entitlements e
         WHERE ${OWNER_SQL} ORDER BY e.created_at`,
        [lookup.discordId || null, lookup.player || null, lookup.kitId ?? null]
      )
    ).rows.map((row) => ({ row, kit: describe(row) }));

    const claims = [];
    const notReady = [];
    for (const { row, kit } of kits) {
      if (!kit.claimable) {
        notReady.push(kit);
        continue;
      }
      const player = cleanName(lookup.deliverTo || row.player_name).slice(0, 64);
      if (!player) {
        notReady.push({ ...kit, status: "needs_player_name" });
        continue;
      }
      const commands = buildCommands(player, kit.items);
      const inserted = await client.query(
        `INSERT INTO public.custom_kit_claims (entitlement_id, player_name, commands)
         VALUES ($1, $2, $3::jsonb) RETURNING id, created_at`,
        [kit.kit_id, player, JSON.stringify(commands)]
      );
      claims.push({
        claim_id: Number(inserted.rows[0].id),
        kit_id: kit.kit_id,
        kit_name: kit.kit_name,
        player_name: player,
        commands,
        items: kit.items,
        next_claim_at: new Date(
          new Date(String(inserted.rows[0].created_at)).getTime() + kit.cooldown_hours * 3_600_000
        ).toISOString(),
      });
    }
    await client.query("COMMIT");
    return { claims, not_ready: notReady, owned: kits.length };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}

/** The bot reports back whether the commands worked. A failed claim doesn't use up the cooldown. */
export async function finishClaim(client: DbClient, claimId: number, delivered: boolean, error?: string | null) {
  const result = await client.query(
    `UPDATE public.custom_kit_claims
     SET status = $2, error_message = $3, completed_at = NOW()
     WHERE id = $1 AND status = 'issued'
     RETURNING id, status`,
    [claimId, delivered ? "delivered" : "failed", delivered ? null : String(error || "").slice(0, 500) || null]
  );
  return result.rowCount ? result.rows[0] : null;
}
