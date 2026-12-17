// RustySpoons Item Store: one-off purchases of any item from the custom kit
// builder. Paid orders are delivered once, in game, with /claim on Discord.
// Prices are in pence and come from the builder's price list.

import { ITEMS, ITEM_MAP, MAX_QUANTITY, type KitItem } from "@/lib/custom-kit";

/** Tip4Serv donation product that item store orders are paid through. */
export { ITEM_STORE_PRODUCT_SLUG } from "@/lib/checkout-products";

/**
 * One-off items cost this many times the builder's price for one claim.
 * Kits are priced per claim over a month, so a single delivery costs more.
 */
export const ITEM_STORE_MULTIPLIER = 2.5;
/** Smallest order total, after discounts. */
export const MIN_ORDER_PENCE = 200;
export const MAX_LINES = 40;

/** Bulk discounts on the order subtotal, biggest first. */
export const VOLUME_DISCOUNTS = [
  { fromPence: 4000, percent: 20 },
  { fromPence: 2000, percent: 15 },
  { fromPence: 1000, percent: 10 },
] as const;

/** Item codes shown first and marked as popular. */
export const POPULAR = new Set([
  "explosive.timed",
  "ammo.rocket.basic",
  "rifle.ak",
  "sulfur",
  "metal.refined",
  "stones",
  "autoturret",
  "ammo.rifle.explosive",
  "scrap",
  "metal.fragments",
  "lmg.m249",
  "electric.generator.small",
]);

export type StoreLine = { code: string; quantity: number };
export type QuotedLine = { code: string; name: string; quantity: number; pence: number };
export type OrderQuote = {
  lines: QuotedLine[];
  subtotal: number;
  discountPercent: number;
  discount: number;
  total: number;
  ok: boolean;
  short: number;
  nextDiscount: { percent: number; needPence: number } | null;
};

export class OrderError extends Error {}

/** Pence for one pack of an item in the store. */
export const storePackPence = (item: KitItem) => Math.max(1, Math.round((item.tenths * ITEM_STORE_MULTIPLIER) / 10));

/** Pence for a quantity of an item in the store (minimum 1p). */
export const storeLinePence = (item: KitItem, quantity: number) =>
  Math.max(1, Math.round((quantity * item.tenths * ITEM_STORE_MULTIPLIER) / (item.pack * 10)));

export function discountFor(subtotal: number) {
  return VOLUME_DISCOUNTS.find((d) => subtotal >= d.fromPence)?.percent ?? 0;
}

/** Validates and prices an order. Repeated items are merged. */
export function quoteOrder(raw: unknown): OrderQuote {
  if (!Array.isArray(raw)) throw new OrderError("That order is not valid.");
  const totals = new Map<string, number>();
  for (const line of raw.slice(0, 200)) {
    const item = ITEM_MAP.get(String((line as StoreLine)?.code));
    if (!item) throw new OrderError("Something in your basket is no longer sold. Remove it and try again.");
    const qty = Number((line as StoreLine).quantity);
    if (!Number.isSafeInteger(qty) || qty < 1)
      throw new OrderError(`Pick an amount of ${item.name} of at least 1.`);
    const next = (totals.get(item.code) || 0) + qty;
    if (next > MAX_QUANTITY)
      throw new OrderError(`You can buy up to ${MAX_QUANTITY.toLocaleString("en-GB")} ${item.name} per order.`);
    totals.set(item.code, next);
  }
  if (!totals.size) throw new OrderError("Your basket is empty.");
  if (totals.size > MAX_LINES) throw new OrderError(`An order can have up to ${MAX_LINES} different items.`);

  const lines = [...totals].map(([code, quantity]) => {
    const item = ITEM_MAP.get(code)!;
    return { code, name: item.name, quantity, pence: storeLinePence(item, quantity) };
  });
  const subtotal = lines.reduce((sum, l) => sum + l.pence, 0);
  const discountPercent = discountFor(subtotal);
  const discount = Math.floor((subtotal * discountPercent) / 100);
  const total = subtotal - discount;
  const next = [...VOLUME_DISCOUNTS].reverse().find((d) => d.fromPence > subtotal);
  return {
    lines,
    subtotal,
    discountPercent,
    discount,
    total,
    ok: total >= MIN_ORDER_PENCE,
    short: Math.max(0, MIN_ORDER_PENCE - total),
    nextDiscount: next ? { percent: next.percent, needPence: next.fromPence - subtotal } : null,
  };
}

/* ---------- Ready-made bundles ---------- */

export type Bundle = { id: string; name: string; blurb: string; lines: [string, number][] };

export const BUNDLES: Bundle[] = [
  {
    id: "raid-night",
    name: "Raid night",
    blurb: "C4, rockets and explo to open any base.",
    lines: [["explosive.timed", 20], ["ammo.rocket.basic", 20], ["rocket.launcher", 2], ["ammo.rifle.explosive", 1000], ["explosive.satchel", 10]],
  },
  {
    id: "roam-ready",
    name: "Roam ready",
    blurb: "Full metal, an AK and meds to get back out.",
    lines: [["metal.facemask", 1], ["metal.plate.torso", 1], ["roadsign.kilt", 1], ["hoodie", 1], ["pants", 1], ["tactical.gloves", 1], ["shoes.boots", 1], ["rifle.ak", 1], ["weapon.mod.holosight", 1], ["ammo.rifle", 1000], ["syringe.medical", 20], ["largemedkit", 10]],
  },
  {
    id: "wipe-day",
    name: "Wipe day base",
    blurb: "Stone, frags and HQM for a solid first base.",
    lines: [["stones", 200000], ["metal.fragments", 200000], ["metal.refined", 5000], ["wood", 100000], ["cupboard.tool", 1], ["door.hinged.toptier", 4], ["lock.code", 6], ["workbench3", 1]],
  },
  {
    id: "defence",
    name: "Lock it down",
    blurb: "Turrets, SAMs and a battery to keep it.",
    lines: [["autoturret", 6], ["samsite", 2], ["electric.battery.rechargable.large", 1], ["electric.generator.small", 1], ["rifle.ak", 3], ["ammo.rifle", 3000]],
  },
  {
    id: "boom-crafter",
    name: "Boom crafter",
    blurb: "Sulfur, powder and parts to craft your own boom.",
    lines: [["sulfur", 100000], ["gunpowder", 50000], ["charcoal", 100000], ["metal.fragments", 100000], ["lowgradefuel", 3000], ["techparts", 50], ["mixingtable", 1]],
  },
  {
    id: "farm-skip",
    name: "Farm skip",
    blurb: "Every resource you'd spend hours farming.",
    lines: [["wood", 300000], ["stones", 300000], ["metal.fragments", 150000], ["sulfur", 50000], ["scrap", 5000], ["cloth", 5000], ["lowgradefuel", 5000]],
  },
];

export const bundleLines = (b: Bundle): StoreLine[] =>
  b.lines.filter(([code]) => ITEM_MAP.has(code)).map(([code, quantity]) => ({ code, quantity }));

export const STORE_ITEMS = [...ITEMS].sort(
  (a, b) => Number(POPULAR.has(b.code)) - Number(POPULAR.has(a.code))
);
