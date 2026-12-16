
'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Search, Plus, Minus, Trash2, Package, Shirt, Backpack,
  Clock3, Save, RotateCcw, Copy, Check, X
} from 'lucide-react';

type Category =
  | 'Weapons'
  | 'Ammo'
  | 'Clothing'
  | 'Resources'
  | 'Medical'
  | 'Explosives'
  | 'Tools';

type Slot = 'belt' | 'wear' | 'inventory';

type Item = {
  code: string;
  name: string;
  category: Category;
  pack: number;
  slots: Slot[];
};

type Entry = {
  code: string;
  quantity: number;
};

const MAX_QUANTITY = 100000;

const SLOT_CONFIG: Record<Slot, {
  label: string;
  description: string;
  icon: typeof Package;
  limit: number;
}> = {
  belt: {
    label: 'Belt',
    description: 'Quick-access items',
    icon: Package,
    limit: 6,
  },
  wear: {
    label: 'Clothing',
    description: 'Armour and wearable equipment',
    icon: Shirt,
    limit: 7,
  },
  inventory: {
    label: 'Inventory',
    description: 'Main inventory storage',
    icon: Backpack,
    limit: 24,
  },
};

const ITEMS: Item[] = [
  { code: 'rifle.ak', name: 'Assault Rifle', category: 'Weapons', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'rifle.lr300', name: 'LR-300 Assault Rifle', category: 'Weapons', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'rifle.m39', name: 'M39 Rifle', category: 'Weapons', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'rifle.semiauto', name: 'Semi-Automatic Rifle', category: 'Weapons', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'smg.mp5', name: 'MP5A4', category: 'Weapons', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'smg.thompson', name: 'Thompson', category: 'Weapons', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'smg.custom', name: 'Custom SMG', category: 'Weapons', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'lmg.m249', name: 'M249', category: 'Weapons', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'pistol.python', name: 'Python Revolver', category: 'Weapons', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'pistol.semiauto', name: 'Semi-Automatic Pistol', category: 'Weapons', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'shotgun.pump', name: 'Pump Shotgun', category: 'Weapons', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'bow.hunting', name: 'Hunting Bow', category: 'Weapons', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'ammo.rifle', name: '5.56 Rifle Ammo', category: 'Ammo', pack: 128, slots: ['belt', 'inventory'] },
  { code: 'ammo.rifle.explosive', name: 'Explosive 5.56 Ammo', category: 'Ammo', pack: 128, slots: ['belt', 'inventory'] },
  { code: 'ammo.rifle.hv', name: 'High Velocity Rifle Ammo', category: 'Ammo', pack: 128, slots: ['belt', 'inventory'] },
  { code: 'ammo.pistol', name: 'Pistol Bullet', category: 'Ammo', pack: 128, slots: ['belt', 'inventory'] },
  { code: 'ammo.rocket.basic', name: 'Rocket', category: 'Explosives', pack: 3, slots: ['belt', 'inventory'] },
  { code: 'ammo.rocket.hv', name: 'High Velocity Rocket', category: 'Explosives', pack: 3, slots: ['belt', 'inventory'] },
  { code: 'explosive.timed', name: 'Timed Explosive Charge', category: 'Explosives', pack: 10, slots: ['belt', 'inventory'] },
  { code: 'grenade.f1', name: 'F1 Grenade', category: 'Explosives', pack: 5, slots: ['belt', 'inventory'] },
  { code: 'metal.facemask', name: 'Metal Facemask', category: 'Clothing', pack: 1, slots: ['wear', 'inventory'] },
  { code: 'metal.plate.torso', name: 'Metal Chest Plate', category: 'Clothing', pack: 1, slots: ['wear', 'inventory'] },
  { code: 'roadsign.jacket', name: 'Road Sign Jacket', category: 'Clothing', pack: 1, slots: ['wear', 'inventory'] },
  { code: 'roadsign.kilt', name: 'Road Sign Kilt', category: 'Clothing', pack: 1, slots: ['wear', 'inventory'] },
  { code: 'coffeecan.helmet', name: 'Coffee Can Helmet', category: 'Clothing', pack: 1, slots: ['wear', 'inventory'] },
  { code: 'hoodie', name: 'Hoodie', category: 'Clothing', pack: 1, slots: ['wear', 'inventory'] },
  { code: 'pants', name: 'Pants', category: 'Clothing', pack: 1, slots: ['wear', 'inventory'] },
  { code: 'boots.frog', name: 'Boots', category: 'Clothing', pack: 1, slots: ['wear', 'inventory'] },
  { code: 'wood', name: 'Wood', category: 'Resources', pack: 1000, slots: ['inventory'] },
  { code: 'stones', name: 'Stone', category: 'Resources', pack: 1000, slots: ['inventory'] },
  { code: 'metal.fragments', name: 'Metal Fragments', category: 'Resources', pack: 1000, slots: ['inventory'] },
  { code: 'metal.refined', name: 'High Quality Metal', category: 'Resources', pack: 100, slots: ['inventory'] },
  { code: 'sulfur', name: 'Sulfur', category: 'Resources', pack: 1000, slots: ['inventory'] },
  { code: 'charcoal', name: 'Charcoal', category: 'Resources', pack: 1000, slots: ['inventory'] },
  { code: 'scrap', name: 'Scrap', category: 'Resources', pack: 1000, slots: ['inventory'] },
  { code: 'cloth', name: 'Cloth', category: 'Resources', pack: 1000, slots: ['inventory'] },
  { code: 'leather', name: 'Leather', category: 'Resources', pack: 1000, slots: ['inventory'] },
  { code: 'syringe.medical', name: 'Medical Syringe', category: 'Medical', pack: 2, slots: ['belt', 'inventory'] },
  { code: 'largemedkit', name: 'Large Medkit', category: 'Medical', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'bandage', name: 'Bandage', category: 'Medical', pack: 5, slots: ['belt', 'inventory'] },
  { code: 'antiradpills', name: 'Anti-Radiation Pills', category: 'Medical', pack: 5, slots: ['belt', 'inventory'] },
  { code: 'tool.pickaxe', name: 'Pickaxe', category: 'Tools', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'stonehatchet', name: 'Stone Hatchet', category: 'Tools', pack: 1, slots: ['belt', 'inventory'] },
  { code: 'hammer', name: 'Hammer', category: 'Tools', pack: 1, slots: ['belt', 'inventory'] },
];

const CATEGORIES = [
  'All',
  'Weapons',
  'Ammo',
  'Clothing',
  'Resources',
  'Medical',
  'Explosives',
  'Tools',
] as const;

const COOLDOWNS = [
  { hours: 1, label: '1 hour' },
  { hours: 6, label: '6 hours' },
  { hours: 12, label: '12 hours' },
  { hours: 24, label: '24 hours' },
];

const STORAGE_KEY = 'rustyspoons-kit-builder-v1';

function emptySlots(): Record<Slot, Entry[]> {
  return {
    belt: [],
    wear: [],
    inventory: [],
  };
}

export default function CustomKitPage() {
  const [kitName, setKitName] = useState('My Custom Kit');
  const [slots, setSlots] = useState<Record<Slot, Entry[]>>(emptySlots);
  const [activeSlot, setActiveSlot] = useState<Slot>('belt');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [cooldownHours, setCooldownHours] = useState(24);
  const [notice, setNotice] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        if (data.slots) setSlots(data.slots);
        if (data.kitName) setKitName(data.kitName);
        if (data.cooldownHours) setCooldownHours(data.cooldownHours);
      }
    } catch {
      // Ignore an invalid saved draft.
    }
    setLoaded(true);
  }, []);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return ITEMS.filter((item) => {
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query);

      const matchesCategory =
        category === 'All' || item.category === category;

      const matchesSlot = item.slots.includes(activeSlot);

      return matchesSearch && matchesCategory && matchesSlot;
    });
  }, [search, category, activeSlot]);

  const totalItems = Object.values(slots).reduce(
    (total, entries) => total + entries.length,
    0
  );

  const totalQuantity = Object.values(slots).reduce(
    (total, entries) =>
      total + entries.reduce((sum, entry) => sum + entry.quantity, 0),
    0
  );

  function addItem(item: Item) {
    const requested = Math.floor(Number(amounts[item.code] || 1));
    const quantity = Math.min(
      MAX_QUANTITY,
      Math.max(1, Number.isFinite(requested) ? requested : 1)
    );

    setSlots((previous) => {
      const current = [...previous[activeSlot]];
      const existingIndex = current.findIndex(
        (entry) => entry.code === item.code
      );

      if (existingIndex >= 0) {
        current[existingIndex] = {
          ...current[existingIndex],
          quantity: Math.min(
            MAX_QUANTITY,
            current[existingIndex].quantity + quantity
          ),
        };
      } else {
        if (current.length >= SLOT_CONFIG[activeSlot].limit) {
          setNotice(
            `${SLOT_CONFIG[activeSlot].label} is full. Remove an item first.`
          );
          return previous;
        }
        current.push({ code: item.code, quantity });
      }

      setNotice(`${item.name} added to ${SLOT_CONFIG[activeSlot].label}.`);
      return { ...previous, [activeSlot]: current };
    });
  }

  function changeQuantity(slot: Slot, index: number, change: number) {
    setSlots((previous) => {
      const current = [...previous[slot]];
      const entry = current[index];
      if (!entry) return previous;

      const nextQuantity = entry.quantity + change;
      if (nextQuantity <= 0) {
        current.splice(index, 1);
      } else {
        current[index] = {
          ...entry,
          quantity: Math.min(MAX_QUANTITY, nextQuantity),
        };
      }

      return { ...previous, [slot]: current };
    });
  }

  function removeItem(slot: Slot, index: number) {
    setSlots((previous) => ({
      ...previous,
      [slot]: previous[slot].filter((_, i) => i !== index),
    }));
    setNotice('Item removed.');
  }

  function clearKit() {
    setSlots(emptySlots());
    setNotice('Kit cleared.');
  }

  function saveDraft() {
    const data = {
      kitName,
      slots,
      cooldownHours,
      savedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setNotice('Your kit draft has been saved in this browser.');
    } catch {
      setNotice('Could not save your draft in this browser.');
    }
  }

  async function copyKit() {
    const data = {
      kitName,
      cooldownHours,
      belt: slots.belt,
      clothing: slots.wear,
      inventory: slots.inventory,
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopied(true);
      setNotice('Kit data copied to clipboard.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setNotice('Clipboard access was blocked by your browser.');
    }
  }

  function restoreDraft() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        setNotice('No saved draft was found.');
        return;
      }

      const data = JSON.parse(saved);
      setSlots(data.slots ?? emptySlots());
      setKitName(data.kitName ?? 'My Custom Kit');
      setCooldownHours(data.cooldownHours ?? 24);
      setNotice('Saved kit restored.');
    } catch {
      setNotice('Could not restore the saved draft.');
    }
  }

  function money(value: number) {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
    }).format(value);
  }

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#09090b] text-white">
        <div className="mx-auto max-w-7xl px-5 py-20 text-center text-sm text-zinc-400">
          Loading your kit builder...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-orange-400">
            <Package size={15} />
            RustySpoons Custom Kits
          </div>

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                Custom Kit Builder
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">
                Build your loadout, organise your inventory and save your
                custom kit.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={restoreDraft}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-bold hover:bg-white/10"
              >
                <RotateCcw size={15} /> Restore draft
              </button>
              <button
                type="button"
                onClick={clearKit}
                className="inline-flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-xs font-bold text-red-300 hover:bg-red-500/10"
              >
                <Trash2 size={15} /> Clear kit
              </button>
            </div>
          </div>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-4">
            <p className="text-xs text-zinc-500">Item types</p>
            <p className="mt-1 text-2xl font-black">{totalItems}</p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-4">
            <p className="text-xs text-zinc-500">Total quantity</p>
            <p className="mt-1 text-2xl font-black">
              {totalQuantity.toLocaleString('en-GB')}
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-4">
            <p className="text-xs text-zinc-500">Claim cooldown</p>
            <p className="mt-1 text-2xl font-black">{cooldownHours} hours</p>
          </div>
        </div>

        <div className="mb-6 rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-400">
            Kit name
          </label>
          <input
            value={kitName}
            maxLength={40}
            onChange={(event) => setKitName(event.target.value)}
            placeholder="Enter your kit name..."
            className="h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-sm outline-none transition focus:border-orange-500/60"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">

          <section className="space-y-5">
            <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
              <div className="mb-5">
                <h2 className="text-lg font-bold">Your loadout</h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Choose an area, then add items from the catalogue.
                </p>
              </div>

              <div className="mb-5 grid grid-cols-3 gap-2">
                {(Object.keys(SLOT_CONFIG) as Slot[]).map((slot) => {
                  const config = SLOT_CONFIG[slot];
                  const Icon = config.icon;

                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setActiveSlot(slot)}
                      className={`rounded-xl border p-3 text-left transition ${
                        activeSlot === slot
                          ? 'border-orange-500/60 bg-orange-500/10 text-orange-300'
                          : 'border-white/10 bg-black/20 text-zinc-400 hover:border-white/25'
                      }`}
                    >
                      <Icon size={18} />
                      <span className="mt-2 block text-xs font-bold">
                        {config.label}
                      </span>
                      <span className="mt-1 block text-[10px] opacity-60">
                        {slots[slot].length}/{config.limit} slots
                      </span>
                    </button>
                  );
                })}
              </div>

              {(Object.keys(SLOT_CONFIG) as Slot[]).map((slot) => {
                const config = SLOT_CONFIG[slot];

                return (
                  <div key={slot} className="mb-5 last:mb-0">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold">{config.label}</h3>
                        <p className="text-[10px] text-zinc-500">
                          {config.description}
                        </p>
                      </div>
                      <span className="text-[10px] text-zinc-500">
                        {slots[slot].length}/{config.limit}
                      </span>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2">
                      {Array.from({ length: config.limit }).map((_, index) => {
                        const entry = slots[slot][index];
                        const item = ITEMS.find(
                          (candidate) => candidate.code === entry?.code
                        );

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
                                <Package
                                  size={17}
                                  className="shrink-0 text-orange-400"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-semibold">
                                    {item.name}
                                  </p>
                                  <p className="text-[10px] text-zinc-500">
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
                                className="flex h-full min-h-[36px] w-full items-center gap-2 text-left text-xs text-zinc-600 hover:text-orange-300"
                              >
                                <Plus size={14} /> Empty slot {index + 1}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
              <div className="mb-4 flex items-center gap-2">
                <Clock3 size={17} className="text-orange-400" />
                <h2 className="font-bold">Claim cooldown</h2>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {COOLDOWNS.map((option) => (
                  <button
                    key={option.hours}
                    type="button"
                    onClick={() => setCooldownHours(option.hours)}
                    className={`rounded-xl border p-3 text-center transition ${
                      cooldownHours === option.hours
                        ? 'border-orange-500 bg-orange-500/10 text-orange-300'
                        : 'border-white/10 bg-black/20 text-zinc-400 hover:border-white/25'
                    }`}
                  >
                    <span className="block text-lg font-black">
                      {option.hours}h
                    </span>
                    <span className="mt-1 block text-[10px]">
                      {option.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-5" aria-label="Item catalogue">
            <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
              <div className="mb-4">
                <h2 className="text-lg font-bold">Item catalogue</h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Adding an item puts it into {SLOT_CONFIG[activeSlot].label}.
                </p>
              </div>

              <div className="relative mb-4">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search weapons, resources, equipment..."
                  className="h-11 w-full rounded-xl border border-white/10 bg-black/30 pl-10 pr-4 text-sm outline-none focus:border-orange-500/60"
                />
              </div>

              <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
                {CATEGORIES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`shrink-0 rounded-full border px-3 py-2 text-[11px] font-semibold ${
                      category === item
                        ? 'border-orange-500/50 bg-orange-500/10 text-orange-300'
                        : 'border-white/10 text-zinc-400'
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
                      <p className="truncate text-sm font-semibold">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[10px] text-zinc-500">
                        {item.category} · {item.pack.toLocaleString('en-GB')} per pack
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
                        <Plus size={13} /> Add
                      </button>
                    </div>
                  </div>
                ))}

                {filteredItems.length === 0 && (
                  <div className="rounded-xl border border-dashed border-white/10 px-4 py-12 text-center text-sm text-zinc-500">
                    No items match your search for this area.
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-500/[0.09] to-[#111114] p-5">
              <div className="mb-4 flex items-center gap-2">
                <Package size={17} className="text-orange-400" />
                <h2 className="font-bold">Kit summary</h2>
              </div>

              <p className="text-xs text-zinc-500">Your current build</p>
              <p className="mt-1 text-xl font-black">{kitName || 'Unnamed kit'}</p>

              <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Item types</span>
                  <span>{totalItems}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Total quantity</span>
                  <span>{totalQuantity.toLocaleString('en-GB')}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Cooldown</span>
                  <span>{cooldownHours} hours</span>
                </div>
              </div>

              {notice && (
                <p role="status" className="mt-4 rounded-lg border border-orange-500/20 bg-orange-500/[0.07] p-3 text-xs text-orange-300">
                  {notice}
                </p>
              )}

              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={saveDraft}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-black text-black transition hover:bg-orange-400"
                >
                  <Save size={17} /> Save kit draft
                </button>

                <button
                  type="button"
                  onClick={copyKit}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 text-sm font-bold transition hover:bg-white/10"
                >
                  {copied ? <Check size={17} /> : <Copy size={17} />}
                  {copied ? 'Copied!' : 'Copy kit data'}
                </button>
              </div>

              <p className="mt-3 text-center text-[10px] leading-5 text-zinc-500">
                Drafts are saved in this browser only. Checkout and automatic
                server delivery are not connected yet.
              </p>
            </div>
          </section>
        </div>

        <div className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-4 text-xs leading-6 text-amber-200/80">
          <strong className="text-amber-200">Important:</strong> This is a
          starter Rust item catalogue. Item identifiers, stack sizes, slot
          rules and available items must be checked against your actual Rust
          Console Edition server before enabling purchases or delivery.
        </div>
      </div>
    </main>
  );
}
