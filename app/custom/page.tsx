"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bomb,
  Check,
  Clock,
  Coffee,
  Crosshair,
  Layers,
  LayoutGrid,
  Link2,
  Minus,
  Package,
  Pill,
  Plus,
  Search,
  Settings2,
  Shirt,
  ShoppingBag,
  Sparkles,
  Swords,
  Trash2,
  Undo2,
  X,
} from "lucide-react";

import { useCart } from "@/hooks/use-cart";
import { useProduct } from "@/hooks/use-api";
import { discordLoginUrl, useDiscordUser } from "@/hooks/use-discord-user";
import { CUSTOM_KIT_PRODUCT_SLUG } from "@/lib/checkout-products";
import {
  CATEGORIES,
  COOLDOWNS,
  FULL_METAL,
  ITEMS,
  ITEM_MAP,
  KitError,
  LIFETIME_MULTIPLIER,
  MAX_QUANTITY,
  MIN_MONTHLY_PENCE,
  SECTION_LABELS,
  SLOT_COUNTS,
  TEMPLATES,
  decodeKit,
  emptyDraft,
  encodeKit,
  findFreeSlot,
  itemImage,
  linePence,
  packPence,
  placementError,
  preferredSections,
  quickAmounts,
  quoteKit,
  sanitiseDraft,
  templateDraft,
  type Category,
  type KitDraft,
  type KitItem,
  type Section,
} from "@/lib/custom-kit";

// Tip4Serv product that custom kits are sold through.
const DRAFT_KEY = "rustyspoons-custom-kit-draft";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const money = (pence: number) => gbp.format(pence / 100);
const num = (n: number) => n.toLocaleString("en-GB");
const compact = (n: number) =>
  n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${+(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}K` : String(n);

const CATEGORY_ICONS: Record<Category | "All", React.ComponentType<{ className?: string }>> = {
  All: Sparkles,
  Wear: Shirt,
  Weapons: Crosshair,
  "Ammo & Meds": Pill,
  Explosives: Bomb,
  Resources: Layers,
  Deployables: LayoutGrid,
  Attachments: Swords,
  Components: Settings2,
  "Food & Teas": Coffee,
};

type SlotRef = `${Section}:${number}`;
type ModalState = { code: string; from: SlotRef | null; group: Section; qty: string };

const parseRef = (ref: SlotRef): [Section, number] => {
  const [s, i] = ref.split(":");
  return [s as Section, Number(i)];
};

function ItemIcon({ code, name, className = "" }: { code: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span className={`flex items-center justify-center text-center text-[10px] font-semibold leading-tight text-[#a1a1aa] ${className}`}>
        {name}
      </span>
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={itemImage(code)}
      alt=""
      draggable={false}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)] ${className}`}
    />
  );
}

export default function CustomKitPage() {
  const { data: product, isLoading: productLoading, isError: productMissing } = useProduct(CUSTOM_KIT_PRODUCT_SLUG, true);
  const addItem = useCart((s) => s.addItem);
  const setDonation = useCart((s) => s.updateDonationAmount);
  const { user, loginEnabled } = useDiscordUser();

  const [draft, setDraft] = useState<KitDraft>(emptyDraft);
  const [ready, setReady] = useState(false);
  const [history, setHistory] = useState<KitDraft[]>([]);
  const [category, setCategory] = useState<Category | "All">("All");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<ModalState | null>(null);
  const [toast, setToast] = useState<{ message: string; id: number } | null>(null);
  const [dragFrom, setDragFrom] = useState<SlotRef | null>(null);
  const [dragOver, setDragOver] = useState<{ ref: SlotRef; bad: boolean } | null>(null);
  const [justPlaced, setJustPlaced] = useState<SlotRef | null>(null);
  const [inCart, setInCart] = useState(false);
  const [busy, setBusy] = useState(false);
  const say = useCallback((message: string) => setToast({ message, id: Date.now() }), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toast]);

  // Load a shared link (?kit=) or the saved draft once on the client (browser-only storage, so it can't run during render).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = decodeKit(params.get("kit"));
    let saved: KitDraft | null = null;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) saved = sanitiseDraft(JSON.parse(raw));
    } catch {}
    if (shared) {
      if (saved && Object.values(saved.layout).some((s) => s.some(Boolean))) setHistory([saved]);
      setDraft(shared);
      say("Shared kit loaded. Change anything you like.");
    } else if (saved) {
      setDraft(saved);
    }
    if (params.has("kit")) {
      try {
        window.history.replaceState(null, "", window.location.pathname);
      } catch {}
    }
    setReady(true);
  }, [say]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {}
  }, [draft, ready]);

  useEffect(() => {
    if (!justPlaced) return;
    const t = setTimeout(() => setJustPlaced(null), 700);
    return () => clearTimeout(t);
  }, [justPlaced]);

  /** Apply a change, saving the old draft for undo. */
  const commit = (next: KitDraft, placed?: SlotRef) => {
    setHistory((h) => [...h.slice(-39), draft]);
    setDraft(next);
    setInCart(false);
    if (placed) setJustPlaced(placed);
  };

  const { quote, error } = useMemo(() => {
    try {
      return { quote: quoteKit(draft), error: null as string | null };
    } catch (e) {
      return { quote: null, error: e instanceof KitError ? e.message : "Something is wrong with this kit." };
    }
  }, [draft]);

  const hasItems = Object.values(draft.layout).some((s) => s.some(Boolean));
  const isLifetime = draft.plan === "lifetime";
  const cooldown = COOLDOWNS.find((c) => c.hours === draft.cooldownHours) ?? COOLDOWNS[0];

  const inKit = useMemo(() => {
    const totals = new Map<string, number>();
    for (const slots of Object.values(draft.layout))
      for (const s of slots) if (s) totals.set(s.code, (totals.get(s.code) || 0) + s.quantity);
    return totals;
  }, [draft.layout]);

  const categoryCounts = useMemo(
    () => Object.fromEntries(CATEGORIES.map((c) => [c, ITEMS.filter((i) => i.category === c).length])),
    [],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ITEMS.filter(
      (i) => (category === "All" || i.category === category) && (!q || i.name.toLowerCase().includes(q) || i.code.includes(q)),
    );
  }, [category, search]);

  /* ---------- Modal ---------- */

  const openItem = (code: string, from: SlotRef | null) => {
    const item = ITEM_MAP.get(code)!;
    const current = from ? draft.layout[parseRef(from)[0]][parseRef(from)[1]] : null;
    const prefs = preferredSections(item);
    const group = from ? parseRef(from)[0] : prefs.find((s) => findFreeSlot(draft.layout, item, [s])) || prefs[0];
    setModal({ code, from, group, qty: String(current?.quantity || item.pack) });
  };

  useEffect(() => {
    if (!modal) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setModal(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal]);

  const modalItem = modal ? ITEM_MAP.get(modal.code)! : null;
  const modalQty = modal ? Math.max(0, Math.floor(Number(modal.qty) || 0)) : 0;
  const modalValid = modalQty >= 1 && modalQty <= MAX_QUANTITY;

  const saveModal = () => {
    if (!modal || !modalItem || !modalValid) return;
    const layout = structuredClone(draft.layout);
    const entry = { code: modalItem.code, quantity: modalQty };

    if (modal.from) {
      const [section, index] = parseRef(modal.from);
      if (modal.group === section) {
        layout[section][index] = entry;
        setModal(null);
        return commit({ ...draft, layout }, modal.from);
      }
      layout[section][index] = null;
      const spot = findFreeSlot(layout, modalItem, [modal.group]);
      if (!spot) return say(`No free ${SECTION_LABELS[modal.group].toLowerCase()} slot that fits.`);
      layout[spot[0]][spot[1]] = entry;
      setModal(null);
      return commit({ ...draft, layout }, `${spot[0]}:${spot[1]}`);
    }

    if (modal.group !== "wear") {
      const stack = layout[modal.group].findIndex((s) => s?.code === modalItem.code);
      if (stack >= 0 && layout[modal.group][stack]!.quantity + modalQty <= MAX_QUANTITY) {
        layout[modal.group][stack]!.quantity += modalQty;
        setModal(null);
        return commit({ ...draft, layout }, `${modal.group}:${stack}`);
      }
    }
    const spot = findFreeSlot(layout, modalItem, [modal.group, ...preferredSections(modalItem).filter((s) => s !== modal.group)]);
    if (!spot)
      return say(modalItem.wear ? "Already wearing something there, and the inventory is full." : "No free slot left: remove something first.");
    if (spot[0] !== modal.group)
      say(`${SECTION_LABELS[modal.group]} was full or taken, so it went in the ${SECTION_LABELS[spot[0]].toLowerCase()}.`);
    layout[spot[0]][spot[1]] = entry;
    setModal(null);
    commit({ ...draft, layout }, `${spot[0]}:${spot[1]}`);
  };

  const removeModal = () => {
    if (!modal?.from) return;
    const [section, index] = parseRef(modal.from);
    const layout = structuredClone(draft.layout);
    layout[section][index] = null;
    setModal(null);
    commit({ ...draft, layout });
  };

  /* ---------- Drag & drop ---------- */

  const swapError = (from: SlotRef, to: SlotRef): string | null => {
    const [fs, fi] = parseRef(from);
    const [ts, ti] = parseRef(to);
    const layout = structuredClone(draft.layout);
    const a = layout[fs][fi];
    const b = layout[ts][ti];
    layout[fs][fi] = b;
    layout[ts][ti] = a;
    for (const [section, index, slot] of [[ts, ti, a], [fs, fi, b]] as const) {
      if (!slot) continue;
      const item = ITEM_MAP.get(slot.code)!;
      layout[section][index] = null;
      const err = placementError(layout, item, section, index);
      layout[section][index] = slot;
      if (err) return err;
    }
    return null;
  };

  const dropOnSlot = (to: SlotRef, catalogueCode: string | null) => {
    setDragOver(null);
    if (dragFrom) {
      const from = dragFrom;
      setDragFrom(null);
      if (from === to) return;
      const err = swapError(from, to);
      if (err) return say(err);
      const [fs, fi] = parseRef(from);
      const [ts, ti] = parseRef(to);
      const layout = structuredClone(draft.layout);
      [layout[fs][fi], layout[ts][ti]] = [layout[ts][ti], layout[fs][fi]];
      return commit({ ...draft, layout }, to);
    }
    const item = catalogueCode ? ITEM_MAP.get(catalogueCode) : null;
    if (!item) return;
    const [ts, ti] = parseRef(to);
    if (draft.layout[ts][ti]) return say("That slot is taken. Drop it on an empty slot.");
    const err = placementError(draft.layout, item, ts, ti);
    if (err) return say(err);
    const layout = structuredClone(draft.layout);
    layout[ts][ti] = { code: item.code, quantity: item.pack };
    commit({ ...draft, layout }, to);
  };

  /* ---------- Toolbar ---------- */

  const loadTemplate = (id: string) => {
    const t = TEMPLATES.find((x) => x.id === id)!;
    commit(templateDraft(t, draft.plan));
    say(`${t.name} loaded. Change anything you like.${hasItems ? " Undo brings your old kit back." : ""}`);
  };

  const fullMetal = () => {
    const layout = structuredClone(draft.layout);
    layout.wear = Array(SLOT_COUNTS.wear).fill(null);
    FULL_METAL.forEach((code, i) => (layout.wear[i] = { code, quantity: 1 }));
    commit({ ...draft, layout });
    say("Full metal set in your wear slots.");
  };

  const share = async () => {
    if (!hasItems) return say("Add something to the kit first.");
    const url = `${window.location.origin}/custom?kit=${encodeKit(draft)}`;
    try {
      await navigator.clipboard.writeText(url);
      say("Link copied. Whoever opens it gets a copy of this build.");
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  const undo = () => {
    const prev = history.at(-1);
    if (!prev) return say("Nothing to undo.");
    setDraft(prev);
    setHistory((h) => h.slice(0, -1));
    setInCart(false);
  };

  const clear = () => {
    if (!hasItems) return;
    commit({ ...draft, layout: { wear: draft.layout.wear.map(() => null), main: draft.layout.main.map(() => null), belt: draft.layout.belt.map(() => null) } });
    say("Kit emptied. Undo brings it back.");
  };

  const addToCart = async () => {
    if (!quote?.ok) return;
    if (!product) return say("Custom kits aren't available to buy right now. Please try again later or ask in the Discord.");
    // The kit is saved against the player's Discord account, so the payment
    // can be matched back to it and /claim knows whose kit it is.
    if (!user) {
      if (loginEnabled === false) return say("Discord login is down right now. Please try again later.");
      window.location.href = discordLoginUrl("/custom");
      return;
    }
    setBusy(true);
    try {
      let gamertag = "";
      try {
        gamertag = localStorage.getItem("rustyspoons-gamertag") || "";
      } catch {
        // storage blocked
      }
      const res = await fetch("/api/custom-kit/checkouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft, gamertag }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.checkoutId) {
        say(data?.error || "Couldn't add the kit. Try again in a minute.");
        return;
      }
      // Kept in the cart only, so two different kits stay separate lines.
      const fields = { kit_checkout: String(data.checkoutId), kit_name: quote.name };
      addItem(product, 1, fields, isLifetime ? "onetime" : "recurring");
      setDonation(product.id, Number(data.price), fields);
      setInCart(true);
      say("Kit added to your cart.");
    } catch {
      say("Couldn't add the kit. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  /* ---------- Render ---------- */

  const renderSlot = (section: Section, index: number) => {
    const ref: SlotRef = `${section}:${index}`;
    const slot = draft.layout[section][index];
    const item = slot ? ITEM_MAP.get(slot.code) : null;
    const over = dragOver?.ref === ref;
    const state = over ? (dragOver!.bad ? "ring-2 ring-red-500/70 bg-red-500/10" : "ring-2 ring-[var(--primary)] bg-[var(--primary)]/10") : "";
    return (
      <li
        key={ref}
        className={`ks-slot ${item ? "is-filled" : ""} ${justPlaced === ref ? "is-new" : ""} ${dragFrom === ref ? "opacity-40" : ""} ${state}`}
        onDragOver={(e) => {
          e.preventDefault();
          const bad = dragFrom ? !!swapError(dragFrom, ref) : !!slot;
          if (dragOver?.ref !== ref || dragOver.bad !== bad) setDragOver({ ref, bad });
        }}
        onDragLeave={() => dragOver?.ref === ref && setDragOver(null)}
        onDrop={(e) => {
          e.preventDefault();
          dropOnSlot(ref, e.dataTransfer.getData("application/x-kit-item") || null);
        }}
      >
        {item && slot ? (
          <button
            type="button"
            draggable
            onDragStart={(e) => {
              setDragFrom(ref);
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", ref);
            }}
            onDragEnd={() => {
              setDragFrom(null);
              setDragOver(null);
            }}
            onClick={() => openItem(item.code, ref)}
            title={`${item.name} × ${num(slot.quantity)}`}
            aria-label={`${item.name} × ${num(slot.quantity)}. Change or remove`}
            className="absolute inset-0 flex items-center justify-center p-1.5"
          >
            <ItemIcon code={item.code} name={item.name} className="h-full w-full" />
            {slot.quantity > 1 && (
              <b className="absolute bottom-0.5 right-1 text-[11px] font-bold tabular-nums text-white [text-shadow:0_1px_2px_#000]">
                {slot.quantity >= 100_000 ? compact(slot.quantity) : num(slot.quantity)}
              </b>
            )}
          </button>
        ) : (
          <span className="sr-only">Empty {SECTION_LABELS[section]} slot</span>
        )}
      </li>
    );
  };

  const minProgress = Math.min(100, Math.round(((quote?.monthly || 0) / MIN_MONTHLY_PENCE) * 100));

  return (
    <div className="relative overflow-hidden">
      <style jsx global>{`
        .ks-slot {
          position: relative;
          aspect-ratio: 1;
          border-radius: 0.6rem;
          border: 1px solid #24242b;
          background: linear-gradient(180deg, #16161b, #101013);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.03);
          transition: border-color 160ms ease, background-color 160ms ease, transform 160ms ease;
        }
        .ks-slot.is-filled {
          border-color: #3a2a22;
          background: radial-gradient(circle at 50% 35%, rgba(255, 106, 61, 0.12), transparent 70%), #141418;
        }
        .ks-slot.is-filled:hover {
          border-color: var(--primary);
        }
        .ks-slot.is-new {
          animation: ks-pop 600ms ease;
        }
        @keyframes ks-pop {
          0% { transform: scale(0.85); border-color: var(--primary); }
          60% { transform: scale(1.06); }
          100% { transform: scale(1); }
        }
        .ks-seg button[aria-checked="true"] {
          border-color: var(--primary);
          background: rgba(255, 106, 61, 0.12);
          color: #fff;
        }
        .ks-scroll::-webkit-scrollbar { width: 6px; }
        .ks-scroll::-webkit-scrollbar-thumb { background: #2c2c34; border-radius: 99px; }
      `}</style>

      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-cover bg-center opacity-[0.12]" style={{ backgroundImage: "url('/rr1-harbour.webp')" }} />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-[#0a0a0c]/40 to-[#0a0a0c]" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[360px] w-[900px] -translate-x-1/2 rounded-full bg-[#ff6a3d]/[0.07] blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#a1a1aa] transition hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to RustySpoons
        </Link>

        <header className="mt-6">
          <p className="eyebrow">RR1 Custom Kits</p>
          <h1 className="font-display mt-4 text-[clamp(2.2rem,5.5vw,4rem)] font-extrabold uppercase leading-[0.95]">
            Build your <span className="display-accent">own kit.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-[#a6a6b0]">
            Pick exactly what you want, set how often you can claim it, and add it to your cart. Start from a ready-made
            kit or build from scratch.
          </p>
        </header>

        {/* Templates */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="group" aria-label="Start from a ready-made kit">
          {TEMPLATES.map((t) => {
            const q = quoteKit(templateDraft(t));
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => loadTemplate(t.id)}
                className="panel panel-hover group p-4 text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <b className="font-display text-base uppercase">{t.name}</b>
                  <span className="text-xs font-semibold text-[var(--primary)]">{money(q.monthly)}/mo</span>
                </div>
                <p className="mt-1.5 text-xs leading-5 text-[#8b8b96]">{t.blurb}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* Kit */}
          <section className="panel p-4 sm:p-5" aria-label="Your kit">
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex min-w-[200px] flex-1 flex-col gap-1.5">
                <span className="text-xs font-medium text-[#8b8b96]">Kit name</span>
                <input
                  type="text"
                  maxLength={40}
                  placeholder="My custom kit"
                  autoComplete="off"
                  spellCheck={false}
                  value={draft.name}
                  onChange={(e) => {
                    setDraft((d) => ({ ...d, name: e.target.value.slice(0, 40) }));
                    setInCart(false);
                  }}
                  className="h-10 rounded-lg border border-[#2c2c34] bg-[#0e0e11] px-3 text-sm text-white outline-none transition focus:border-[var(--primary)]"
                />
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "Full metal", icon: Shirt, onClick: fullMetal },
                  { label: "Share", icon: Link2, onClick: share },
                  { label: "Undo", icon: Undo2, onClick: undo },
                  { label: "Clear", icon: Trash2, onClick: clear, bad: true },
                ].map(({ label, icon: Icon, onClick, bad }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={onClick}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#2c2c34] bg-white/[0.03] px-3 text-xs font-semibold text-[#d4d4d8] transition hover:text-white ${bad ? "hover:border-red-500/60" : "hover:border-[var(--primary)]"}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {(
              [
                ["wear", "Wear", "grid-cols-7"],
                ["main", "Inventory", "grid-cols-6"],
                ["belt", "Belt", "grid-cols-6"],
              ] as const
            ).map(([section, label, cols]) => (
              <div key={section} className="mt-6">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8b8b96]">{label}</span>
                  <span className="text-[11px] tabular-nums text-[#6e6e78]">
                    {draft.layout[section].filter(Boolean).length}/{SLOT_COUNTS[section]}
                  </span>
                </div>
                <ul className={`grid ${cols} gap-1.5 sm:gap-2`}>{draft.layout[section].map((_, i) => renderSlot(section, i))}</ul>
              </div>
            ))}
            <p className="mt-4 text-xs text-[#6e6e78]">Click a slot to change it · drag to move · drag items from the list into a slot</p>
          </section>

          {/* Catalogue */}
          <section className="panel flex flex-col p-4 sm:p-5" aria-label="Items">
            <label className="flex h-10 items-center gap-2 rounded-lg border border-[#2c2c34] bg-[#0e0e11] px-3 transition focus-within:border-[var(--primary)]">
              <Search className="h-4 w-4 text-[#6e6e78]" />
              <input
                type="search"
                placeholder={`Search ${ITEMS.length} items...`}
                autoComplete="off"
                spellCheck={false}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-[#6e6e78]"
              />
            </label>

            <div className="scrollbar-hide -mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Categories">
              {(["All", ...CATEGORIES] as const).map((c) => {
                const Icon = CATEGORY_ICONS[c];
                const active = c === category;
                return (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(c)}
                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition ${active ? "border-[var(--primary)] bg-[var(--primary)]/15 text-white" : "border-white/10 bg-white/[0.03] text-[#a1a1aa] hover:text-white"}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {c}
                    <em className="not-italic text-[10px] text-[#6e6e78]">{c === "All" ? ITEMS.length : categoryCounts[c]}</em>
                  </button>
                );
              })}
            </div>

            <div className="ks-scroll mt-3 grid max-h-[640px] flex-1 grid-cols-3 content-start gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
              {filtered.length ? (
                filtered.map((item: KitItem) => {
                  const have = inKit.get(item.code);
                  return (
                    <button
                      key={item.code}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        setDragFrom(null);
                        e.dataTransfer.effectAllowed = "copy";
                        e.dataTransfer.setData("application/x-kit-item", item.code);
                      }}
                      onDragEnd={() => setDragOver(null)}
                      onClick={() => openItem(item.code, null)}
                      className={`relative flex flex-col items-center rounded-xl border p-2 text-center transition hover:-translate-y-0.5 hover:border-[var(--primary)] ${have ? "border-[var(--primary)]/50 bg-[var(--primary)]/[0.06]" : "border-[#24242b] bg-[#0e0e11]"}`}
                    >
                      {have && (
                        <span className="absolute right-1.5 top-1.5 rounded-full bg-[var(--primary)] px-1.5 text-[10px] font-bold text-[#120a07]">
                          ×{compact(have)}
                        </span>
                      )}
                      <ItemIcon code={item.code} name={item.name} className="h-14 w-14" />
                      <span className="mt-1.5 line-clamp-2 min-h-[2rem] text-[11px] font-medium leading-4 text-[#e4e4e7]">{item.name}</span>
                      <span className="mt-0.5 text-[11px] font-semibold text-[var(--accent)]">
                        {money(packPence(item))}
                        <small className="font-normal text-[#6e6e78]"> / {item.pack === 1 ? "each" : compact(item.pack)}</small>
                      </span>
                    </button>
                  );
                })
              ) : (
                <p className="col-span-full py-10 text-center text-sm text-[#6e6e78]">No items match &ldquo;{search}&rdquo;.</p>
              )}
            </div>
          </section>
        </div>

        {/* Checkout */}
        <section className="panel mt-5 grid gap-6 p-4 sm:p-5 lg:grid-cols-[1.2fr_1fr_1fr]" aria-label="Checkout">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8b8b96]">Your kit</span>
              <b className="text-xs font-medium text-[#d4d4d8]">
                {quote ? `${num(quote.lines.length)} item${quote.lines.length === 1 ? "" : "s"} · ${money(quote.subtotal)}` : "Empty"}
              </b>
            </div>
            {quote?.lines.length ? (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {quote.lines.slice(0, 24).map((line) => (
                  <li
                    key={line.code}
                    title={`${line.name} × ${num(line.quantity)} · ${money(line.pence)}`}
                    className="relative h-11 w-11 rounded-lg border border-[#24242b] bg-[#0e0e11] p-1"
                  >
                    <ItemIcon code={line.code} name={line.name} className="h-full w-full" />
                    <b className="absolute -bottom-1 -right-1 rounded bg-[#0a0a0c] px-1 text-[9px] font-bold text-white">{compact(line.quantity)}</b>
                  </li>
                ))}
                {quote.lines.length > 24 && (
                  <li className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#24242b] text-xs text-[#a1a1aa]">
                    +{quote.lines.length - 24}
                  </li>
                )}
              </ul>
            ) : (
              <p className="mt-3 flex items-center gap-2 text-sm text-[#6e6e78]">
                <Package className="h-4 w-4" /> Add items above to start your kit.
              </p>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#8b8b96]">
                <Clock className="h-3.5 w-3.5" /> Claim every
              </span>
              <div className="ks-seg mt-2 grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Claim cooldown">
                {COOLDOWNS.map((c) => (
                  <button
                    key={c.hours}
                    type="button"
                    role="radio"
                    aria-checked={c.hours === draft.cooldownHours}
                    onClick={() => commit({ ...draft, cooldownHours: c.hours })}
                    className="flex flex-col items-center rounded-lg border border-[#2c2c34] bg-white/[0.02] py-2 text-[#a1a1aa] transition hover:text-white"
                  >
                    <b className="text-sm">{c.hours}h</b>
                    <small className="text-[10px]">{c.multiplier === 1 ? "base" : `×${c.multiplier}`}</small>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#8b8b96]">
                <Package className="h-3.5 w-3.5" /> Pay
              </span>
              <div className="ks-seg mt-2 grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="How to pay">
                {(
                  [
                    ["monthly", "Monthly", `${money(quote?.monthly || 0)}/mo`],
                    ["lifetime", "Lifetime", money(quote?.lifetime || 0)],
                  ] as const
                ).map(([plan, label, price]) => (
                  <button
                    key={plan}
                    type="button"
                    role="radio"
                    aria-checked={draft.plan === plan}
                    onClick={() => commit({ ...draft, plan })}
                    className="flex flex-col items-center rounded-lg border border-[#2c2c34] bg-white/[0.02] py-2 text-[#a1a1aa] transition hover:text-white"
                  >
                    <b className="text-sm">{label}</b>
                    <small className="text-[10px]">{price}</small>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3">
            <div>
              <p className="font-display text-4xl font-extrabold tabular-nums text-white">
                {money(quote?.price || 0)}
                <small className="ml-1 text-sm font-medium text-[#8b8b96]">{isLifetime ? "one-time" : "/month"}</small>
              </p>
              <p className="mt-1 text-xs text-[#6e6e78]">
                {quote
                  ? `${money(quote.subtotal)} items × ${cooldown.multiplier} (${cooldown.hours}h)${isLifetime ? ` × ${LIFETIME_MULTIPLIER} lifetime` : ""}`
                  : "Pick items to see the price"}
              </p>
            </div>

            {error && hasItems ? (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">{error}</p>
            ) : !quote?.ok ? (
              <div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[#1f1f25]">
                  <span className="block h-full rounded-full bg-[var(--primary)] transition-all" style={{ width: `${minProgress}%` }} />
                </div>
                <p className="mt-1.5 text-xs text-[#8b8b96]">
                  {hasItems
                    ? `${money(quote?.short ?? MIN_MONTHLY_PENCE)} more to reach the ${money(MIN_MONTHLY_PENCE)} minimum`
                    : `Kits start at ${money(MIN_MONTHLY_PENCE)} a month`}
                </p>
              </div>
            ) : null}

            {inCart ? (
              <Link href="/cart" className="btn btn-primary w-full">
                <Check className="h-4 w-4" /> In your cart · View cart
              </Link>
            ) : (
              <button
                type="button"
                onClick={addToCart}
                disabled={!quote?.ok || busy || productLoading || productMissing}
                className="btn btn-primary w-full disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#120a07]/30 border-t-[#120a07]" />
                ) : (
                  <ShoppingBag className="h-4 w-4" />
                )}
                {productMissing ? "Custom kits not on sale yet" : productLoading ? "Loading store" : user ? "Add to cart" : "Log in with Discord to buy"}
              </button>
            )}
            <p className="text-[11px] text-[#6e6e78]">
              {isLifetime ? "Pay once, keep it for as long as RR1 runs." : "Renews monthly, cancel any time."}
            </p>
          </div>
        </section>
      </div>

      {/* Item modal */}
      {modal && modalItem && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={(e) => e.target === e.currentTarget && setModal(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ksModalTitle"
        >
          <div className="w-full max-w-md rounded-t-2xl border border-[#2c2c34] bg-[#111114] p-5 shadow-2xl sm:rounded-2xl">
            <header className="flex items-center gap-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#2c2c34] bg-[#0e0e11] p-1.5">
                <ItemIcon code={modalItem.code} name={modalItem.name} className="h-full w-full" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 id="ksModalTitle" className="font-display truncate text-lg font-bold">
                  {modalItem.name}
                </h3>
                <p className="text-xs text-[#8b8b96]">
                  {modalItem.category} · {money(packPence(modalItem))} per {modalItem.pack === 1 ? "item" : num(modalItem.pack)}
                </p>
              </div>
              <button type="button" onClick={() => setModal(null)} aria-label="Close" className="rounded-lg p-2 text-[#8b8b96] hover:bg-white/5 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </header>

            <label htmlFor="ksQty" className="mt-5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#8b8b96]">
              Amount
            </label>
            <div className="mt-2 flex items-center gap-2">
              {[-1, 1].map((dir) => (
                <button
                  key={dir}
                  type="button"
                  aria-label={dir < 0 ? "Less" : "More"}
                  onClick={() => {
                    const step = modalItem.pack > 1 ? modalItem.pack : 1;
                    setModal({ ...modal, qty: String(Math.min(MAX_QUANTITY, Math.max(1, modalQty + step * dir))) });
                  }}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#2c2c34] bg-white/[0.03] hover:border-[var(--primary)] ${dir > 0 ? "order-3" : ""}`}
                >
                  {dir < 0 ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </button>
              ))}
              <input
                id="ksQty"
                autoFocus
                onFocus={(e) => e.target.select()}
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_QUANTITY}
                step={1}
                value={modal.qty}
                onChange={(e) => setModal({ ...modal, qty: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    saveModal();
                  }
                }}
                className="order-2 h-11 w-full rounded-lg border border-[#2c2c34] bg-[#0e0e11] text-center text-lg font-bold tabular-nums text-white outline-none focus:border-[var(--primary)]"
              />
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {quickAmounts(modalItem).map((amount) => (
                <button
                  key={amount}
                  type="button"
                  aria-pressed={amount === modalQty}
                  onClick={() => setModal({ ...modal, qty: String(amount) })}
                  className={`h-8 rounded-lg border text-xs font-semibold transition ${amount === modalQty ? "border-[var(--primary)] bg-[var(--primary)]/15 text-white" : "border-[#2c2c34] text-[#a1a1aa] hover:text-white"}`}
                >
                  {compact(amount)}
                </button>
              ))}
            </div>

            {modalItem.slots.length > 1 && (
              <>
                <span className="mt-5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#8b8b96]">Goes in</span>
                <div className="ks-seg mt-2 grid grid-cols-2 gap-1.5" role="radiogroup">
                  {modalItem.slots.map((s) => (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={s === modal.group}
                      onClick={() => setModal({ ...modal, group: s })}
                      className="h-9 rounded-lg border border-[#2c2c34] text-sm font-medium text-[#a1a1aa] transition hover:text-white"
                    >
                      {SECTION_LABELS[s]}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div className="mt-5 flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2.5 text-sm">
              <span className="text-[#a1a1aa]">{modalQty ? `${num(modalQty)} × ${modalItem.name}` : "Pick an amount"}</span>
              <b className="text-[var(--accent)]">{modalValid ? money(linePence(modalItem, modalQty)) : money(0)}</b>
            </div>
            <p className="mt-1.5 text-[11px] text-[#6e6e78]">
              Before the cooldown multiplier. Lifetime is {LIFETIME_MULTIPLIER}× the monthly price.
            </p>

            <div className="mt-5 flex gap-2">
              {modal.from && (
                <button
                  type="button"
                  onClick={removeModal}
                  className="btn flex-1 border border-red-500/40 bg-red-500/10 text-red-200 hover:bg-red-500/20"
                >
                  <Trash2 className="h-4 w-4" /> Remove
                </button>
              )}
              <button type="button" onClick={saveModal} disabled={!modalValid} className="btn btn-primary flex-1 disabled:opacity-40">
                {modal.from ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {modal.from ? "Save" : "Add to kit"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4">
        {toast && (
          <p className="pointer-events-auto max-w-md rounded-xl border border-[#2c2c34] bg-[#15151a]/95 px-4 py-3 text-sm text-white shadow-2xl backdrop-blur">
            {toast.message}
          </p>
        )}
      </div>
    </div>
  );
}
