
'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Search,
  Package,
  Plus,
  Minus,
  Trash2,
  RotateCcw,
  Shield,
  Clock,
  ShoppingBag,
  Save,
  CheckCircle2,
} from 'lucide-react';

type Slot = 'wear' | 'main' | 'belt';
type Category =
  | 'Wear'
  | 'Weapons'
  | 'Ammo & Meds'
  | 'Explosives'
  | 'Resources'
  | 'Deployables'
  | 'Attachments'
  | 'Components'
  | 'Food & Teas';

type Item = {
  code: string;
  name: string;
  category: Category;
  pack: number;
  tenths: number;
  wearPart?: string;
  slots: Slot[];
};

type KitEntry = {
  code: string;
  quantity: number;
};

type Layout = Record<Slot, (KitEntry | null)[]>;

const CATEGORIES: Category[] = [
  'Wear',
  'Weapons',
  'Ammo & Meds',
  'Explosives',
  'Resources',
  'Deployables',
  'Attachments',
  'Components',
  'Food & Teas',
];

// Starter catalogue based on the supplied reference.
// Item identifiers must be checked against RustySpoons' console server
// before any automatic in-game delivery is enabled.
const WEAR_ITEMS: Item[] = [
  { code: 'metal.facemask', name: 'Metal Facemask', category: 'Wear', pack: 1, tenths: 50, wearPart: 'head', slots: ['wear', 'main'] },
  { code: 'metal.plate.torso', name: 'Metal Chest Plate', category: 'Wear', pack: 1, tenths: 50, wearPart: 'chest', slots: ['wear', 'main'] },
  { code: 'roadsign.kilt', name: 'Road Sign Kilt', category: 'Wear', pack: 1, tenths: 30, wearPart: 'skirt', slots: ['wear', 'main'] },
  { code: 'hoodie', name: 'Hoodie', category: 'Wear', pack: 1, tenths: 20, wearPart: 'shirt', slots: ['wear', 'main'] },
  { code: 'pants', name: 'Pants', category: 'Wear', pack: 1, tenths: 20, wearPart: 'legs', slots: ['wear', 'main'] },
  { code: 'tactical.gloves', name: 'Tactical Gloves', category: 'Wear', pack: 1, tenths: 20, wearPart: 'hands', slots: ['wear', 'main'] },
  { code: 'shoes.boots', name: 'Boots', category: 'Wear', pack: 1, tenths: 20, wearPart: 'feet', slots: ['wear', 'main'] },
  { code: 'coffeecan.helmet', name: 'Coffee Can Helmet', category: 'Wear', pack: 1, tenths: 30, wearPart: 'head', slots: ['wear', 'main'] },
  { code: 'roadsign.jacket', name: 'Road Sign Jacket', category: 'Wear', pack: 1, tenths: 30, wearPart: 'chest', slots: ['wear', 'main'] },
  { code: 'hazmatsuit', name: 'Hazmat Suit', category: 'Wear', pack: 1, tenths: 60, wearPart: 'suit', slots: ['wear', 'main'] },
  { code: 'largebackpack', name: 'Large Backpack', category: 'Wear', pack: 1, tenths: 40, wearPart: 'backpack', slots: ['wear', 'main'] },
];

const OTHER_ITEMS: Item[] = [
  { code: 'rifle.ak', name: 'Assault Rifle', category: 'Weapons', pack: 1, tenths: 80, slots: ['main', 'belt'] },
  { code: 'rifle.lr300', name: 'LR-300 Rifle', category: 'Weapons', pack: 1, tenths: 90, slots: ['main', 'belt'] },
  { code: 'lmg.m249', name: 'M249', category: 'Weapons', pack: 1, tenths: 250, slots: ['main', 'belt'] },
  { code: 'rifle.l96', name: 'L96 Rifle', category: 'Weapons', pack: 1, tenths: 120, slots: ['main', 'belt'] },
  { code: 'rifle.bolt', name: 'Bolt Action Rifle', category: 'Weapons', pack: 1, tenths: 80, slots: ['main', 'belt'] },
  { code: 'smg.mp5', name: 'MP5', category: 'Weapons', pack: 1, tenths: 60, slots: ['main', 'belt'] },
  { code: 'smg.thompson', name: 'Thompson', category: 'Weapons', pack: 1, tenths: 45, slots: ['main', 'belt'] },
  { code: 'rifle.semiauto', name: 'Semi-Automatic Rifle', category: 'Weapons', pack: 1, tenths: 45, slots: ['main', 'belt'] },
  { code: 'shotgun.pump', name: 'Pump Shotgun', category: 'Weapons', pack: 1, tenths: 45, slots: ['main', 'belt'] },
  { code: 'pistol.python', name: 'Python Revolver', category: 'Weapons', pack: 1, tenths: 40, slots: ['main', 'belt'] },
  { code: 'rocket.launcher', name: 'Rocket Launcher', category: 'Weapons', pack: 1, tenths: 60, slots: ['main', 'belt'] },

  { code: 'ammo.rifle', name: 'Rifle Ammo', category: 'Ammo & Meds', pack: 1000, tenths: 300, slots: ['main', 'belt'] },
  { code: 'ammo.pistol', name: 'Pistol Ammo', category: 'Ammo & Meds', pack: 1000, tenths: 200, slots: ['main', 'belt'] },
  { code: 'syringe.medical', name: 'Medical Syringe', category: 'Ammo & Meds', pack: 10, tenths: 80, slots: ['main', 'belt'] },
  { code: 'largemedkit', name: 'Large Medkit', category: 'Ammo & Meds', pack: 10, tenths: 120, slots: ['main', 'belt'] },
  { code: 'bandage', name: 'Bandage', category: 'Ammo & Meds', pack: 10, tenths: 30, slots: ['main', 'belt'] },

  { code: 'explosive.timed', name: 'Timed Explosive Charge', category: 'Explosives', pack: 10, tenths: 650, slots: ['main', 'belt'] },
  { code: 'ammo.rocket.basic', name: 'Rocket', category: 'Explosives', pack: 10, tenths: 420, slots: ['main', 'belt'] },
  { code: 'ammo.rocket.hv', name: 'High Velocity Rocket', category: 'Explosives', pack: 10, tenths: 210, slots: ['main', 'belt'] },
  { code: 'explosive.satchel', name: 'Satchel Charge', category: 'Explosives', pack: 10, tenths: 130, slots: ['main', 'belt'] },
  { code: 'grenade.f1', name: 'F1 Grenade', category: 'Explosives', pack: 10, tenths: 50, slots: ['main', 'belt'] },

  { code: 'sulfur', name: 'Sulfur', category: 'Resources', pack: 10000, tenths: 165, slots: ['main'] },
  { code: 'gunpowder', name: 'Gunpowder', category: 'Resources', pack: 10000, tenths: 330, slots: ['main'] },
  { code: 'metal.refined', name: 'High Quality Metal', category: 'Resources', pack: 1000, tenths: 130, slots: ['main'] },
  { code: 'scrap', name: 'Scrap', category: 'Resources', pack: 1000, tenths: 165, slots: ['main'] },
  { code: 'metal.fragments', name: 'Metal Fragments', category: 'Resources', pack: 10000, tenths: 28, slots: ['main'] },
  { code: 'stones', name: 'Stone', category: 'Resources', pack: 10000, tenths: 20, slots: ['main'] },
  { code: 'wood', name: 'Wood', category: 'Resources', pack: 10000, tenths: 17, slots: ['main'] },

  { code: 'autoturret', name: 'Auto Turret', category: 'Deployables', pack: 1, tenths: 100, slots: ['main', 'belt'] },
  { code: 'samsite', name: 'SAM Site', category: 'Deployables', pack: 1, tenths: 150, slots: ['main', 'belt'] },
  { code: 'workbench3', name: 'Workbench Level 3', category: 'Deployables', pack: 1, tenths: 100, slots: ['main', 'belt'] },
  { code: 'furnace.large', name: 'Large Furnace', category: 'Deployables', pack: 1, tenths: 30, slots: ['main', 'belt'] },
  { code: 'box.wooden.large', name: 'Large Wooden Box', category: 'Deployables', pack: 1, tenths: 10, slots: ['main', 'belt'] },
  { code: 'cupboard.tool', name: 'Tool Cupboard', category: 'Deployables', pack: 1, tenths: 20, slots: ['main', 'belt'] },

  { code: 'weapon.mod.holosight', name: 'Holo Sight', category: 'Attachments', pack: 1, tenths: 20, slots: ['main', 'belt'] },
  { code: 'weapon.mod.small.scope', name: '8x Scope', category: 'Attachments', pack: 1, tenths: 25, slots: ['main', 'belt'] },
  { code: 'weapon.mod.silencer', name: 'Silencer', category: 'Attachments', pack: 1, tenths: 20, slots: ['main', 'belt'] },

  { code: 'techparts', name: 'Tech Trash', category: 'Components', pack: 100, tenths: 930, slots: ['main'] },
  { code: 'riflebody', name: 'Rifle Body', category: 'Components', pack: 100, tenths: 770, slots: ['main'] },
  { code: 'gears', name: 'Gears', category: 'Components', pack: 100, tenths: 700, slots: ['main'] },
  { code: 'metalpipe', name: 'Metal Pipe', category: 'Components', pack: 100, tenths: 460, slots: ['main'] },

  { code: 'maxhealthtea.pure', name: 'Pure Max Health Tea', category: 'Food & Teas', pack: 1, tenths: 30, slots: ['main', 'belt'] },
  { code: 'oretea.pure', name: 'Pure Ore Tea', category: 'Food & Teas', pack: 1, tenths: 25, slots: ['main', 'belt'] },
  { code: 'scraptea.pure', name: 'Pure Scrap Tea', category: 'Food & Teas', pack: 1, tenths: 25, slots: ['main', 'belt'] },
];

const ITEMS = [...WEAR_ITEMS, ...OTHER_ITEMS];

const SLOT_CONFIG: Record<Slot, { label: string; count: number }> = {
  wear: { label: 'Wear', count: 7 },
  main: { label: 'Inventory', count: 24 },
  belt: { label: 'Belt', count: 6 },
};

const COOLDOWNS = [
  { hours: 24, label: '24 hours', multiplier: 1 },
  { hours: 12, label: '12 hours', multiplier: 1.25 },
  { hours: 6, label: '6 hours', multiplier: 1.75 },
  { hours: 1, label: '1 hour', multiplier: 2.5 },
];

const STORAGE_KEY = 'rustyspoons-custom-kit-draft-v1';
const MINIMUM_MONTHLY_PENCE = 1000;
const LIFETIME_MULTIPLIER = 3.5;
const MAX_QUANTITY = 1_000_000;

function emptyLayout(): Layout {
  return {
    wear: Array(SLOT_CONFIG.wear.count).fill(null),
    main: Array(SLOT_CONFIG.main.count).fill(null),
    belt: Array(SLOT_CONFIG.belt.count).fill(null),
  };
}

function money(pence: number) {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(pence / 100);
}

function itemCostPence(item: Item, quantity: number) {
  return Math.max(
    1,
    Math.round((quantity * item.tenths) / (item.pack * 10)),
  );
}

function getItem(code: string) {
  return ITEMS.find((item) => item.code === code);
}

function normaliseName(value: string) {
  return value
    .replace(/[<>;"`\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
}

export default function CustomKitBuilder() {
  const [kitName, setKitName] = useState('My custom kit');
  const [plan, setPlan] = useState<'monthly' | 'lifetime'>('monthly');
  const [cooldownHours, setCooldownHours] = useState(24);
  const [layout, setLayout] = useState<Layout>(emptyLayout);
  const [activeSlot, setActiveSlot] = useState<Slot>('main');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [search, setSearch] = useState('');
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          if (typeof parsed.name === 'string') setKitName(parsed.name);
          if (parsed.plan === 'monthly' || parsed.plan === 'lifetime') setPlan(parsed.plan);
          if ([24, 12, 6, 1].includes(parsed.cooldownHours)) {
            setCooldownHours(parsed.cooldownHours);
          }
          if (parsed.layout?.wear?.length === 7 &&
              parsed.layout?.main?.length === 24 &&
              parsed.layout?.belt?.length === 6) {
            setLayout(parsed.layout);
          }
        }
      }
    } catch {
      // Ignore an invalid local draft.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          name: kitName,
          plan,
          cooldownHours,
          layout,
        }),
      );
    } catch {
      // The builder remains usable if browser storage is unavailable.
    }
  }, [hydrated, kitName, plan, cooldownHours, layout]);

  const selectedCooldown =
    COOLDOWNS.find((option) => option.hours === cooldownHours) ?? COOLDOWNS[0];

  const summary = useMemo(() => {
    const lines = Object.values(layout).flat().filter(
      (entry): entry is KitEntry => Boolean(entry),
    );

    const totals = new Map<string, number>();
    for (const entry of lines) {
      totals.set(entry.code, (totals.get(entry.code) ?? 0) + entry.quantity);
    }

    const itemLines = [...totals.entries()].map(([code, quantity]) => {
      const item = getItem(code);
      return {
        code,
        quantity,
        name: item?.name ?? code,
        pence: item ? itemCostPence(item, quantity) : 0,
      };
    });

    const subtotal = itemLines.reduce((sum, item) => sum + item.pence, 0);
    const monthly = Math.ceil(subtotal * selectedCooldown.multiplier);
    const lifetime =
      Math.ceil((monthly * LIFETIME_MULTIPLIER + 1) / 100) * 100 - 1;

    return {
      itemLines,
      lineCount: itemLines.length,
      quantity: lines.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      monthly,
      lifetime,
      price: plan === 'lifetime' ? lifetime : monthly,
      meetsMinimum: monthly >= MINIMUM_MONTHLY_PENCE,
      remaining: Math.max(0, MINIMUM_MONTHLY_PENCE - monthly),
    };
  }, [layout, selectedCooldown, plan]);

  const filteredItems = ITEMS.filter((item) => {
    const matchesCategory = category === 'All' || item.category === category;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      item.name.toLowerCase().includes(term) ||
      item.code.toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });

  function addItem(item: Item) {
    const targetSlot = item.slots.includes(activeSlot)
      ? activeSlot
      : item.slots[0];

    const currentSlot = layout[targetSlot];
    const amount = Math.max(
      1,
      Math.min(
        MAX_QUANTITY,
        Math.floor(Number(amounts[item.code] ?? '1')) || 1,
      ),
    );

    if (targetSlot === 'wear' && item.wearPart) {
      const existingWear = layout.wear
        .filter((entry): entry is KitEntry => Boolean(entry))
        .map((entry) => getItem(entry.code)?.wearPart)
        .filter(Boolean);

      if (existingWear.includes(item.wearPart)) {
        setNotice(`You already have something equipped in that body slot.`);
        return;
      }

      if (
        item.wearPart === 'suit' &&
        existingWear.some((part) => part !== 'backpack')
      ) {
        setNotice('Remove your other clothing before adding a Hazmat Suit.');
        return;
      }

      if (
        existingWear.includes('suit') &&
        item.wearPart !== 'backpack'
      ) {
        setNotice('A Hazmat Suit cannot be worn with other clothing.');
        return;
      }
    }

    const existingIndex = currentSlot.findIndex(
      (entry) => entry?.code === item.code,
    );

    const next = [...layout];
    if (existingIndex >= 0) {
      const existing = currentSlot[existingIndex];
      if (!existing || existing.quantity + amount > MAX_QUANTITY) return;
      next[targetSlot][existingIndex] = {
        ...existing,
        quantity: existing.quantity + amount,
      };
    } else {
      const emptyIndex = currentSlot.findIndex((entry) => entry === null);
      if (emptyIndex < 0) {
        setNotice(`${SLOT_CONFIG[targetSlot].label} is full. Remove an item first.`);
        return;
      }
      next[targetSlot][emptyIndex] = {
        code: item.code,
        quantity: amount,
      };
    }

    setLayout(next);
    setNotice(`${item.name} added to your kit.`);
  }

  function changeQuantity(slot: Slot, index: number, change: number) {
    const next = { ...layout, [slot]: [...layout[slot]] };
    const entry = next[slot][index];
    if (!entry) return;

    const quantity = Math.max(0, Math.min(MAX_QUANTITY, entry.quantity + change));
    next[slot][index] = quantity === 0 ? null : { ...entry, quantity };
    setLayout(next);
  }

  function removeItem(slot: Slot, index: number) {
    const next = { ...layout, [slot]: [...layout[slot]] };
    next[slot][index] = null;
    setLayout(next);
  }

  function saveDraft() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          name: normaliseName(kitName),
          plan,
          cooldownHours,
          layout,
        }),
      );
      setNotice('Your kit draft has been saved in this browser.');
    } catch {
      setNotice('Could not save the draft in this browser.');
    }
  }

  function resetDraft() {
    setKitName('My custom kit');
    setPlan('monthly');
    setCooldownHours(24);
    setLayout(emptyLayout());
    setNotice('Your draft has been cleared.');
  }

  return (
    <main className="min-h-screen bg-[#09090b] text-[#f4f4f5]">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-orange-600/10 blur-[130px]" />
        <div className="absolute right-0 top-[35%] h-80 w-80 rounded-full bg-red-700/[0.07] blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-sm text-[#9696a0] transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to shop
        </Link>

        <header className="mb-9 mt-8 border-b border-white/[0.08] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-400">
            RustySpoons RR1
          </p>
          <div className="mt-3 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h1 className="text-4xl font-black uppercase tracking-tight sm:text-6xl">
                Build your <span className="text-orange-500">own kit.</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[#a1a1aa] sm:text-base">
                Choose your equipment, weapons and supplies. Arrange your
                loadout and pick how often you want to claim it.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-xs text-[#a1a1aa]">
              <Shield size={16} className="text-orange-400" />
              <span>Custom loadout builder</span>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="space-y-5">
            <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Your loadout</h2>
                  <p className="mt-1 text-xs text-[#85858f]">
                    {summary.lineCount} different items · {summary.quantity.toLocaleString('en-GB')} total
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetDraft}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-[#a1a1aa] transition hover:border-red-400/40 hover:text-red-300"
                >
                  <RotateCcw size={14} />
                  Reset
                </button>
              </div>

              <label className="mb-5 block">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#85858f]">
                  Kit name
                </span>
                <input
                  value={kitName}
                  onChange={(event) => setKitName(event.target.value.slice(0, 40))}
                  maxLength={40}
                  placeholder="My custom kit"
                  className="h-11 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-sm text-white outline-none transition focus:border-orange-500/60"
                />
              </label>

              <div className="mb-5 grid grid-cols-3 gap-2">
                {(['wear', 'main', 'belt'] as Slot[]).map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setActiveSlot(slot)}
                    className={`rounded-xl border px-3 py-3 text-left transition ${
                      activeSlot === slot
                        ? 'border-orange-500/60 bg-orange-500/10'
                        : 'border-white/[0.08] bg-black/20 hover:border-white/20'
                    }`}
                  >
                    <span className="block text-sm font-bold">
                      {SLOT_CONFIG[slot].label}
                    </span>
                    <span className="mt-1 block text-[11px] text-[#85858f]">
                      {layout[slot].filter(Boolean).length}/{SLOT_CONFIG[slot].count} slots
                    </span>
                  </button>
                ))}
              </div>

              {(['wear', 'main', 'belt'] as Slot[]).map((slot) => (
                <div key={slot} className="mb-5 last:mb-0">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#b9b9c2]">
                      {SLOT_CONFIG[slot].label}
                    </h3>
                    <span className="text-[10px] text-[#777780]">
                      {layout[slot].filter(Boolean).length} / {SLOT_CONFIG[slot].count}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {layout[slot].map((entry, index) => {
                      const item = entry ? getItem(entry.code) : null;

                      return (
                        <div
                          key={`${slot}-${index}`}
                          className={`min-h-[62px] rounded-xl border p-3 ${
                            entry
                              ? 'border-orange-500/20 bg-orange-500/[0.045]'
                              : 'border-dashed border-white/[0.09] bg-black/20'
                          }`}
                        >
                          {entry && item ? (
                            <div className="flex items-center gap-2">
                              <Package size={17} className="shrink-0 text-orange-400" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-white">
                                  {item.name}
                                </p>
                                <p className="text-[10px] text-[#85858f]">
                                  Quantity: {entry.quantity.toLocaleString('en-GB')}
                                </p>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => changeQuantity(slot, index, -1)}
                                  className="rounded-md bg-white/[0.06] p-1.5 hover:bg-white/10"
                                  aria-label={`Reduce ${item.name}`}
                                >
                                  <Minus size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => changeQuantity(slot, index, 1)}
                                  className="rounded-md bg-white/[0.06] p-1.5 hover:bg-white/10"
                                  aria-label={`Increase ${item.name}`}
                                >
                                  <Plus size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeItem(slot, index)}
                                  className="rounded-md p-1.5 text-red-400 hover:bg-red-400/10"
                                  aria-label={`Remove ${item.name}`}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setActiveSlot(slot)}
                              className="flex h-full min-h-[36px] w-full items-center gap-2 text-left text-xs text-[#62626c] hover:text-orange-300"
                            >
                              <Plus size={14} />
                              Empty slot {index + 1}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
              <div className="mb-4 flex items-center gap-2">
                <Clock size={17} className="text-orange-400" />
                <h2 className="font-bold">Claim cooldown</h2>
              </div>
              <p className="mb-4 text-xs text-[#85858f]">
                Shorter cooldowns increase the reference price estimate.
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {COOLDOWNS.map((option) => (
                  <button
                    key={option.hours}
                    type="button"
                    onClick={() => setCooldownHours(option.hours)}
                    className={`rounded-xl border p-3 text-center transition ${
                      cooldownHours === option.hours
                        ? 'border-orange-500 bg-orange-500/10 text-orange-300'
                        : 'border-white/10 bg-black/20 text-[#aaaab3] hover:border-white/25'
                    }`}
                  >
                    <span className="block text-lg font-black">{option.hours}h</span>
                    <span className="mt-1 block text-[10px]">
                      {option.multiplier === 1 ? 'Base rate' : `${option.multiplier}× rate`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-5">
            <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
              <div className="mb-4">
                <h2 className="text-lg font-bold">Item catalogue</h2>
                <p className="mt-1 text-xs text-[#85858f]">
                  Adding an item puts it into your selected area: {SLOT_CONFIG[activeSlot].label}.
                </p>
              </div>

              <div className="relative mb-4">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777780]"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search weapons, resources, equipment..."
                  className="h-11 w-full rounded-xl border border-white/10 bg-black/30 pl-10 pr-4 text-sm outline-none focus:border-orange-500/60"
                />
              </div>

              <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
                <button
                  type="button"
                  onClick={() => setCategory('All')}
                  className={`shrink-0 rounded-full border px-3 py-2 text-[11px] font-semibold ${
                    category === 'All'
                      ? 'border-orange-500/50 bg-orange-500/10 text-orange-300'
                      : 'border-white/10 text-[#a1a1aa]'
                  }`}
                >
                  All
                </button>
                {CATEGORIES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`shrink-0 rounded-full border px-3 py-2 text-[11px] font-semibold ${
                      category === item
                        ? 'border-orange-500/50 bg-orange-500/10 text-orange-300'
                        : 'border-white/10 text-[#a1a1aa]'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="max-h-[650px] space-y-2 overflow-y-auto pr-1">
                {filteredItems.map((item) => (
                  <div
                    key={item.code}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-black/20 p-3 transition hover:border-orange-500/30"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
                      <Package size={18} className="text-orange-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.name}</p>
                      <p className="mt-0.5 text-[10px] text-[#777780]">
                        {item.category} · {item.pack.toLocaleString('en-GB')} per pack
                      </p>
                      <p className="mt-1 text-[10px] text-[#777780]">
                        Fits: {item.slots.map((slot) => SLOT_CONFIG[slot].label).join(', ')}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <input
                        type="number"
                        min={1}
                        max={MAX_QUANTITY}
                        value={amounts[item.code] ?? '1'}
                        onChange={(event) =>
                          setAmounts((previous) => ({
                            ...previous,
                            [item.code]: event.target.value,
                          }))
                        }
                        aria-label={`Quantity of ${item.name}`}
                        className="h-8 w-20 rounded-lg border border-white/10 bg-black/40 px-2 text-center text-xs outline-none focus:border-orange-500/60"
                      />
                      <button
                        type="button"
                        onClick={() => addItem(item)}
                        className="inline-flex items-center gap-1 rounded-lg bg-orange-500 px-3 py-2 text-[11px] font-bold text-black transition hover:bg-orange-400"
                      >
                        <Plus size={13} />
                        Add
                      </button>
                    </div>
                  </div>
                ))}

                {filteredItems.length === 0 && (
                  <div className="rounded-xl border border-dashed border-white/10 px-4 py-12 text-center text-sm text-[#85858f]">
                    No items match your search.
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
              <h2 className="mb-4 font-bold">Payment preference</h2>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPlan('monthly')}
                  className={`rounded-xl border p-4 text-left ${
                    plan === 'monthly'
                      ? 'border-orange-500/60 bg-orange-500/10'
                      : 'border-white/10 bg-black/20'
                  }`}
                >
                  <span className="block text-sm font-bold">Monthly</span>
                  <span className="mt-1 block text-[11px] text-[#85858f]">
                    Recurring subscription
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setPlan('lifetime')}
                  className={`rounded-xl border p-4 text-left ${
                    plan === 'lifetime'
                      ? 'border-orange-500/60 bg-orange-500/10'
                      : 'border-white/10 bg-black/20'
                  }`}
                >
                  <span className="block text-sm font-bold">Lifetime</span>
                  <span className="mt-1 block text-[11px] text-[#85858f]">
                    One-time payment
                  </span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-500/[0.09] to-[#111114] p-5">
              <div className="mb-4 flex items-center gap-2">
                <ShoppingBag size={17} className="text-orange-400" />
                <h2 className="font-bold">Kit summary</h2>
              </div>

              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-[#85858f]">
                    {plan === 'monthly' ? 'Reference monthly estimate' : 'Reference lifetime estimate'}
                  </p>
                  <p className="mt-1 text-3xl font-black text-white">
                    {money(summary.price)}
                  </p>
                </div>
                <span className="rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-[11px] text-[#b5b5bd]">
                  {summary.lineCount} item types
                </span>
              </div>

              <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs">
                <div className="flex justify-between text-[#a1a1aa]">
                  <span>Item value</span>
                  <span>{money(summary.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#a1a1aa]">
                  <span>Cooldown</span>
                  <span>{selectedCooldown.label}</span>
                </div>
                <div className="flex justify-between text-[#a1a1aa]">
                  <span>Monthly equivalent</span>
                  <span>{money(summary.monthly)}</span>
                </div>
              </div>

              {!summary.meetsMinimum && summary.lineCount > 0 && (
                <p className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/[0.07] p-3 text-xs text-amber-300">
                  Add another {money(summary.remaining)} to reach the reference £10 monthly minimum.
                </p>
              )}

              {notice && (
                <p className="mt-4 flex items-start gap-2 text-xs text-orange-300">
                  <CheckCircle2 size={15} className="shrink-0" />
                  {notice}
                </p>
              )}

              <button
                type="button"
                onClick={saveDraft}
                disabled={summary.lineCount === 0}
                className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-black text-black transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Save size={17} />
                Save kit draft
              </button>

              <p className="mt-3 text-center text-[10px] leading-5 text-[#85858f]">
                Drafts are saved in this browser only. This preview does not take payment or deliver items.
              </p>
            </div>
          </section>
        </div>

        <div className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-4 text-xs leading-6 text-amber-200/80">
          <strong className="text-amber-200">Setup notice:</strong> This is the first
          builder interface. The displayed catalogue and price rules are based on
          the supplied reference store. We still need to verify item compatibility,
          configure RustySpoons pricing, and connect secure checkout and in-game
          delivery before customers can purchase custom kits.
        </div>
      </div>
    </main>
  );
}
