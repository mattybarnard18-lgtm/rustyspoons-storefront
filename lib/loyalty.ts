// Loyalty tiers, unlocked by total spend on the store (live, paid, not refunded).
// Edit the thresholds and perks here; the account page and the Discord tier-up
// posts both read from this list.
import { createHash } from "node:crypto";
import type { DbClient } from "@/lib/kit-delivery";

export type LoyaltyTier = { tier: number; spend: number; perks: string[] };

export const LOYALTY_TIERS: LoyaltyTier[] = [
  { tier: 1, spend: 25, perks: ["Tier 1 supporter badge", "Priority ticket replies"] },
  { tier: 2, spend: 50, perks: ["Tier 2 supporter badge", "Free Tier 1 prize spin each wipe"] },
  { tier: 3, spend: 100, perks: ["Tier 3 supporter badge", "5% off store orders"] },
  { tier: 4, spend: 175, perks: ["Free Tier 2 prize spin each wipe"] },
  { tier: 5, spend: 250, perks: ["10% off store orders", "Exclusive Discord role"] },
  { tier: 6, spend: 400, perks: ["Free Tier 3 prize spin each wipe"] },
  { tier: 7, spend: 600, perks: ["15% off store orders"] },
  { tier: 8, spend: 850, perks: ["One free custom kit per month"] },
  { tier: 9, spend: 1200, perks: ["20% off store orders"] },
  { tier: 10, spend: 1600, perks: ["Legend status: all perks plus a staff-made kit"] },
];

export const GENERAL_CHANNEL_ID = process.env.DISCORD_GENERAL_CHANNEL_ID?.trim() || "1577421611869667418";

export function customerKeyFor(discordId: string) {
  return createHash("sha256").update(`discord:${discordId}`).digest("hex");
}

export function tierFor(spend: number) {
  let tier = 0;
  for (const t of LOYALTY_TIERS) if (spend + 1e-9 >= t.spend) tier = t.tier;
  return tier;
}

export function loyaltySummary(spend: number) {
  const tier = tierFor(spend);
  const current = LOYALTY_TIERS.find((t) => t.tier === tier) ?? null;
  const next = LOYALTY_TIERS.find((t) => t.tier === tier + 1) ?? null;
  const floor = current?.spend ?? 0;
  return {
    spend: Math.round(spend * 100) / 100,
    tier,
    perks: LOYALTY_TIERS.filter((t) => t.tier <= tier).flatMap((t) => t.perks),
    next: next
      ? {
          tier: next.tier,
          spend: next.spend,
          remaining: Math.round((next.spend - spend) * 100) / 100,
          progress: Math.max(0, Math.min(1, (spend - floor) / (next.spend - floor))),
        }
      : null,
  };
}

/** Total qualifying spend: live, paid (not refunded) one-off payments. */
export async function qualifyingSpend(client: DbClient, customerKey: string, excludePaymentId?: string) {
  const result = await client.query(
    `SELECT COALESCE(SUM(amount), 0) AS total FROM public.tip4serv_payments
     WHERE customer_key = $1 AND payment_status = 'paid' AND mode = 'live'
       AND ($2::text IS NULL OR payment_id <> $2)`,
    [customerKey, excludePaymentId ?? null]
  );
  return Number((result.rows[0] as { total: string }).total) || 0;
}

/**
 * Called inside the payment webhook's transaction. If this payment moved the
 * player into a higher tier than any announced before, records it and returns
 * the tier to announce. Concurrent or repeated webhooks can't announce twice.
 */
export async function claimTierUp(client: DbClient, discordId: string, paymentId: string) {
  const key = customerKeyFor(discordId);
  const before = tierFor(await qualifyingSpend(client, key, paymentId));
  const after = tierFor(await qualifyingSpend(client, key));
  if (after <= before) return null;
  const result = await client.query(
    `INSERT INTO public.loyalty_tier_progress
       (customer_key, discord_id, highest_tier, last_payment_id, announced_at)
     VALUES ($1, $2, $3, $4, NOW())
     ON CONFLICT (customer_key) DO UPDATE SET
       discord_id = EXCLUDED.discord_id,
       highest_tier = EXCLUDED.highest_tier,
       last_payment_id = EXCLUDED.last_payment_id,
       announced_at = NOW(),
       updated_at = NOW()
     WHERE public.loyalty_tier_progress.highest_tier < EXCLUDED.highest_tier
     RETURNING highest_tier`,
    [key, discordId, after, paymentId]
  );
  return (result.rowCount ?? 0) > 0 ? after : null;
}

/** Posts "🎉 @player YOU JUST HIT TIER N!" in the general channel. */
export async function announceTierUp(discordId: string, tier: number) {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token || !/^\d{5,25}$/.test(discordId)) return false;
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://rustyspoons-store.uk";
  const response = await fetch(`https://discord.com/api/v10/channels/${GENERAL_CHANNEL_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      content: `🎉 <@${discordId}> **YOU JUST HIT TIER ${tier}!**\n\n[**VIEW YOUR FREE PERKS & NEXT TIER**](${site}/account#perks)`,
      allowed_mentions: { users: [discordId] },
      flags: 4, // no link preview
    }),
  });
  if (!response.ok) {
    console.error(`Discord tier-up post failed with HTTP ${response.status}`, await response.text().catch(() => ""));
  }
  return response.ok;
}
