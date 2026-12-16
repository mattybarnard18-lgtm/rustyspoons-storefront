"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bomb,
  Check,
  Coffee,
  Crosshair,
  Flame,
  Gamepad2,
  Layers,
  LayoutGrid,
  Loader2,
  Minus,
  Package,
  Percent,
  Pill,
  Plus,
  Search,
  Settings2,
  Shirt,
  ShoppingBag,
  Sparkles,
  Swords,
  Terminal,
  Trash2,
  X,
} from "lucide-react";

import { useCart } from "@/hooks/use-cart";
import { useCategories, useProduct, useProducts } from "@/hooks/use-api";
import { discordLoginUrl, discordDisplayName, useDiscordUser } from "@/hooks/use-discord-user";
import { DiscordIcon } from "@/components/auth/discord-login";
import { ProductCard } from "@/components/product/product-card";
import { CATEGORIES, ITEM_MAP, MAX_QUANTITY, cleanName, itemImage, quickAmounts, type Category, type KitItem } from "@/lib/custom-kit";
import {
  BUNDLES,
  ITEM_STORE_PRODUCT_SLUG,
  MIN_ORDER_PENCE,
  POPULAR,
  STORE_ITEMS,
  VOLUME_DISCOUNTS,
  bundleLines,
  quoteOrder,
  storeLinePence,
  storePackPence,
  type StoreLine,
} from "@/lib/item-store";

const BASKET_KEY = "rustyspoons-item-store-basket";
const GAMERTAG_KEY = "rustyspoons-gamertag";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const money = (pence: number) => gbp.format(pence / 100);
const num = (n: number) => n.toLocaleString("en-GB");
const compact = (n: number) =>
  n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${+(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}K` : String(n);

const CATEGORY_ICONS: Record<Category | "All" | "Popular", React.ComponentType<{ className?: string }>> = {
  All: Sparkles,
  Popular: Flame,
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

type Filter = Category | "All" | "Popular";
type Sort = "popular" | "price-asc" | "price-desc" | "name";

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

/** Merges lines into the basket, keeping the order items were first added. */
function mergeLines(basket: StoreLine[], add: StoreLine[]) {
  const next = basket.map((l) => ({ ...l }));
  for (const line of add) {
    const found = next.find((l) => l.code === line.code);
    if (found) found.quantity = Math.min(MAX_QUANTITY, found.quantity + line.quantity);
    else next.push({ code: line.code, quantity: Math.min(MAX_QUANTITY, line.quantity) });
  }
  return next;
}

export default function ItemStorePage() {
  const router = useRouter();
  const addToCart = useCart((s) => s.addItem);
  const setDonation = useCart((s) => s.updateDonationAmount);
  const { user, loginEnabled, isLoading: userLoading } = useDiscordUser();
  const { data: product, isLoading: productLoading, isError: productMissing } = useProduct(ITEM_STORE_PRODUCT_SLUG, true);

  const [basket, setBasket] = useState<StoreLine[]>([]);
  const [gamertag, setGamertag] = useState("");
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState<Filter>("All");
  const [sort, setSort] = useState<Sort>("popular");
  const [search, setSearch] = useState("");
  const [flash, setFlash] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [basketOpen, setBasketOpen] = useState(false);

  // Restore the basket and gamertag.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(BASKET_KEY) || "[]");
      if (Array.isArray(saved))
        setBasket(
          saved
            .filter((l) => ITEM_MAP.has(l?.code) && Number.isSafeInteger(l?.quantity) && l.quantity > 0)
            .map((l) => ({ code: l.code, quantity: Math.min(MAX_QUANTITY, l.quantity) }))
        );
      setGamertag(localStorage.getItem(GAMERTAG_KEY) || "");
    } catch {
      // ignore broken saved data
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(BASKET_KEY, JSON.stringify(basket));
  }, [basket, ready]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 650);
    return () => clearTimeout(t);
  }, [flash]);

  const quote = useMemo(() => {
    if (!basket.length) return null;
    try {
      return quoteOrder(basket);
    } catch {
      return null;
    }
  }, [basket]);

  const inBasket = useMemo(() => new Map(basket.map((l) => [l.code, l.quantity])), [basket]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = STORE_ITEMS.filter(
      (item) =>
        (filter === "All" || (filter === "Popular" ? POPULAR.has(item.code) : item.category === filter)) &&
        (!q || item.name.toLowerCase().includes(q) || item.code.includes(q) || item.category.toLowerCase().includes(q))
    );
    if (sort === "price-asc") return [...list].sort((a, b) => storePackPence(a) - storePackPence(b));
    if (sort === "price-desc") return [...list].sort((a, b) => storePackPence(b) - storePackPence(a));
    if (sort === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [filter, search, sort]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: STORE_ITEMS.length, Popular: POPULAR.size };
    for (const item of STORE_ITEMS) c[item.category] = (c[item.category] || 0) + 1;
    return c;
  }, []);

  // The store's own Tip4Serv items (like kit timer resets) still sell as normal products.
  const { data: categories } = useCategories();
  const itemCategory = categories?.categories.find((c) => `${c.slug} ${c.name}`.toLowerCase().includes("item"));
  const { data: specials } = useProducts(
    { maxPage: 50, onlyEnabled: true, category: itemCategory?.id },
    { enabled: itemCategory !== undefined }
  );
  const specialList = (specials?.products ?? []).filter((p) => p.slug !== ITEM_STORE_PRODUCT_SLUG);

  /* ---------- Basket actions ---------- */

  const add = (item: KitItem, quantity: number) => {
    setBasket((b) => mergeLines(b, [{ code: item.code, quantity }]));
    setFlash(item.code);
    setError(null);
    setToast(`Added ${compact(quantity)} ${item.name}`);
  };

  const setQty = (code: string, quantity: number) => {
    setError(null);
    setBasket((b) =>
      quantity <= 0
        ? b.filter((l) => l.code !== code)
        : b.map((l) => (l.code === code ? { ...l, quantity: Math.min(MAX_QUANTITY, quantity) } : l))
    );
  };

  const addBundle = (id: string) => {
    const bundle = BUNDLES.find((b) => b.id === id);
    if (!bundle) return;
    setBasket((b) => mergeLines(b, bundleLines(bundle)));
    setError(null);
    setToast(`${bundle.name} added to your basket`);
  };

  const step = (item: KitItem) => item.pack;

  const checkout = async () => {
    setError(null);
    if (!quote?.ok) return;
    if (!user) {
      window.location.href = discordLoginUrl("/item-store");
      return;
    }
    const tag = cleanName(gamertag).slice(0, 64);
    if (tag.length < 2) {
      setError("Enter the gamertag you play on, so /claim knows who to send it to.");
      return;
    }
    if (!product) {
      setError("Item Store checkout isn't open yet. Please try again later or ask in the Discord.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/item-store/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: basket, gamertag: tag }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.code) {
        setError(data?.error || "Couldn't start your order. Try again in a minute.");
        return;
      }
      localStorage.setItem(GAMERTAG_KEY, tag);
      // These names must match the custom field set up on the Tip4Serv product.
      const fields = { order_code: data.code };
      addToCart(product, 1, fields);
      setDonation(product.id, Number(data.total), fields);
      setBasket([]);
      router.push("/cart");
    } catch {
      setError("Couldn't start your order. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const itemCount = basket.length;
  const topDiscount = VOLUME_DISCOUNTS[0].percent;
  const progressTarget = quote?.nextDiscount ? quote.subtotal + quote.nextDiscount.needPence : null;

  /* ---------- Render pieces ---------- */

  const basketPanel = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <h2 className="font-display flex items-center gap-2 text-lg font-extrabold uppercase">
          <ShoppingBag className="h-5 w-5 text-[var(--primary)]" /> Your loot
          {itemCount > 0 && <span className="rounded-full bg-[var(--primary)]/15 px-2 py-0.5 text-xs text-[var(--primary)]">{itemCount}</span>}
        </h2>
        {itemCount > 0 && (
          <button
            type="button"
            onClick={() => setBasket([])}
            className="inline-flex items-center gap-1 text-xs text-[#8b8b96] transition hover:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear
          </button>
        )}
      </div>

      {itemCount === 0 ? (
        <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#2c2c34] px-4 py-10 text-center">
          <Package className="h-8 w-8 text-[#3a3a44]" />
          <p className="mt-3 text-sm font-semibold text-white">Your basket is empty</p>
          <p className="mt-1 text-xs text-[#8b8b96]">Add items or grab a bundle to get started.</p>
        </div>
      ) : (
        <ul className="is-scroll -mr-1 mt-4 max-h-[340px] space-y-2 overflow-y-auto pr-1">
          {basket.map((line) => {
            const item = ITEM_MAP.get(line.code)!;
            return (
              <li key={line.code} className="flex items-center gap-3 rounded-xl border border-[#24242b] bg-[#0e0e11] p-2">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#16161b]">
                  <ItemIcon code={item.code} name={item.name} className="h-9 w-9" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{item.name}</p>
                  <div className="mt-1 flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Fewer ${item.name}`}
                      onClick={() => setQty(item.code, line.quantity - step(item))}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-[#2c2c34] text-[#a1a1aa] transition hover:border-[var(--primary)] hover:text-white"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={MAX_QUANTITY}
                      aria-label={`${item.name} amount`}
                      value={line.quantity}
                      onChange={(e) => {
                        const v = Math.floor(Number(e.target.value));
                        if (Number.isFinite(v) && v > 0) setQty(item.code, v);
                      }}
                      className="h-6 w-20 rounded-md border border-[#2c2c34] bg-transparent px-1.5 text-center text-xs tabular-nums text-white outline-none focus:border-[var(--primary)]"
                    />
                    <button
                      type="button"
                      aria-label={`More ${item.name}`}
                      onClick={() => setQty(item.code, line.quantity + step(item))}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-[#2c2c34] text-[#a1a1aa] transition hover:border-[var(--primary)] hover:text-white"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-sm font-bold tabular-nums text-white">{money(storeLinePence(item, line.quantity))}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => setQty(item.code, 0)}
                    className="text-[#6e6e78] transition hover:text-red-400"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Bulk discount progress */}
      <div className="mt-4 rounded-xl border border-[#24242b] bg-[#0e0e11] p-3">
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-white">
            <Percent className="h-3.5 w-3.5 text-[var(--accent)]" />
            {quote?.discountPercent ? `${quote.discountPercent}% bulk discount unlocked` : "Bulk discounts"}
          </span>
          <span className="text-[#8b8b96]">
            {quote?.nextDiscount
              ? `${money(quote.nextDiscount.needPence)} more for ${quote.nextDiscount.percent}% off`
              : quote
                ? "Max discount 🔥"
                : `Up to ${topDiscount}% off`}
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#1f1f25]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] transition-[width] duration-500"
            style={{ width: `${quote ? (progressTarget ? Math.min(100, (quote.subtotal / progressTarget) * 100) : 100) : 0}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-[#6e6e78]">
          {[...VOLUME_DISCOUNTS].reverse().map((d) => (
            <span key={d.percent} className={quote && quote.subtotal >= d.fromPence ? "text-[var(--accent)]" : ""}>
              {money(d.fromPence)}+ · {d.percent}%
            </span>
          ))}
        </div>
      </div>

      <dl className="mt-4 space-y-1.5 text-sm">
        <div className="flex justify-between text-[#a6a6b0]">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{money(quote?.subtotal ?? 0)}</dd>
        </div>
        {quote && quote.discount > 0 && (
          <div className="flex justify-between text-[var(--green)]">
            <dt>Bulk discount ({quote.discountPercent}%)</dt>
            <dd className="tabular-nums">−{money(quote.discount)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between border-t border-[#24242b] pt-2">
          <dt className="font-semibold text-white">Total</dt>
          <dd className="font-display text-2xl font-extrabold tabular-nums text-white">{money(quote?.total ?? 0)}</dd>
        </div>
      </dl>

      <label className="mt-4 flex flex-col gap-1.5">
        <span className="flex items-center gap-1.5 text-xs font-medium text-[#8b8b96]">
          <Gamepad2 className="h-3.5 w-3.5" /> Deliver to gamertag
        </span>
        <input
          type="text"
          maxLength={64}
          placeholder="Your in-game name"
          autoComplete="off"
          spellCheck={false}
          value={gamertag}
          onChange={(e) => setGamertag(e.target.value)}
          className="h-10 rounded-lg border border-[#2c2c34] bg-[#0e0e11] px-3 text-sm text-white outline-none transition focus:border-[var(--primary)]"
        />
      </label>

      {quote && !quote.ok && (
        <p className="mt-3 text-xs text-[var(--accent)]">
          The smallest order is {money(MIN_ORDER_PENCE)}. Add {money(quote.short)} more.
        </p>
      )}
      {error && <p className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>}

      <button
        type="button"
        onClick={checkout}
        disabled={!quote?.ok || busy || productLoading || (!!user && productMissing) || userLoading}
        className="btn btn-primary mt-4 h-12 w-full text-sm disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Starting checkout
          </>
        ) : !user && !userLoading ? (
          <>
            <DiscordIcon size={16} /> {loginEnabled ? "Log in with Discord to check out" : "Discord login unavailable"}
          </>
        ) : productMissing ? (
          "Item Store checkout opens soon"
        ) : (
          <>
            Checkout {quote ? money(quote.total) : ""} <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
      <p className="mt-2 text-center text-[11px] leading-4 text-[#6e6e78]">
        {user ? (
          <>
            Linked to <span className="text-[#a6a6b0]">{discordDisplayName(user)}</span> on Discord. Claim it with{" "}
            <code className="text-white">/claim</code> once you&apos;ve paid.
          </>
        ) : (
          <>Your Discord account is how /claim knows the items are yours.</>
        )}
      </p>
    </div>
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0a0a0c] text-white">
      <style>{`
        .is-card { transition: border-color 160ms ease, transform 160ms ease, background-color 160ms ease; }
        .is-card:hover { border-color: #3a2a22; transform: translateY(-2px); }
        .is-card.is-flash { animation: is-pop 650ms ease; }
        @keyframes is-pop {
          0% { border-color: var(--primary); box-shadow: 0 0 0 0 rgba(255,106,61,.5); }
          100% { box-shadow: 0 0 0 14px rgba(255,106,61,0); }
        }
        .is-scroll::-webkit-scrollbar { width: 6px; }
        .is-scroll::-webkit-scrollbar-thumb { background: #2c2c34; border-radius: 99px; }
        input[type=number]::-webkit-inner-spin-button, input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
      `}</style>

      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-cover bg-center opacity-[0.14]" style={{ backgroundImage: "url('/rr1-lighthouse.webp')" }} />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-[#0a0a0c]/30 to-[#0a0a0c]" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[380px] w-[1000px] -translate-x-1/2 rounded-full bg-[#ff6a3d]/[0.08] blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 pb-32 pt-24 sm:px-6 lg:px-8 lg:pb-20">
        {/* Hero */}
        <header className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p className="eyebrow">RR1 Item Store</p>
            <h1 className="font-display mt-4 text-[clamp(2.4rem,6vw,4.5rem)] font-extrabold uppercase leading-[0.92]">
              Any item. Any amount.
              <br />
              <span className="display-accent">Claimed in seconds.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[#a6a6b0]">
              Every item from the kit builder, sold one-off. Load up on boom, guns and resources, pay once, then type{" "}
              <code className="rounded bg-white/[0.06] px-1.5 py-0.5 text-white">/claim</code> in our Discord while
              you&apos;re on the server.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {[
                { icon: Package, text: `${STORE_ITEMS.length} items` },
                { icon: Percent, text: `Up to ${topDiscount}% bulk discount` },
                { icon: Terminal, text: "Delivered with /claim" },
              ].map(({ icon: Icon, text }) => (
                <span key={text} className="chip inline-flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5 text-[var(--primary)]" /> {text}
                </span>
              ))}
            </div>
          </div>

          <ol className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {[
              { n: "01", title: "Pick your loot", text: "Any amount of any item, or a ready-made bundle." },
              { n: "02", title: "Check out", text: "Log in with Discord and pay securely through Tip4Serv." },
              { n: "03", title: "Type /claim", text: "Join the server, run /claim in Discord. It lands in your inventory." },
            ].map((s) => (
              <li key={s.n} className="panel flex gap-3 p-3.5">
                <span className="font-display text-xl font-extrabold text-[var(--primary)]">{s.n}</span>
                <div>
                  <p className="text-sm font-bold text-white">{s.title}</p>
                  <p className="text-xs leading-5 text-[#8b8b96]">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </header>

        {/* Bundles */}
        <section className="mt-12" aria-labelledby="bundles-title">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="bundles-title" className="font-display text-2xl font-extrabold uppercase">
                Quick <span className="display-accent">bundles</span>
              </h2>
              <p className="mt-1 text-sm text-[#8b8b96]">One click fills your basket. Tweak the amounts after.</p>
            </div>
          </div>
          <div className="scrollbar-hide -mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
            {BUNDLES.map((bundle) => {
              const q = quoteOrder(bundleLines(bundle));
              return (
                <article key={bundle.id} className="panel group flex min-w-[260px] snap-start flex-col p-4 sm:min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-extrabold uppercase">{bundle.name}</h3>
                      <p className="mt-0.5 text-xs text-[#8b8b96]">{bundle.blurb}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-lg font-extrabold text-white">{money(q.total)}</p>
                      {q.discount > 0 && <p className="text-[10px] text-[#6e6e78] line-through">{money(q.subtotal)}</p>}
                    </div>
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {q.lines.slice(0, 8).map((l) => (
                      <li key={l.code} title={`${num(l.quantity)}× ${l.name}`} className="relative flex h-11 w-11 items-center justify-center rounded-lg border border-[#24242b] bg-[#0e0e11]">
                        <ItemIcon code={l.code} name={l.name} className="h-8 w-8" />
                        <span className="absolute -bottom-1 -right-1 rounded bg-[#1f1f25] px-1 text-[9px] font-bold tabular-nums text-white">
                          {compact(l.quantity)}
                        </span>
                      </li>
                    ))}
                    {q.lines.length > 8 && (
                      <li className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#24242b] text-xs text-[#8b8b96]">
                        +{q.lines.length - 8}
                      </li>
                    )}
                  </ul>
                  <button
                    type="button"
                    onClick={() => addBundle(bundle.id)}
                    className="mt-4 inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#2c2c34] bg-white/[0.03] text-xs font-semibold text-[#d4d4d8] transition hover:border-[var(--primary)] hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add bundle
                    {q.discountPercent > 0 && <span className="text-[var(--green)]">· {q.discountPercent}% off</span>}
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* Store */}
        <div className="mt-12 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section aria-label="Items">
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-[#2c2c34] bg-[#0e0e11] px-3 transition focus-within:border-[var(--primary)]">
                <Search className="h-4 w-4 text-[#6e6e78]" />
                <input
                  type="search"
                  placeholder={`Search ${STORE_ITEMS.length} items…`}
                  autoComplete="off"
                  spellCheck={false}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-[#6e6e78]"
                />
              </label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                aria-label="Sort items"
                className="h-11 rounded-xl border border-[#2c2c34] bg-[#0e0e11] px-3 text-sm text-white outline-none focus:border-[var(--primary)]"
              >
                <option value="popular">Popular first</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>

            <div className="scrollbar-hide -mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Categories">
              {(["All", "Popular", ...CATEGORIES] as const).map((c) => {
                const Icon = CATEGORY_ICONS[c];
                const active = c === filter;
                return (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(c)}
                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition ${active ? "border-[var(--primary)] bg-[var(--primary)]/15 text-white" : "border-white/10 bg-white/[0.03] text-[#a1a1aa] hover:text-white"}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {c}
                    <em className="not-italic text-[10px] text-[#6e6e78]">{counts[c] ?? 0}</em>
                  </button>
                );
              })}
            </div>

            {filtered.length ? (
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {filtered.map((item) => {
                  const have = inBasket.get(item.code);
                  return (
                    <li
                      key={item.code}
                      className={`is-card relative flex flex-col rounded-2xl border p-3 ${have ? "border-[var(--primary)]/50 bg-[var(--primary)]/[0.05]" : "border-[#1f1f25] bg-[#111114]"} ${flash === item.code ? "is-flash" : ""}`}
                    >
                      {POPULAR.has(item.code) && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-[var(--primary)]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[var(--primary)]">
                          <Flame className="h-2.5 w-2.5" /> Hot
                        </span>
                      )}
                      {have && (
                        <span className="absolute right-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-[var(--green)]/15 px-1.5 py-0.5 text-[9px] font-bold tabular-nums text-[var(--green)]">
                          <Check className="h-2.5 w-2.5" /> {compact(have)}
                        </span>
                      )}
                      <div className="flex h-20 items-center justify-center rounded-xl bg-[radial-gradient(circle_at_50%_40%,rgba(255,106,61,0.10),transparent_70%)] sm:h-24">
                        <ItemIcon code={item.code} name={item.name} className="h-16 w-16 sm:h-20 sm:w-20" />
                      </div>
                      <p className="mt-2 line-clamp-1 text-sm font-semibold text-white" title={item.name}>
                        {item.name}
                      </p>
                      <p className="text-xs text-[#8b8b96]">
                        <span className="font-bold text-white">{money(storePackPence(item))}</span>
                        {item.pack > 1 ? ` / ${compact(item.pack)}` : " each"}
                      </p>
                      <div className="mt-2.5 grid grid-cols-2 gap-1">
                        {quickAmounts(item).map((amount) => (
                          <button
                            key={amount}
                            type="button"
                            onClick={() => add(item, amount)}
                            aria-label={`Add ${num(amount)} ${item.name}`}
                            className="h-7 rounded-md border border-[#2c2c34] bg-white/[0.03] text-[11px] font-semibold tabular-nums text-[#d4d4d8] transition hover:border-[var(--primary)] hover:bg-[var(--primary)]/10 hover:text-white"
                          >
                            +{compact(amount)}
                          </button>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-[#2c2c34] p-10 text-center">
                <p className="font-semibold text-white">No items match “{search}”</p>
                <button type="button" onClick={() => { setSearch(""); setFilter("All"); }} className="mt-2 text-sm text-[var(--primary)] hover:underline">
                  Show all items
                </button>
              </div>
            )}
          </section>

          {/* Basket (desktop) */}
          <aside id="basket" className="hidden lg:block">
            <div className="panel sticky top-24 p-5">{basketPanel}</div>
          </aside>
        </div>

        {/* Specials from Tip4Serv */}
        {specialList.length > 0 && (
          <section className="mt-16" aria-labelledby="specials-title">
            <h2 id="specials-title" className="font-display text-2xl font-extrabold uppercase">
              Store <span className="display-accent">specials</span>
            </h2>
            <p className="mt-1 text-sm text-[#8b8b96]">Packs and extras sold as their own products.</p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {specialList.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* FAQ */}
        <section className="mt-16 grid gap-3 md:grid-cols-2" aria-label="Delivery questions">
          {[
            ["How do I get my items?", "Join the server, then type /claim in the RustySpoons Discord. The bot checks you're online and gives everything straight to your inventory."],
            ["What if I'm offline or the server is down?", "Nothing is used up. Your order stays ready until it's delivered, so just /claim again once you're on."],
            ["Can I split it or claim later?", "Each order is delivered once, whenever you want. Run /kits to see every order waiting for you, and /claim order:<number> to claim just one."],
            ["Make room first", "Big orders are a lot of stacks. Empty your inventory before you claim. Anything that doesn't fit drops at your feet."],
          ].map(([q, a]) => (
            <div key={q} className="panel p-4">
              <p className="font-semibold text-white">{q}</p>
              <p className="mt-1 text-sm leading-6 text-[#8b8b96]">{a}</p>
            </div>
          ))}
        </section>

        <p className="mt-8 text-center text-xs text-[#6e6e78]">
          Want it every day instead? <Link href="/custom" className="text-[var(--primary)] hover:underline">Build a custom kit</Link> with the same items and a claim cooldown.
        </p>
      </div>

      {/* Basket (mobile) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#24242b] bg-[#0a0a0c]/95 p-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setBasketOpen(true)}
          className="btn btn-primary h-12 w-full justify-between px-4 text-sm"
        >
          <span className="inline-flex items-center gap-2">
            <ShoppingBag className="h-4 w-4" /> {itemCount ? `${itemCount} item${itemCount === 1 ? "" : "s"}` : "Basket"}
            {quote?.discountPercent ? <span className="rounded bg-black/20 px-1.5 text-xs">−{quote.discountPercent}%</span> : null}
          </span>
          <span className="tabular-nums">{money(quote?.total ?? 0)}</span>
        </button>
      </div>
      {basketOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Your basket">
          <button type="button" aria-label="Close basket" onClick={() => setBasketOpen(false)} className="absolute inset-0 bg-black/70" />
          <div className="absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-2xl border-t border-[#2c2c34] bg-[#111114] px-5 pb-5 pt-12">
            <button
              type="button"
              onClick={() => setBasketOpen(false)}
              aria-label="Close basket"
              className="absolute right-4 top-3.5 flex items-center gap-1 text-xs text-[#8b8b96] hover:text-white"
            >
              Close <X className="h-5 w-5" />
            </button>
            {basketPanel}
          </div>
        </div>
      )}

      {toast && !basketOpen && (
        <div role="status" className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#2c2c34] bg-[#15151a] px-4 py-2 text-sm text-white shadow-xl lg:bottom-6">
          <Check className="mr-1.5 inline h-4 w-4 text-[var(--green)]" />
          {toast}
        </div>
      )}
    </div>
  );
}
