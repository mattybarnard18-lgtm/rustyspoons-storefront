'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCart } from '@/hooks/use-cart';
import { useProduct } from '@/hooks/use-api';
import { discordLoginUrl, useDiscordUser } from '@/hooks/use-discord-user';
import { DiscordIcon } from '@/components/auth/discord-login';
import { PRIZE_SPIN_TIERS, MAX_SPINS_PER_ORDER } from '@/lib/prize-spin-tiers';
import { PRIZE_SPINS_PRODUCT_SLUG } from '@/lib/checkout-products';
import { cleanName } from '@/lib/custom-kit';
import {
  Sparkles,
  Volume2,
  VolumeX,
  Minus,
  Plus,
  Lock,
  Trophy,
  Zap,
  Infinity as InfinityIcon,
  Ticket,
  Play,
  X,
  Crown,
  Loader2,
  Package,
  Gamepad2,
  ShoppingCart,
} from 'lucide-react';

type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

type Prize = {
  id: string;
  name: string;
  rarity: Rarity;
  standardOdds: number;
  boostedOdds: number;
  tier: number;
  kitType: 'lifetime' | 'one_time' | null;
  productId: number | null;
  image: string | null;
};

type PrizeSpinsResponse = {
  enabled: boolean;
  boostedSpinsPerWipe: number;
  nextWipe: string | null;
  prizes: Prize[];
};

const TIERS = PRIZE_SPIN_TIERS;
const GAMERTAG_KEY = 'rustyspoons-gamertag';

type WinMethod = 'items' | 'role' | 'staff';

type MyWin = {
  code: string;
  prizeId: string;
  method: WinMethod;
  status: string;
  boosted: boolean;
  wonAt: string;
  test: boolean;
};

type MySpins = {
  user: { id: string } | null;
  spins?: Record<string, number>;
  boostedLeft?: number;
  pendingCheckouts?: number;
  heldForReview?: number;
  wins?: MyWin[];
};

type LastWin = { demo: true } | { demo: false; code: string; method: WinMethod };

const WIN_STATUS: Record<string, string> = {
  pending: 'Ready · /claim',
  failed: 'Ready · /claim',
  processing: 'Delivering',
  staff: 'Ticket with staff',
  delivered: 'Delivered',
  revoked: 'Refunded',
};

function claimHint(method: WinMethod) {
  if (method === 'items') return 'Join the server, then run /claim in our Discord and it lands in your inventory.';
  if (method === 'role') return 'Run /claim in our Discord and the kit role is added to your account for good.';
  return 'Run /claim in our Discord, screenshot the reply with your win code and open a ticket. Staff will hand it out.';
}

function formatPrice(value: number) {
  return `£${Number.isInteger(value) ? value : value.toFixed(2)}`;
}

const RARITIES: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

const RARITY_STYLE: Record<
  Rarity,
  { label: string; text: string; border: string; bar: string; glow: string; bg: string }
> = {
  common: {
    label: 'Common',
    text: 'text-stone-300',
    border: 'border-stone-500/40',
    bar: 'bg-stone-400',
    glow: 'shadow-[0_0_30px_rgba(168,162,158,0.25)]',
    bg: 'from-stone-500/10',
  },
  uncommon: {
    label: 'Uncommon',
    text: 'text-emerald-400',
    border: 'border-emerald-500/40',
    bar: 'bg-emerald-400',
    glow: 'shadow-[0_0_30px_rgba(52,211,153,0.3)]',
    bg: 'from-emerald-500/10',
  },
  rare: {
    label: 'Rare',
    text: 'text-sky-400',
    border: 'border-sky-500/50',
    bar: 'bg-sky-400',
    glow: 'shadow-[0_0_30px_rgba(56,189,248,0.35)]',
    bg: 'from-sky-500/10',
  },
  epic: {
    label: 'Epic',
    text: 'text-fuchsia-400',
    border: 'border-fuchsia-500/50',
    bar: 'bg-fuchsia-400',
    glow: 'shadow-[0_0_35px_rgba(232,121,249,0.4)]',
    bg: 'from-fuchsia-500/15',
  },
  legendary: {
    label: 'Legendary',
    text: 'text-amber-300',
    border: 'border-amber-400/70',
    bar: 'bg-amber-400',
    glow: 'shadow-[0_0_45px_rgba(251,191,36,0.5)]',
    bg: 'from-amber-500/20',
  },
};

// Reel geometry
const TILE = 150;
const GAP = 12;
const STEP = TILE + GAP;
const REEL_LENGTH = 64;
const WIN_INDEX = 54;
const SPIN_MS = 6500;

function kitLabel(prize: Prize) {
  if (prize.kitType === 'lifetime') return 'Lifetime';
  if (prize.kitType === 'one_time') return 'One-time';
  return 'Item';
}

function displayName(prize: Prize) {
  return prize.name.replace(/\s*-\s*(LIFETIME|ONE-TIME)$/i, '').replace(/\s+/g, ' ').trim();
}

function formatOdds(value: number) {
  return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
}

function pickWeighted(prizes: Prize[], key: 'standardOdds' | 'boostedOdds') {
  const total = prizes.reduce((sum, p) => sum + p[key], 0);
  let roll = Math.random() * total;
  for (const prize of prizes) {
    roll -= prize[key];
    if (roll <= 0) return prize;
  }
  return prizes[prizes.length - 1];
}

function buildReel(prizes: Prize[], winner?: Prize) {
  const reel: Prize[] = [];
  if (!prizes.length) return reel;
  for (let i = 0; i < REEL_LENGTH; i++) {
    reel.push(prizes[Math.floor(Math.random() * prizes.length)]);
  }
  if (winner) reel[WIN_INDEX] = winner;
  return reel;
}

function useCountdown(target: string | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  if (!target) return null;
  const diff = Math.max(0, new Date(target).getTime() - now);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  return `${days}d ${hours}h ${mins}m`;
}

function playWinSound(rarity: Rarity) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const notes =
      rarity === 'legendary' || rarity === 'epic' ? [523, 659, 784, 1047] : [523, 659, 784];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.11;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.4);
    });
    setTimeout(() => ctx.close(), 1500);
  } catch {
    // Audio not available
  }
}

function PrizeArt({ prize, size }: { prize: Prize; size: number }) {
  if (prize.image) {
    return (
      <Image
        src={prize.image}
        alt=""
        width={size}
        height={size}
        className="h-full w-full object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.6)]"
      />
    );
  }
  return <Crown className={RARITY_STYLE[prize.rarity].text} size={size / 2} />;
}

function KitBadge({ prize }: { prize: Prize }) {
  const lifetime = prize.kitType === 'lifetime';
  const item = prize.kitType === null;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[8px] font-black uppercase tracking-wider ${
        lifetime
          ? 'bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/40'
          : item
            ? 'bg-orange-500/10 text-orange-300 ring-1 ring-orange-500/30'
            : 'bg-white/[0.06] text-white/60 ring-1 ring-white/10'
      }`}
    >
      {lifetime ? <InfinityIcon size={10} /> : item ? <Package size={10} /> : <Ticket size={10} />}
      {kitLabel(prize)}
    </span>
  );
}

function ReelTile({ prize, highlight }: { prize: Prize; highlight?: boolean }) {
  const style = RARITY_STYLE[prize.rarity];
  return (
    <div
      style={{ width: TILE, minWidth: TILE }}
      className={`relative flex h-[178px] flex-col overflow-hidden rounded-xl border bg-gradient-to-b ${style.bg} to-[#0b0908] ${style.border} transition-all duration-500 ${
        highlight ? `scale-105 ${style.glow}` : ''
      }`}
    >
      <div className="flex justify-end p-2">
        <KitBadge prize={prize} />
      </div>
      <div className="relative mx-auto flex h-[78px] w-[96px] items-center justify-center">
        <PrizeArt prize={prize} size={96} />
      </div>
      <div className="mt-auto px-2 pb-3 text-center">
        <div className="truncate text-[11px] font-black uppercase text-white/90">
          {displayName(prize)}
        </div>
        <div className={`mt-1 text-[9px] font-black uppercase tracking-[0.2em] ${style.text}`}>
          {style.label}
        </div>
      </div>
      <div className={`absolute inset-x-0 bottom-0 h-1 ${style.bar}`} />
    </div>
  );
}

export default function PrizeSpinsPage() {
  const [selectedTier, setSelectedTier] = useState(2);
  const [quantity, setQuantity] = useState(1);
  const [sound, setSound] = useState(true);
  const [oddsView, setOddsView] = useState<'standard' | 'boosted'>('boosted');
  const [spinReel, setSpinReel] = useState<{
    items: Prize[];
    index: number;
    jitter: number;
    animating: boolean;
  } | null>(null);
  const [viewportWidth, setViewportWidth] = useState(1200);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<Prize | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [history, setHistory] = useState<{ prize: Prize; at: number; boosted: boolean }[]>([]);
  const [demoSpinsThisWipe, setDemoSpinsThisWipe] = useState(0);
  const [gamertag, setGamertag] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastWin, setLastWin] = useState<LastWin>({ demo: true });
  const router = useRouter();
  const queryClient = useQueryClient();
  const addToCart = useCart((s) => s.addItem);
  const setDonation = useCart((s) => s.updateDonationAmount);
  const { user, loginEnabled, isLoading: userLoading } = useDiscordUser();
  const { data: spinProduct } = useProduct(PRIZE_SPINS_PRODUCT_SLUG, true);
  const viewportRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data, isLoading, isError } = useQuery<PrizeSpinsResponse>({
    queryKey: ['prize-spins'],
    queryFn: async () => {
      const res = await fetch('/api/prize-spins');
      if (!res.ok) throw new Error('Failed to load prize spins');
      return res.json();
    },
    staleTime: 1000 * 60 * 5,
  });

  const { data: mine } = useQuery<MySpins>({
    queryKey: ['prize-spins', 'me', user?.id ?? null],
    queryFn: async () => {
      const res = await fetch('/api/prize-spins/me', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load your spins');
      return res.json();
    },
    enabled: !!user,
    // Spins appear once Tip4Serv's payment webhook arrives, so check back after checkout.
    refetchInterval: (query) => ((query.state.data?.pendingCheckouts ?? 0) > 0 ? 8000 : false),
  });

  useEffect(() => {
    const saved = localStorage.getItem(GAMERTAG_KEY);
    if (saved) setGamertag(saved);
  }, []);

  const spinsLeft = mine?.spins?.[String(selectedTier)] ?? 0;
  const totalSpinsLeft = Object.values(mine?.spins ?? {}).reduce((a, b) => a + b, 0);
  const prizeById = useMemo(() => new Map((data?.prizes ?? []).map((p) => [p.id, p])), [data]);

  const tierPrizes = useMemo(
    () => (data?.prizes ?? []).filter((p) => p.tier === selectedTier),
    [data, selectedTier]
  );

  const boostedLimit = data?.boostedSpinsPerWipe ?? 2;
  const boostedLeft = user && mine ? mine.boostedLeft ?? 0 : Math.max(0, boostedLimit - demoSpinsThisWipe);
  const countdown = useCountdown(data?.nextWipe ?? null);

  const idleReel = useMemo(() => buildReel(tierPrizes), [tierPrizes]);
  const reel = spinReel?.items ?? idleReel;
  const offset =
    (spinReel?.index ?? 8) * STEP + TILE / 2 - viewportWidth / 2 + (spinReel?.jitter ?? 0);
  const animating = spinReel?.animating ?? false;

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setViewportWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  const selectTier = (id: number) => {
    if (spinning || id === selectedTier) return;
    setSpinReel(null);
    setWinner(null);
    setShowResult(false);
    setSelectedTier(id);
  };

  const animateTo = (prize: Prize, boosted: boolean, win: LastWin) => {
    // Snap back to the start without animation, then spin to the winner
    setWinner(null);
    setShowResult(false);
    setSpinReel({ items: buildReel(tierPrizes, prize), index: 8, jitter: 0, animating: false });
    setSpinning(true);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const jitter = (Math.random() - 0.5) * (TILE * 0.7);
        setSpinReel((current) =>
          current ? { ...current, index: WIN_INDEX, jitter, animating: true } : current
        );
      });
    });

    timeoutRef.current = setTimeout(() => {
      setSpinning(false);
      setWinner(prize);
      setShowResult(true);
      setLastWin(win);
      if (win.demo) {
        setDemoSpinsThisWipe((n) => n + 1);
        setHistory((h) => [{ prize, at: Date.now(), boosted }, ...h].slice(0, 10));
      } else {
        queryClient.invalidateQueries({ queryKey: ['prize-spins', 'me'] });
      }
      if (sound) playWinSound(prize.rarity);
    }, SPIN_MS + 100);
  };

  const demoSpin = () => {
    if (spinning || !tierPrizes.length) return;
    const boosted = demoSpinsThisWipe < boostedLimit;
    const prize = pickWeighted(tierPrizes, boosted ? 'boostedOdds' : 'standardOdds');
    animateTo(prize, boosted, { demo: true });
  };

  const realSpin = async () => {
    if (spinning || busy || !tierPrizes.length) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/prize-spins/spin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: selectedTier }),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || !result?.prizeId) {
        setError(result?.error || "The spin didn't go through and nothing was used. Try again.");
        return;
      }
      queryClient.setQueryData<MySpins>(['prize-spins', 'me', user?.id ?? null], (prev) =>
        prev ? { ...prev, ...result.summary } : prev
      );
      const prize = prizeById.get(result.prizeId) ?? tierPrizes[0];
      animateTo(prize, Boolean(result.boosted), { demo: false, code: result.winCode, method: result.method });
    } catch {
      setError("The spin didn't go through. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const spinAgain = () => (lastWin.demo ? demoSpin() : realSpin());

  const buySpins = async () => {
    setError(null);
    if (!user) {
      window.location.href = discordLoginUrl('/prize-spins');
      return;
    }
    const tag = cleanName(gamertag).slice(0, 64);
    if (tag.length < 2) {
      setError('Enter the gamertag you play on, so /claim knows who to send your prizes to.');
      return;
    }
    if (!spinProduct) {
      setError("Spin checkout isn't open yet. Please try again later or ask in the Discord.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/prize-spins/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: selectedTier, quantity, gamertag: tag }),
      });
      const order = await res.json().catch(() => null);
      if (!res.ok || !order?.id) {
        setError(order?.error || "Couldn't start your order. Try again in a minute.");
        return;
      }
      localStorage.setItem(GAMERTAG_KEY, tag);
      const fields = { spin_order: String(order.id) };
      addToCart(spinProduct, 1, fields);
      setDonation(spinProduct.id, Number(order.total), fields);
      router.push('/cart');
    } catch {
      setError("Couldn't start your order. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const checkoutOpen = Boolean(data?.enabled && spinProduct);

  const rarityTotals = useMemo(
    () =>
      RARITIES.map((rarity) => {
        const items = tierPrizes.filter((p) => p.rarity === rarity);
        return {
          rarity,
          standard: items.reduce((s, p) => s + p.standardOdds, 0),
          boosted: items.reduce((s, p) => s + p.boostedOdds, 0),
          count: items.length,
        };
      }).filter((r) => r.count > 0),
    [tierPrizes]
  );

  const sortedPrizes = useMemo(
    () =>
      [...tierPrizes].sort(
        (a, b) => RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity)
      ),
    [tierPrizes]
  );

  const topPrize = (tier: number) =>
    (data?.prizes ?? []).filter((p) => p.tier === tier && p.rarity === 'legendary');

  const lifetimeCount = tierPrizes.filter((p) => p.kitType === 'lifetime').length;

  return (
    <main className="min-h-screen overflow-hidden bg-[#090807] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_10%,rgba(234,88,12,0.18),transparent_55%)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_80%_90%,rgba(251,191,36,0.06),transparent_50%)]" />

      <div className="relative mx-auto max-w-[1600px] px-4 pb-24 pt-12 sm:px-8">
        {/* Header */}
        <header className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/[0.07] px-4 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-orange-400">
            <Sparkles size={14} />
            RustySpoons Rewards
          </div>
          <h1 className="text-5xl font-black uppercase tracking-tight sm:text-7xl">
            Prize <span className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">Spins</span>
          </h1>
          <p className="mt-4 text-sm font-black uppercase tracking-[0.35em] text-orange-300">
            Every spin wins a prize
          </p>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/50">
            Spin for Elitekits, VIP and Item Store loot. Grab raid gear and resources, hit a one-time
            kit for this wipe, or land a <span className="font-bold text-amber-300">lifetime</span>{' '}
            kit you keep forever.
          </p>
        </header>

        {/* Tier selector */}
        <section className="mx-auto mb-8 grid max-w-5xl grid-cols-3 gap-2 sm:gap-4">
          {TIERS.map((tier) => {
            const active = selectedTier === tier.id;
            const tops = topPrize(tier.id);
            return (
              <button
                key={tier.id}
                onClick={() => selectTier(tier.id)}
                disabled={spinning}
                className={`group relative overflow-hidden rounded-2xl border px-2 py-5 text-center transition-all duration-200 disabled:cursor-not-allowed sm:px-5 sm:py-6 ${
                  active
                    ? 'border-orange-400 bg-gradient-to-br from-orange-500/25 via-amber-900/10 to-transparent shadow-[0_0_35px_rgba(234,88,12,0.18)]'
                    : 'border-white/10 bg-[#100e0c] hover:border-orange-500/40'
                }`}
              >
                <div className="text-base font-black uppercase sm:text-xl">{tier.name}</div>
                <div className="mt-1.5 text-[9px] font-black uppercase tracking-widest text-orange-300 sm:text-[10px]">
                  {tier.subtitle}
                </div>
                <div className="mt-3 text-2xl font-black text-white sm:text-3xl">
                  {formatPrice(tier.price)}
                  <span className="ml-1 text-[10px] font-bold uppercase tracking-widest text-white/40">
                    / spin
                  </span>
                </div>
                {tops.length > 0 && (
                  <div className="mt-3 hidden text-[10px] text-white/45 sm:block">
                    Top prizes:{' '}
                    <span className="font-bold text-amber-300">
                      {tops.map((p) => `${displayName(p)} (${kitLabel(p)})`).join(' · ')}
                    </span>
                  </div>
                )}
                {active && <div className="mx-auto mt-3 h-0.5 w-12 rounded-full bg-orange-400" />}
              </button>
            );
          })}
        </section>

        {/* Odds status */}
        <div className="mx-auto mb-4 flex max-w-[1500px] flex-wrap items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 ring-1 ${
              boostedLeft > 0
                ? 'bg-amber-400/10 text-amber-300 ring-amber-400/40'
                : 'bg-white/[0.04] text-white/50 ring-white/10'
            }`}
          >
            <Zap size={12} />
            {boostedLeft > 0
              ? `Boosted odds · ${boostedLeft} of ${boostedLimit} left this wipe`
              : 'Standard odds'}
          </span>
          {countdown && (
            <span className="rounded-full bg-white/[0.04] px-3 py-1.5 text-white/50 ring-1 ring-white/10">
              Next wipe in {countdown}
            </span>
          )}
          {tierPrizes.length > 0 && (
            <span className="rounded-full bg-white/[0.04] px-3 py-1.5 text-white/50 ring-1 ring-white/10">
              {tierPrizes.length} prizes · {lifetimeCount} lifetime
            </span>
          )}
        </div>

        {/* Reel */}
        <section className="relative mx-auto max-w-[1500px] overflow-hidden rounded-2xl border border-orange-500/20 bg-[#0d0b09] shadow-[0_20px_80px_rgba(0,0,0,0.55)]">
          <button
            onClick={() => setSound(!sound)}
            aria-label={sound ? 'Mute sound' : 'Turn sound on'}
            className="absolute right-3 top-3 z-30 rounded-lg border border-white/10 bg-black/70 p-2.5 text-white/70 transition hover:text-orange-400"
          >
            {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          {/* Centre marker */}
          <div className="pointer-events-none absolute bottom-0 left-1/2 top-0 z-20 w-0.5 -translate-x-1/2 bg-orange-400/90 shadow-[0_0_18px_4px_rgba(249,115,22,0.55)]" />
          <div className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2 border-x-[13px] border-t-[16px] border-x-transparent border-t-orange-400" />
          <div className="pointer-events-none absolute bottom-0 left-1/2 z-20 -translate-x-1/2 border-x-[13px] border-b-[16px] border-x-transparent border-b-orange-400" />

          {/* Edge fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#0d0b09] to-transparent sm:w-48" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#0d0b09] to-transparent sm:w-48" />

          <div ref={viewportRef} className="relative h-[230px] overflow-hidden">
            {isLoading && (
              <div className="flex h-full items-center justify-center gap-2 text-sm text-white/40">
                <Loader2 className="animate-spin" size={18} /> Loading prizes…
              </div>
            )}
            {isError && (
              <div className="flex h-full items-center justify-center text-sm text-white/40">
                Prizes couldn&apos;t be loaded. Please refresh the page.
              </div>
            )}
            {reel.length > 0 && (
              <div
                className="absolute left-0 top-1/2 flex items-center"
                style={{
                  gap: GAP,
                  transform: `translate3d(${-offset}px, -50%, 0)`,
                  transition: animating
                    ? `transform ${SPIN_MS}ms cubic-bezier(0.08, 0.6, 0.12, 1)`
                    : 'none',
                }}
              >
                {reel.map((prize, i) => (
                  <ReelTile
                    key={`${prize.id}-${i}`}
                    prize={prize}
                    highlight={!spinning && winner !== null && spinReel !== null && i === WIN_INDEX}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Controls */}
        <section className="mx-auto mt-8 flex max-w-md flex-col items-center">
          <p className="mb-4 text-xs font-black uppercase tracking-widest text-white/45">
            Choose a tier, then spin
          </p>

          <div className="flex items-center gap-7">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              aria-label="Fewer spins"
              className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-white transition hover:border-orange-500/50 disabled:opacity-30"
            >
              <Minus size={18} />
            </button>
            <div className="min-w-16 text-center">
              <div className="text-3xl font-black">{quantity}</div>
              <div className="mt-1 text-[9px] font-bold uppercase tracking-widest text-white/40">
                {quantity === 1 ? 'Spin' : 'Spins'}
              </div>
            </div>
            <button
              onClick={() => setQuantity(Math.min(MAX_SPINS_PER_ORDER, quantity + 1))}
              disabled={quantity >= MAX_SPINS_PER_ORDER}
              aria-label="More spins"
              className="rounded-xl border border-orange-500/30 bg-orange-500/10 p-3 text-orange-400 transition hover:bg-orange-500/20 disabled:opacity-30"
            >
              <Plus size={18} />
            </button>
          </div>

          {user && (
            <label className="mt-7 block w-full">
              <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-white/45">
                <Gamepad2 size={13} /> Send prizes to gamertag
              </span>
              <input
                value={gamertag}
                onChange={(e) => setGamertag(e.target.value)}
                maxLength={64}
                placeholder="Your in-game name"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-orange-400/60"
              />
            </label>
          )}

          <button
            onClick={buySpins}
            disabled={busy || spinning || userLoading || (!user && !loginEnabled) || (!!user && !checkoutOpen)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-orange-400/40 bg-gradient-to-r from-orange-600 to-amber-600 px-6 py-4 text-sm font-black uppercase tracking-wider text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {!user ? (
              <>
                <DiscordIcon size={16} /> {loginEnabled ? 'Log in with Discord to buy spins' : 'Discord login unavailable'}
              </>
            ) : !checkoutOpen ? (
              <>
                <Lock size={16} /> Spin checkout opens soon
              </>
            ) : (
              <>
                {busy ? <Loader2 className="animate-spin" size={16} /> : <ShoppingCart size={16} />}
                Buy {quantity} {quantity === 1 ? 'spin' : 'spins'} ·{' '}
                {formatPrice((TIERS.find((t) => t.id === selectedTier)?.price ?? 0) * quantity)}
              </>
            )}
          </button>

          {user && spinsLeft > 0 && (
            <button
              onClick={realSpin}
              disabled={spinning || busy || !tierPrizes.length}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300/60 bg-amber-400/15 px-6 py-4 text-sm font-black uppercase tracking-wider text-amber-200 shadow-[0_0_30px_rgba(251,191,36,0.2)] transition hover:bg-amber-400/25 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {spinning || busy ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
              {spinning ? 'Spinning…' : `Spin for real · ${spinsLeft} left`}
            </button>
          )}

          {user && spinsLeft === 0 && totalSpinsLeft > 0 && (
            <p className="mt-3 text-center text-[11px] text-amber-200/80">
              You have {totalSpinsLeft} paid {totalSpinsLeft === 1 ? 'spin' : 'spins'} on another tier. Switch tier to use{' '}
              {totalSpinsLeft === 1 ? 'it' : 'them'}.
            </p>
          )}
          {user && (mine?.pendingCheckouts ?? 0) > 0 && totalSpinsLeft === 0 && (
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-white/50">
              <Loader2 className="animate-spin" size={12} /> Paid? Your spins show up here a moment after payment.
            </p>
          )}
          {user && (mine?.heldForReview ?? 0) > 0 && (
            <p className="mt-3 text-center text-[11px] text-amber-200/80">
              A spin payment is held for staff review. Open a ticket in the Discord and staff will check it.
            </p>
          )}
          {error && <p className="mt-3 text-center text-xs font-semibold text-red-400">{error}</p>}

          <button
            onClick={demoSpin}
            disabled={spinning || busy || !tierPrizes.length}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-xs font-black uppercase tracking-wider text-white/85 transition hover:border-orange-400/60 hover:text-orange-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play size={15} />
            Try a free demo spin
          </button>
          <p className="mt-3 text-center text-[11px] text-white/35">
            Demo spins are just for fun and don&apos;t award prizes. Paid spins are picked on our server, and
            every win is claimed with <span className="font-bold text-white/60">/claim</span> in our Discord.
          </p>
        </section>

        {/* Odds */}
        <section className="mx-auto mt-14 grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div className="rounded-2xl border border-white/10 bg-[#100e0c]/90 p-6">
            <h2 className="text-sm font-black uppercase tracking-wide">Odds by rarity</h2>
            <p className="mt-2 text-xs text-white/45">
              Your first {boostedLimit} paid spins each wipe use{' '}
              <span className="font-bold text-amber-300">Boosted</span> odds. After that,
              spins use Standard odds. The schedule is locked before every spin.
            </p>
            <table className="mt-5 w-full text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-widest text-white/40">
                  <th className="pb-3 text-left font-black">Rarity</th>
                  <th className="pb-3 text-right font-black">Standard</th>
                  <th className="pb-3 text-right font-black text-amber-300">Boosted</th>
                </tr>
              </thead>
              <tbody>
                {rarityTotals.map((r) => (
                  <tr key={r.rarity} className="border-t border-white/[0.06]">
                    <td className="py-3">
                      <span className={`inline-flex items-center gap-2 font-black uppercase text-xs ${RARITY_STYLE[r.rarity].text}`}>
                        <span className={`h-2 w-2 rounded-full ${RARITY_STYLE[r.rarity].bar}`} />
                        {RARITY_STYLE[r.rarity].label}
                      </span>
                    </td>
                    <td className="py-3 text-right text-white/70">{formatOdds(r.standard)}</td>
                    <td className="py-3 text-right font-black text-white">{formatOdds(r.boosted)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#100e0c]/90 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-black uppercase tracking-wide">
                {TIERS.find((t) => t.id === selectedTier)?.name} prizes
              </h2>
              <div className="flex rounded-lg border border-white/10 p-0.5 text-[10px] font-black uppercase tracking-widest">
                {(['standard', 'boosted'] as const).map((view) => (
                  <button
                    key={view}
                    onClick={() => setOddsView(view)}
                    className={`rounded-md px-3 py-1.5 transition ${
                      oddsView === view ? 'bg-orange-500/20 text-orange-300' : 'text-white/45 hover:text-white'
                    }`}
                  >
                    {view}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {sortedPrizes.map((prize) => {
                const style = RARITY_STYLE[prize.rarity];
                return (
                  <div
                    key={prize.id}
                    className={`flex items-center gap-3 rounded-xl border ${style.border} bg-gradient-to-r ${style.bg} to-transparent p-2.5`}
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center">
                      <PrizeArt prize={prize} size={48} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-black uppercase">{displayName(prize)}</div>
                      <div className="mt-1 flex items-center gap-2">
                        <KitBadge prize={prize} />
                        <span className={`text-[9px] font-black uppercase tracking-wider ${style.text}`}>
                          {style.label}
                        </span>
                      </div>
                    </div>
                    <div className="text-right text-sm font-black tabular-nums">
                      {formatOdds(oddsView === 'boosted' ? prize.boostedOdds : prize.standardOdds)}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 text-[11px] text-white/35">
              Lifetime kits stay on your account forever. One-time kits are a single claim of that
              Elitekit. Item prizes are delivered in game once, just like an Item Store purchase.
              Contents match the store listing.
            </p>
          </div>
        </section>

        {/* History */}
        <section className="mx-auto mt-6 max-w-6xl rounded-2xl border border-white/10 bg-[#100e0c]/90 p-6">
          <div className="flex items-center gap-3">
            <Trophy className="text-orange-400" size={19} />
            <h2 className="text-sm font-black uppercase tracking-wide">Your recent spins</h2>
          </div>
          {(mine?.wins?.length ?? 0) > 0 && (
            <ul className="mt-5 divide-y divide-white/[0.06] border-t border-white/[0.06]">
              {mine!.wins!.map((w) => {
                const prize = prizeById.get(w.prizeId);
                if (!prize) return null;
                return (
                  <li key={w.code} className="flex items-center gap-3 py-3">
                    <div className="flex h-10 w-10 items-center justify-center">
                      <PrizeArt prize={prize} size={40} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-black uppercase">{displayName(prize)}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <KitBadge prize={prize} />
                        <span className={`text-[9px] font-black uppercase ${RARITY_STYLE[prize.rarity].text}`}>
                          {RARITY_STYLE[prize.rarity].label}
                        </span>
                        <span className="font-mono text-[10px] text-white/40">{w.code}</span>
                      </div>
                    </div>
                    <span
                      className={`text-right text-[10px] font-black uppercase tracking-widest ${
                        w.status === 'pending' || w.status === 'failed' ? 'text-amber-300' : 'text-white/40'
                      }`}
                    >
                      {WIN_STATUS[w.status] ?? w.status}
                      {w.test ? ' · Test' : ''}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          {history.length === 0 && (mine?.wins?.length ?? 0) > 0 ? null : history.length === 0 ? (
            <div className="mt-6 border-t border-white/[0.06] pt-5 text-center text-sm text-white/35">
              No spins yet. Your results show up here.
            </div>
          ) : (
            <ul className="mt-5 divide-y divide-white/[0.06] border-t border-white/[0.06]">
              {history.map((h) => (
                <li key={h.at} className="flex items-center gap-3 py-3">
                  <div className="flex h-10 w-10 items-center justify-center">
                    <PrizeArt prize={h.prize} size={40} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-black uppercase">{displayName(h.prize)}</div>
                    <div className="mt-1 flex items-center gap-2">
                      <KitBadge prize={h.prize} />
                      <span className={`text-[9px] font-black uppercase ${RARITY_STYLE[h.prize.rarity].text}`}>
                        {RARITY_STYLE[h.prize.rarity].label}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/35">
                    Demo · {h.boosted ? 'Boosted' : 'Standard'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Result modal */}
      {showResult && winner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowResult(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-sm overflow-hidden rounded-2xl border ${RARITY_STYLE[winner.rarity].border} bg-gradient-to-b ${RARITY_STYLE[winner.rarity].bg} to-[#0d0b09] p-8 text-center ${RARITY_STYLE[winner.rarity].glow}`}
          >
            <button
              onClick={() => setShowResult(false)}
              aria-label="Close"
              className="absolute right-3 top-3 rounded-lg p-2 text-white/50 hover:text-white"
            >
              <X size={18} />
            </button>
            <div className={`text-[10px] font-black uppercase tracking-[0.3em] ${RARITY_STYLE[winner.rarity].text}`}>
              {RARITY_STYLE[winner.rarity].label} drop
            </div>
            <div className="mx-auto my-5 flex h-36 w-36 items-center justify-center">
              <PrizeArt prize={winner} size={144} />
            </div>
            <div className="text-2xl font-black uppercase">{displayName(winner)}</div>
            <div className="mt-3 flex justify-center">
              <KitBadge prize={winner} />
            </div>
            {lastWin.demo ? (
              <p className="mt-5 text-xs text-white/45">This was a demo spin, so no prize was awarded.</p>
            ) : (
              <div className="mt-5 rounded-xl border border-amber-300/30 bg-amber-400/10 p-3 text-left text-xs text-amber-100/90">
                <div className="font-black uppercase tracking-widest text-amber-300">
                  It&apos;s yours · <span className="font-mono">{lastWin.code}</span>
                </div>
                <p className="mt-1.5">{claimHint(lastWin.method)}</p>
              </div>
            )}
            <button
              onClick={() => {
                setShowResult(false);
                if (lastWin.demo || spinsLeft > 0) spinAgain();
              }}
              className="mt-6 w-full rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 px-6 py-3 text-xs font-black uppercase tracking-wider"
            >
              {lastWin.demo ? 'Spin again' : spinsLeft > 0 ? `Spin again · ${spinsLeft} left` : 'Buy more spins'}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
