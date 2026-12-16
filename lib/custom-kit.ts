// RustySpoons custom kit builder: item catalogue, pricing and validation.
// Prices are stored in pence. `tenths` is the price, in tenths of a penny, of one `pack`.

export type Section = "wear" | "main" | "belt";
export type SlotItem = { code: string; quantity: number };
export type Layout = Record<Section, (SlotItem | null)[]>;
export type Plan = "monthly" | "lifetime";
export type KitDraft = { name: string; plan: Plan; cooldownHours: number; layout: Layout };

export type KitItem = {
  code: string;
  name: string;
  category: Category;
  pack: number;
  tenths: number;
  wear: string | null;
  slots: Section[];
};

export const CATEGORIES = [
  "Wear",
  "Weapons",
  "Ammo & Meds",
  "Explosives",
  "Resources",
  "Deployables",
  "Attachments",
  "Components",
  "Food & Teas",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const SLOT_COUNTS: Record<Section, number> = { wear: 7, main: 24, belt: 6 };
export const SECTION_LABELS: Record<Section, string> = { wear: "Wear", main: "Inventory", belt: "Belt" };

export const MIN_MONTHLY_PENCE = 1000;
export const LIFETIME_MULTIPLIER = 3.5;
export const MAX_QUANTITY = 1_000_000;

export const COOLDOWNS = [
  { hours: 24, multiplier: 1, label: "24 hours" },
  { hours: 12, multiplier: 1.25, label: "12 hours" },
  { hours: 6, multiplier: 1.75, label: "6 hours" },
  { hours: 1, multiplier: 2.5, label: "1 hour" },
] as const;

// [code, name, category, pack size, price per pack in tenths of a penny, wear slot]
const RAW: [string, string, Category, number, number, string?][] = [
  ["metal.facemask", "Metal Facemask", "Wear", 1, 50, "head"],
  ["metal.plate.torso", "Metal Chest Plate", "Wear", 1, 50, "chest"],
  ["roadsign.kilt", "Road Sign Kilt", "Wear", 1, 30, "skirt"],
  ["hoodie", "Hoodie", "Wear", 1, 20, "shirt"],
  ["pants", "Pants", "Wear", 1, 20, "legs"],
  ["tactical.gloves", "Tactical Gloves", "Wear", 1, 20, "hands"],
  ["shoes.boots", "Boots", "Wear", 1, 20, "feet"],
  ["coffeecan.helmet", "Coffee Can Helmet", "Wear", 1, 30, "head"],
  ["roadsign.jacket", "Road Sign Jacket", "Wear", 1, 30, "chest"],
  ["hazmatsuit", "Hazmat Suit", "Wear", 1, 60, "suit"],
  ["largebackpack", "Large Backpack", "Wear", 1, 40, "backpack"],
  ["rifle.ak", "Assault Rifle", "Weapons", 1, 80],
  ["rifle.lr300", "LR-300 Assault Rifle", "Weapons", 1, 90],
  ["lmg.m249", "M249", "Weapons", 1, 250],
  ["hmlmg", "HMLMG", "Weapons", 1, 150],
  ["rifle.l96", "L96 Rifle", "Weapons", 1, 120],
  ["rifle.bolt", "Bolt Action Rifle", "Weapons", 1, 80],
  ["smg.mp5", "MP5A4", "Weapons", 1, 60],
  ["smg.thompson", "Thompson", "Weapons", 1, 45],
  ["rifle.semiauto", "Semi-Automatic Rifle", "Weapons", 1, 45],
  ["shotgun.m4", "M4 Shotgun", "Weapons", 1, 230],
  ["shotgun.pump", "Pump Shotgun", "Weapons", 1, 45],
  ["pistol.python", "Python Revolver", "Weapons", 1, 40],
  ["rocket.launcher", "Rocket Launcher", "Weapons", 1, 60],
  ["ammo.rifle", "5.56 Rifle Ammo", "Ammo & Meds", 1000, 300],
  ["ammo.pistol", "Pistol Bullet", "Ammo & Meds", 1000, 200],
  ["ammo.shotgun", "12 Gauge Buckshot", "Ammo & Meds", 100, 100],
  ["syringe.medical", "Medical Syringe", "Ammo & Meds", 10, 80],
  ["largemedkit", "Large Medkit", "Ammo & Meds", 10, 120],
  ["bandage", "Bandage", "Ammo & Meds", 10, 30],
  ["explosive.timed", "Timed Explosive Charge", "Explosives", 10, 650],
  ["ammo.rocket.basic", "Rocket", "Explosives", 10, 420],
  ["ammo.rocket.hv", "High Velocity Rocket", "Explosives", 10, 210],
  ["ammo.rocket.mlrs", "MLRS Rocket", "Explosives", 10, 420],
  ["aiming.module.mlrs", "MLRS Aiming Module", "Explosives", 1, 250],
  ["ammo.rifle.explosive", "Explosive 5.56 Rifle Ammo", "Explosives", 1000, 650],
  ["explosive.satchel", "Satchel Charge", "Explosives", 10, 130],
  ["grenade.f1", "F1 Grenade", "Explosives", 10, 50],
  ["sulfur", "Sulfur", "Resources", 10000, 165],
  ["gunpowder", "Gun Powder", "Resources", 10000, 330],
  ["sulfur.ore", "Sulfur Ore", "Resources", 10000, 110],
  ["metal.refined", "High Quality Metal", "Resources", 1000, 130],
  ["scrap", "Scrap", "Resources", 1000, 165],
  ["metal.fragments", "Metal Fragments", "Resources", 10000, 28],
  ["stones", "Stones", "Resources", 10000, 20],
  ["wood", "Wood", "Resources", 10000, 17],
  ["charcoal", "Charcoal", "Resources", 10000, 11],
  ["lowgradefuel", "Low Grade Fuel", "Resources", 1000, 33],
  ["cloth", "Cloth", "Resources", 1000, 22],
  ["autoturret", "Auto Turret", "Deployables", 1, 100],
  ["samsite", "SAM Site", "Deployables", 1, 150],
  ["flameturret", "Flame Turret", "Deployables", 1, 50],
  ["guntrap", "Shotgun Trap", "Deployables", 1, 40],
  ["electric.generator.small", "Test Generator", "Deployables", 1, 3000],
  ["electric.battery.rechargable.large", "Large Rechargeable Battery", "Deployables", 1, 50],
  ["door.hinged.toptier", "Armored Door", "Deployables", 1, 40],
  ["door.double.hinged.toptier", "Armored Double Door", "Deployables", 1, 40],
  ["wall.frame.garagedoor", "Garage Door", "Deployables", 1, 30],
  ["wall.external.high.stone", "High External Stone Wall", "Deployables", 10, 80],
  ["gates.external.high.stone", "High External Stone Gate", "Deployables", 1, 30],
  ["barricade.wood.cover", "Wooden Barricade Cover", "Deployables", 10, 20],
  ["workbench3", "Workbench Level 3", "Deployables", 1, 100],
  ["cupboard.tool", "Tool Cupboard", "Deployables", 1, 20],
  ["furnace.large", "Large Furnace", "Deployables", 1, 30],
  ["electric.furnace", "Electric Furnace", "Deployables", 1, 30],
  ["small.oil.refinery", "Small Oil Refinery", "Deployables", 1, 30],
  ["box.wooden.large", "Large Wood Box", "Deployables", 1, 10],
  ["locker", "Locker", "Deployables", 1, 20],
  ["mixingtable", "Mixing Table", "Deployables", 1, 20],
  ["box.repair.bench", "Repair Bench", "Deployables", 1, 20],
  ["bed", "Bed", "Deployables", 1, 15],
  ["sleepingbag", "Sleeping Bag", "Deployables", 1, 10],
  ["lock.code", "Code Lock", "Deployables", 1, 10],
  ["weapon.mod.holosight", "Holosight", "Attachments", 1, 20],
  ["weapon.mod.small.scope", "4x Zoom Scope", "Attachments", 1, 25],
  ["weapon.mod.silencer", "Silencer", "Attachments", 1, 20],
  ["weapon.mod.lasersight", "Weapon Lasersight", "Attachments", 1, 15],
  ["techparts", "Tech Trash", "Components", 100, 930],
  ["riflebody", "Rifle Body", "Components", 100, 770],
  ["gears", "Gears", "Components", 100, 700],
  ["metalspring", "Metal Spring", "Components", 100, 550],
  ["smgbody", "SMG Body", "Components", 100, 550],
  ["metalpipe", "Metal Pipe", "Components", 100, 460],
  ["semibody", "Semi Automatic Body", "Components", 100, 390],
  ["sewingkit", "Sewing Kit", "Components", 100, 310],
  ["sheetmetal", "Sheet Metal", "Components", 100, 310],
  ["metalblade", "Metal Blade", "Components", 100, 310],
  ["maxhealthtea.pure", "Pure Max Health Tea", "Food & Teas", 1, 30],
  ["oretea.pure", "Pure Ore Tea", "Food & Teas", 1, 25],
  ["scraptea.pure", "Pure Scrap Tea", "Food & Teas", 1, 25],
  ["woodtea.pure", "Pure Wood Tea", "Food & Teas", 1, 20],
  ["pumpkin", "Pumpkin", "Food & Teas", 10, 10],
  ["meat.pork.cooked", "Cooked Pork", "Food & Teas", 10, 10],
];

export const ITEMS: KitItem[] = RAW.map(([code, name, category, pack, tenths, wear]) => ({
  code,
  name,
  category,
  pack,
  tenths,
  wear: wear ?? null,
  slots: wear ? ["wear", "main"] : category === "Resources" || category === "Components" ? ["main"] : ["main", "belt"],
}));

export const ITEM_MAP = new Map(ITEMS.map((item) => [item.code, item]));

// Item icons are hosted with the site in public/items/<code>.png
export const itemImage = (code: string) => `/items/${code}.png`;

/** Pence for one pack of this item. */
export const packPence = (item: KitItem) => item.tenths / 10;
/** Pence for a given quantity (minimum 1p). */
export const linePence = (item: KitItem, quantity: number) =>
  Math.max(1, Math.round((quantity * item.tenths) / (item.pack * 10)));
/** Lifetime price, rounded up to end in 99p. */
export const lifetimePence = (monthly: number) => Math.ceil((monthly * LIFETIME_MULTIPLIER + 1) / 100) * 100 - 1;

export const cleanName = (value: unknown) =>
  String(value ?? "")
    .replace(/[\x00-\x1f<>"\;`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export const emptyLayout = (): Layout => ({
  wear: Array(SLOT_COUNTS.wear).fill(null),
  main: Array(SLOT_COUNTS.main).fill(null),
  belt: Array(SLOT_COUNTS.belt).fill(null),
});

export const emptyDraft = (): KitDraft => ({ name: "", plan: "monthly", cooldownHours: 24, layout: emptyLayout() });

export type KitLine = { code: string; name: string; quantity: number; pence: number };
export type KitQuote = {
  name: string;
  lines: KitLine[];
  subtotal: number;
  cooldown: (typeof COOLDOWNS)[number];
  monthly: number;
  lifetime: number;
  price: number;
  ok: boolean;
  short: number;
};

export class KitError extends Error {}

export function quoteKit(draft: KitDraft): KitQuote {
  const name = cleanName(draft.name) || "My custom kit";
  if (name.length > 40) throw new KitError("Use a kit name of 40 characters or fewer.");
  const cooldown = COOLDOWNS.find((c) => c.hours === Number(draft.cooldownHours));
  if (!cooldown) throw new KitError("Pick a cooldown: 24, 12, 6 or 1 hour.");

  const totals = new Map<string, number>();
  const worn = new Set<string>();
  for (const section of Object.keys(SLOT_COUNTS) as Section[]) {
    const slots = draft.layout[section];
    if (!Array.isArray(slots) || slots.length !== SLOT_COUNTS[section]) throw new KitError("That kit is not valid.");
    for (const slot of slots) {
      if (!slot) continue;
      const item = ITEM_MAP.get(slot.code);
      if (!item) throw new KitError("Something in your kit is no longer available. Remove it and try again.");
      if (!item.slots.includes(section)) throw new KitError(`${item.name} can't go in the ${SECTION_LABELS[section].toLowerCase()}.`);
      const qty = Number(slot.quantity);
      if (!Number.isSafeInteger(qty) || qty < 1 || qty > MAX_QUANTITY)
        throw new KitError(`Pick an amount of ${item.name} from 1 to ${MAX_QUANTITY.toLocaleString("en-GB")}.`);
      if (section === "wear" && item.wear) {
        if (worn.has(item.wear)) throw new KitError("Only one clothing item per body part can be worn.");
        worn.add(item.wear);
      }
      totals.set(item.code, (totals.get(item.code) || 0) + qty);
    }
  }
  if (worn.has("suit") && [...worn].some((w) => w !== "suit" && w !== "backpack"))
    throw new KitError("A hazmat suit can't be worn with other clothing.");
  if (!totals.size) throw new KitError("Add something to your kit first.");

  const lines = [...totals]
    .map(([code, quantity]) => {
      const item = ITEM_MAP.get(code)!;
      return { code, name: item.name, quantity, pence: linePence(item, quantity) };
    })
    .sort((a, b) => b.pence - a.pence);
  const subtotal = lines.reduce((sum, line) => sum + line.pence, 0);
  const monthly = Math.ceil(subtotal * cooldown.multiplier);
  const lifetime = lifetimePence(monthly);
  return {
    name,
    lines,
    subtotal,
    cooldown,
    monthly,
    lifetime,
    price: draft.plan === "lifetime" ? lifetime : monthly,
    ok: monthly >= MIN_MONTHLY_PENCE,
    short: Math.max(0, MIN_MONTHLY_PENCE - monthly),
  };
}

/** Why an item can't go in a slot, or null if it can. */
export function placementError(layout: Layout, item: KitItem, section: Section, index: number): string | null {
  if (!item.slots.includes(section)) return `${item.name} can't go in the ${SECTION_LABELS[section].toLowerCase()}.`;
  if (section === "wear") {
    const worn = new Set(
      layout.wear
        .map((slot, i) => (slot && i !== index ? ITEM_MAP.get(slot.code)?.wear : null))
        .filter(Boolean) as string[],
    );
    if (item.wear && worn.has(item.wear)) return "Something is already worn there.";
    if (item.wear === "suit" && [...worn].some((w) => w !== "backpack")) return "A hazmat suit can't be worn with other clothing.";
    if (item.wear !== "backpack" && worn.has("suit")) return "Take the hazmat suit off first: it can't be worn with other clothing.";
  }
  return null;
}

/** Preferred sections when adding an item from the catalogue. */
export const preferredSections = (item: KitItem): Section[] =>
  item.wear
    ? ["wear", "main"]
    : item.category === "Weapons" || item.category === "Ammo & Meds"
      ? ["belt", "main"]
      : item.slots.includes("belt")
        ? ["main", "belt"]
        : ["main"];

export function findFreeSlot(layout: Layout, item: KitItem, sections: Section[]): [Section, number] | null {
  for (const section of sections) {
    for (let i = 0; i < layout[section].length; i++) {
      if (!layout[section][i] && !placementError(layout, item, section, i)) return [section, i];
    }
  }
  return null;
}

export const quickAmounts = (item: KitItem) =>
  item.pack >= 1000
    ? [item.pack, item.pack * 5, item.pack * 10, item.pack * 50]
    : item.pack > 1
      ? [item.pack, item.pack * 5, item.pack * 10, item.pack * 25]
      : [1, 5, 10, 25];

/* ---------- Ready-made kits ---------- */

export const FULL_METAL = ["metal.facemask", "metal.plate.torso", "hoodie", "roadsign.kilt", "pants", "tactical.gloves", "shoes.boots"];
const fullMetal: [string, number][] = FULL_METAL.map((code) => [code, 1]);

type Template = {
  id: string;
  name: string;
  blurb: string;
  cooldownHours: number;
  wear: [string, number][];
  belt: [string, number][];
  main: [string, number][];
};

export const TEMPLATES: Template[] = [
  {
    id: "pvp",
    name: "PvP kit",
    blurb: "Full metal, guns and meds. Every hour.",
    cooldownHours: 1,
    wear: fullMetal,
    belt: [["rifle.ak", 1], ["smg.mp5", 1], ["syringe.medical", 20], ["largemedkit", 10], ["bandage", 10], ["barricade.wood.cover", 10]],
    main: [["ammo.rifle", 3000], ["ammo.pistol", 1000], ["lmg.m249", 1], ["hmlmg", 1], ["rocket.launcher", 1], ["ammo.rocket.hv", 10], ["rifle.l96", 1], ["shotgun.m4", 1], ["ammo.shotgun", 100], ["weapon.mod.holosight", 3], ["weapon.mod.lasersight", 3], ["weapon.mod.silencer", 2], ["weapon.mod.small.scope", 1], ["metal.facemask", 2], ["metal.plate.torso", 2], ["roadsign.kilt", 2], ["hoodie", 2], ["pants", 2], ["syringe.medical", 40], ["largemedkit", 10], ["maxhealthtea.pure", 5], ["grenade.f1", 10], ["rifle.ak", 2]],
  },
  {
    id: "raid",
    name: "Raid kit",
    blurb: "C4, rockets and explo ammo. Once a day.",
    cooldownHours: 24,
    wear: fullMetal,
    belt: [["rifle.ak", 1], ["rocket.launcher", 1], ["syringe.medical", 20], ["largemedkit", 5], ["barricade.wood.cover", 10]],
    main: [["explosive.timed", 80], ["ammo.rocket.basic", 60], ["ammo.rifle.explosive", 2000], ["explosive.satchel", 20], ["ammo.rifle", 1000], ["rocket.launcher", 1], ["weapon.mod.holosight", 1], ["sleepingbag", 5], ["door.hinged.toptier", 2], ["lock.code", 2]],
  },
  {
    id: "base",
    name: "Base kit",
    blurb: "A full base on wipe day, turrets included.",
    cooldownHours: 24,
    wear: [["hazmatsuit", 1]],
    belt: [["cupboard.tool", 1], ["lock.code", 10], ["sleepingbag", 5], ["door.hinged.toptier", 8], ["door.double.hinged.toptier", 4], ["wall.frame.garagedoor", 8]],
    main: [["stones", 500000], ["metal.fragments", 500000], ["metal.refined", 20000], ["wood", 200000], ["workbench3", 1], ["furnace.large", 2], ["electric.furnace", 4], ["box.wooden.large", 20], ["locker", 2], ["autoturret", 20], ["samsite", 4], ["wall.external.high.stone", 50], ["gates.external.high.stone", 2], ["box.repair.bench", 1], ["small.oil.refinery", 1], ["electric.battery.rechargable.large", 2], ["bed", 2], ["lowgradefuel", 2000]],
  },
  {
    id: "boom",
    name: "Boom crafter",
    blurb: "Sulfur, gunpowder and metal to craft your own.",
    cooldownHours: 24,
    wear: [["hazmatsuit", 1]],
    belt: [["rifle.semiauto", 1], ["syringe.medical", 10], ["mixingtable", 1], ["workbench3", 1]],
    main: [["gunpowder", 200000], ["sulfur", 200000], ["charcoal", 200000], ["metal.fragments", 200000], ["lowgradefuel", 5000], ["metalpipe", 100], ["techparts", 100], ["cloth", 2000], ["ammo.rifle", 1000], ["oretea.pure", 5]],
  },
];

export function templateDraft(t: Template, plan: Plan = "monthly"): KitDraft {
  const layout = emptyLayout();
  for (const section of Object.keys(SLOT_COUNTS) as Section[]) {
    t[section].slice(0, SLOT_COUNTS[section]).forEach(([code, quantity], i) => {
      if (ITEM_MAP.has(code)) layout[section][i] = { code, quantity };
    });
  }
  return { name: t.name, plan, cooldownHours: t.cooldownHours, layout };
}

/* ---------- Draft sanitising & share links ---------- */

export function sanitiseDraft(raw: unknown): KitDraft {
  const base = emptyDraft();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<KitDraft>;
  const layout = emptyLayout();
  for (const section of Object.keys(SLOT_COUNTS) as Section[]) {
    const slots = r.layout?.[section];
    if (!Array.isArray(slots)) continue;
    slots.slice(0, SLOT_COUNTS[section]).forEach((slot, i) => {
      const item = slot && ITEM_MAP.get(slot.code);
      const qty = Number(slot?.quantity);
      if (item && item.slots.includes(section) && Number.isSafeInteger(qty) && qty > 0 && qty <= MAX_QUANTITY)
        layout[section][i] = { code: item.code, quantity: qty };
    });
  }
  return {
    name: cleanName(r.name).slice(0, 40),
    plan: r.plan === "lifetime" ? "lifetime" : "monthly",
    cooldownHours: COOLDOWNS.some((c) => c.hours === Number(r.cooldownHours)) ? Number(r.cooldownHours) : 24,
    layout,
  };
}

const b64 = {
  to: (s: string) =>
    btoa(String.fromCharCode(...new TextEncoder().encode(s)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, ""),
  from: (s: string) =>
    new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))),
};

export function encodeKit(d: KitDraft): string {
  const part = (section: Section) =>
    d.layout[section]
      .map((s) => (s ? (s.quantity > 1 ? `${s.code}*${s.quantity}` : s.code) : ""))
      .join(",")
      .replace(/,+$/, "");
  return b64.to(
    `v1.${d.cooldownHours}.${d.plan === "lifetime" ? "l" : "m"}.${(["wear", "main", "belt"] as Section[]).map(part).join(";")}~${cleanName(d.name).slice(0, 40)}`,
  );
}

export function decodeKit(value: string | null): KitDraft | null {
  if (!value) return null;
  try {
    const text = b64.from(value.slice(0, 6000));
    const tilde = text.indexOf("~");
    const [version, hours, plan, ...rest] = (tilde < 0 ? text : text.slice(0, tilde)).split(".");
    if (version !== "v1") return null;
    const parts = rest.join(".").split(";");
    const layout = emptyLayout();
    (["wear", "main", "belt"] as Section[]).forEach((section, si) => {
      const cells = (parts[si] || "").split(",");
      for (let i = 0; i < SLOT_COUNTS[section]; i++) {
        const [code, q] = (cells[i] || "").split("*");
        const qty = q === undefined ? 1 : Number(q);
        if (ITEM_MAP.has(code) && Number.isSafeInteger(qty) && qty > 0) layout[section][i] = { code, quantity: qty };
      }
    });
    const draft = sanitiseDraft({
      name: tilde < 0 ? "" : text.slice(tilde + 1),
      plan: plan === "l" ? "lifetime" : "monthly",
      cooldownHours: Number(hours),
      layout,
    });
    return Object.values(draft.layout).some((s) => s.some(Boolean)) ? draft : null;
  } catch {
    return null;
  }
}
