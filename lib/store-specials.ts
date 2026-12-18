// Tip4Serv "Item Store" products that are sold as normal Tip4Serv products
// (not through the /item-store basket). Tip4Serv has no delivery action for
// them, so a paid one is saved as a ready Item Store order and the player
// gets it in game with /claim on Discord.

import type { DbClient, KitItemLine } from "@/lib/kit-delivery";
import { playerNameFrom } from "@/lib/kit-delivery";

// price is the Tip4Serv price in GBP, used only for display on the account page.
type Special = { productId: number; price: number; slug: string; items: KitItemLine[] };

export const STORE_SPECIALS: Special[] = [
  { productId: 70, price: 2.5, slug: "1x-supply-signal", items: [{ code: "supply.signal", name: "Supply Signal", quantity: 1 }] },
  { productId: 71, price: 3.5, slug: "1x-test-generator", items: [{ code: "electric.generator.small", name: "Test Generator", quantity: 1 }] },
  { productId: 73, price: 5, slug: "50x-rockets", items: [{ code: "ammo.rocket.basic", name: "Rocket", quantity: 50 }] },
  { productId: 74, price: 3.5, slug: "25x-timed-explosive-charge", items: [{ code: "explosive.timed", name: "Timed Explosive Charge", quantity: 25 }] },
  { productId: 75, price: 2, slug: "500k-wood", items: [{ code: "wood", name: "Wood", quantity: 500_000 }] },
  { productId: 77, price: 2.5, slug: "500k-stones", items: [{ code: "stones", name: "Stones", quantity: 500_000 }] },
  { productId: 78, price: 2.5, slug: "500k-metal-fragments", items: [{ code: "metal.fragments", name: "Metal Fragments", quantity: 500_000 }] },
  { productId: 76, price: 2.5, slug: "75k-high-quality-metal", items: [{ code: "metal.refined", name: "High Quality Metal", quantity: 75_000 }] },
];

const byId = new Map(STORE_SPECIALS.map((s) => [s.productId, s]));
const bySlug = new Map(STORE_SPECIALS.map((s) => [s.slug, s]));

function slugify(value: unknown) {
  return typeof value === "string"
    ? value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    : "";
}

/** The store specials in a payment's basket, with how many of each were bought. */
export function specialsIn(data: Record<string, unknown>) {
  const list = Array.isArray(data.basket) ? data.basket : Array.isArray(data.products) ? data.products : [];
  const found = new Map<number, number>();
  for (const raw of list.slice(0, 50)) {
    if (!raw || typeof raw !== "object") continue;
    const entry = raw as Record<string, unknown>;
    const nested = entry.product && typeof entry.product === "object" ? (entry.product as Record<string, unknown>) : {};
    const id = Number(entry.product_id ?? nested.id ?? entry.id);
    const special =
      byId.get(id) ??
      bySlug.get(slugify(entry.slug ?? nested.slug)) ??
      bySlug.get(slugify(entry.name ?? entry.product_name ?? nested.name));
    if (!special) continue;
    const qty = Number(entry.quantity ?? 1);
    const quantity = Number.isSafeInteger(qty) && qty > 0 ? Math.min(qty, 20) : 1;
    found.set(special.productId, (found.get(special.productId) ?? 0) + quantity);
  }
  return [...found].map(([productId, quantity]) => ({ special: byId.get(productId)!, quantity }));
}

/**
 * Saves each store special in a successful payment as a paid Item Store
 * order. Safe to call twice for the same payment.
 */
export async function recordStoreSpecials(
  client: DbClient,
  opts: { paymentId: string; data: Record<string, unknown>; mode: string; paidAt: Date; alreadyRefunded: boolean }
) {
  const user = (opts.data.user ?? {}) as Record<string, unknown>;
  const discordId = typeof user.discord_id === "string" ? user.discord_id.trim() : "";
  if (!discordId) return 0;
  const discordName = typeof user.discord_username === "string" ? user.discord_username.slice(0, 100) : null;
  // An empty name means /claim asks the player for their gamertag.
  const player = playerNameFrom(opts.data) ?? "";

  let saved = 0;
  for (const { special, quantity } of specialsIn(opts.data)) {
    const items = special.items.map((i) => ({ ...i, quantity: i.quantity * quantity }));
    const result = await client.query(
      `INSERT INTO public.item_store_orders
         (order_code, discord_id, discord_name, player_name, items, subtotal, discount, total,
          status, status_reason, payment_id, mode, paid_at)
       VALUES ($1, $2, $3, $4, $5::jsonb, $11, 0, $11, $6, $7, $8, $9, $10)
       ON CONFLICT (order_code) DO NOTHING`,
      [
        `T4S-${opts.paymentId}-${special.productId}`.slice(0, 200),
        discordId,
        discordName,
        player,
        JSON.stringify(items),
        opts.alreadyRefunded ? "revoked" : "paid",
        opts.alreadyRefunded ? "refunded" : null,
        opts.paymentId,
        opts.mode,
        opts.paidAt,
        (special.price * quantity).toFixed(2),
      ]
    );
    saved += result.rowCount ?? 0;
  }
  return saved;
}

/** The game items a store special product gives, or null if it isn't one. */
export function specialItems(productId: number | null | undefined): KitItemLine[] | null {
  const special = productId == null ? undefined : byId.get(productId);
  return special ? special.items.map((i) => ({ ...i })) : null;
}
