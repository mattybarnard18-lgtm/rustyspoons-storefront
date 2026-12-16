'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Boxes, Check, ChevronRight, Crown, Lock, Package, Receipt } from 'lucide-react';

import {
  discordAvatarUrl,
  discordDisplayName,
  discordLoginUrl,
  useDiscordUser,
} from '@/hooks/use-discord-user';
import { DiscordIcon } from '@/components/auth/discord-login';

type Tier = { tier: number; spend: number; perks: string[] };
type AccountData = {
  loyalty: {
    spend: number;
    tier: number;
    perks: string[];
    next: { tier: number; spend: number; remaining: number; progress: number } | null;
  };
  tiers: Tier[];
  purchases: {
    id: string;
    amount: number;
    currency: string;
    status: string;
    paidAt: string;
    test: boolean;
    items: { name: string; quantity: number }[];
  }[];
  kits: {
    id: number;
    name: string;
    plan: string;
    status: string;
    cooldownHours: number;
    nextClaimAt: string | null;
    expiresAt: string | null;
    playerName: string | null;
    test: boolean;
    items: { name: string; quantity: number }[];
  }[];
  orders?: {
    id: number;
    status: string;
    playerName: string;
    total: number;
    paidAt: string | null;
    claimedAt: string | null;
    test: boolean;
    items: { name: string; quantity: number }[];
  }[];
};

const ORDER_STATUS: Record<string, [string, string]> = {
  paid: ['Ready to claim', 'text-[var(--green)]'],
  delivering: ['Being delivered', 'text-[var(--accent)]'],
  claimed: ['Delivered', 'text-[#8b8b96]'],
  review: ['Held for review', 'text-[var(--accent)]'],
  revoked: ['Refunded', 'text-[#ff5d5d]'],
};

const gbp = (v: number, currency = 'GBP') =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(v);
const date = (v: string) =>
  new Date(v).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const KIT_STATUS: Record<string, [string, string]> = {
  active: ['Ready to claim', 'text-[var(--green)]'],
  cooldown: ['On cooldown', 'text-[var(--accent)]'],
  expired: ['Expired', 'text-[#8b8b96]'],
  review: ['Held for review', 'text-[var(--accent)]'],
  revoked: ['Refunded', 'text-[#ff5d5d]'],
};

function Card({ children, className = '', id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#111114] p-5 sm:p-6 ${className}`}>
      {children}
    </section>
  );
}

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--primary)]">{children}</p>
);

export default function AccountPage() {
  const { user, isLoading: userLoading, loginEnabled, logout } = useDiscordUser();
  const { data, isLoading, isError } = useQuery<AccountData>({
    queryKey: ['account', user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await fetch('/api/account', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed');
      return res.json();
    },
  });

  if (userLoading) {
    return <main className="mx-auto min-h-[60vh] max-w-3xl px-4 py-16 text-[#8b8b96]">Loading…</main>;
  }

  if (!user) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
        <Eyebrow>Account</Eyebrow>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-white">My account</h1>
        <p className="mt-3 text-[#a6a6b0]">
          Log in with Discord to see your loyalty tier, perks, purchases and custom kits.
        </p>
        {loginEnabled && (
          <a href={discordLoginUrl('/account')} className="btn mt-6 h-11 gap-2 bg-[#5865F2] px-5 text-white hover:bg-[#4752C4]">
            <DiscordIcon size={18} /> Log in with Discord
          </a>
        )}
      </main>
    );
  }

  const loyalty = data?.loyalty;
  const tierName = loyalty && loyalty.tier > 0 ? `Tier ${loyalty.tier}` : 'No tier yet';

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-10 sm:py-14">
      <div>
        <Eyebrow>Account</Eyebrow>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">My account</h1>
      </div>

      <Card className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={discordAvatarUrl(user, 96)} alt="" width={52} height={52} className="h-13 w-13 rounded-full" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--discord)]">Discord account</p>
          <p className="truncate text-lg font-bold text-white">{discordDisplayName(user)}</p>
          <p className="truncate text-xs text-[#8b8b96]">@{user.username}</p>
        </div>
        <button type="button" onClick={() => logout()} className="btn btn-glass h-9 px-3 text-xs">
          Sign out
        </button>
      </Card>

      {isError && (
        <Card>
          <p className="text-[#ff8a8a]">Your account couldn’t be loaded right now. Refresh the page to try again.</p>
        </Card>
      )}

      {/* Loyalty */}
      <Card className="relative overflow-hidden border-[var(--primary)]/25 bg-[radial-gradient(120%_120%_at_0%_0%,rgba(255,106,61,0.16),transparent_55%),#111114]">
        <div className="grid gap-5 sm:grid-cols-[1fr_1.1fr] sm:items-center">
          <div>
            <Eyebrow>Your loyalty</Eyebrow>
            <p className="mt-1 font-display text-4xl font-black text-white">{isLoading ? '…' : tierName}</p>
            <p className="mt-1 text-sm text-[#a6a6b0]">
              {loyalty?.tier ? `${loyalty.perks.length} perks unlocked` : 'Your first rewards are nearly unlocked.'}
            </p>
            <a href="#perks" className="btn btn-primary mt-4 h-9 gap-1.5 px-4 text-xs">
              <Crown size={14} /> View perks <ChevronRight size={14} />
            </a>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-black/30 p-4">
            {loyalty?.next ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b8b96]">Next reward</p>
                    <p className="mt-1 font-bold text-white">
                      {gbp(loyalty.next.remaining)} away from Tier {loyalty.next.tier}
                    </p>
                  </div>
                  <span className="rounded-full border border-[var(--primary)]/40 px-2 py-0.5 text-xs font-bold text-[var(--primary)]">
                    {Math.floor(loyalty.next.progress * 100)}%
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)]"
                    style={{ width: `${loyalty.next.progress * 100}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-[#8b8b96]">
                  {gbp(loyalty.spend)} qualifying spend · {gbp(loyalty.next.spend)} unlock
                </p>
              </>
            ) : loyalty ? (
              <p className="font-bold text-white">You’ve reached the top tier. Legend. ({gbp(loyalty.spend)} spent)</p>
            ) : (
              <p className="text-sm text-[#8b8b96]">Loading…</p>
            )}
          </div>
        </div>
      </Card>

      {/* Custom kits */}
      <Card>
        <div className="flex items-center gap-2">
          <Package size={16} className="text-[var(--primary)]" />
          <h2 className="font-bold text-white">Custom kits</h2>
        </div>
        {!data ? (
          <p className="mt-3 text-sm text-[#8b8b96]">{isLoading ? 'Loading…' : '—'}</p>
        ) : data.kits.length === 0 ? (
          <p className="mt-3 text-sm text-[#a6a6b0]">
            You don’t own any custom kits yet. <Link href="/custom" className="text-[var(--primary)] hover:underline">Build one</Link>.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {data.kits.map((kit) => {
              const [label, color] = KIT_STATUS[kit.status] ?? [kit.status, 'text-[#a6a6b0]'];
              return (
                <li key={kit.id} className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-white">
                      #{kit.id} {kit.name}
                      {kit.test && <span className="ml-2 text-xs text-[#8b8b96]">(test)</span>}
                    </p>
                    <p className={`text-xs font-bold ${color}`}>
                      {label}
                      {kit.nextClaimAt && ` · next claim ${date(kit.nextClaimAt)}`}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-[#8b8b96]">
                    {kit.plan === 'lifetime' ? 'Lifetime' : kit.expiresAt ? `Monthly · ends ${date(kit.expiresAt)}` : 'Monthly'} ·{' '}
                    {kit.cooldownHours}h cooldown{kit.playerName ? ` · goes to ${kit.playerName}` : ''}
                  </p>
                  <p className="mt-2 text-sm text-[#a6a6b0]">
                    {kit.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                  </p>
                </li>
              );
            })}
            <p className="text-xs text-[#8b8b96]">Claim your kits in Discord with <code className="text-white">/claim</code> while you’re on the server.</p>
          </ul>
        )}
      </Card>

      {/* Item Store orders */}
      <Card>
        <div className="flex items-center gap-2">
          <Boxes size={16} className="text-[var(--primary)]" />
          <h2 className="font-bold text-white">Item Store orders</h2>
        </div>
        {!data ? (
          <p className="mt-3 text-sm text-[#8b8b96]">{isLoading ? 'Loading…' : '—'}</p>
        ) : !data.orders?.length ? (
          <p className="mt-3 text-sm text-[#a6a6b0]">
            No Item Store orders yet. <Link href="/item-store" className="text-[var(--primary)] hover:underline">Open the Item Store</Link>.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {data.orders.map((order) => {
              const [label, color] = ORDER_STATUS[order.status] ?? [order.status, 'text-[#a6a6b0]'];
              return (
                <li key={order.id} className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-white">
                      Order #{order.id}
                      {order.test && <span className="ml-2 text-xs text-[#8b8b96]">(test)</span>}
                    </p>
                    <p className={`text-xs font-bold ${color}`}>
                      {label}
                      {order.claimedAt && ` · ${date(order.claimedAt)}`}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-[#8b8b96]">
                    {gbp(order.total)}
                    {order.paidAt ? ` · paid ${date(order.paidAt)}` : ''} · goes to {order.playerName || 'the gamertag you give /claim'}
                  </p>
                  <p className="mt-2 text-sm text-[#a6a6b0]">
                    {order.items.map((i) => `${i.quantity.toLocaleString('en-GB')}× ${i.name}`).join(', ')}
                  </p>
                </li>
              );
            })}
            <p className="text-xs text-[#8b8b96]">
              Claim orders in Discord with <code className="text-white">/claim</code> while you’re on the server. Each order is delivered once.
            </p>
          </ul>
        )}
      </Card>

      {/* Purchases */}
      <Card>
        <div className="flex items-center gap-2">
          <Receipt size={16} className="text-[var(--primary)]" />
          <h2 className="font-bold text-white">Purchases</h2>
        </div>
        {!data ? (
          <p className="mt-3 text-sm text-[#8b8b96]">{isLoading ? 'Loading…' : '—'}</p>
        ) : data.purchases.length === 0 ? (
          <p className="mt-3 text-sm text-[#a6a6b0]">
            No purchases yet. <Link href="/shop" className="text-[var(--primary)] hover:underline">Visit the shop</Link>.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-white/[0.06]">
            {data.purchases.map((p) => (
              <li key={p.id} className="flex items-start justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="font-medium text-white">
                    {p.items.length ? p.items.map((i) => (i.quantity > 1 ? `${i.quantity}× ${i.name}` : i.name)).join(', ') : 'Store purchase'}
                  </p>
                  <p className="mt-0.5 text-xs text-[#8b8b96]">
                    {date(p.paidAt)}
                    {p.test && ' · test'}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className={`font-semibold ${p.status === 'refunded' ? 'text-[#8b8b96] line-through' : 'text-white'}`}>
                    {gbp(p.amount, p.currency)}
                  </p>
                  {p.status === 'refunded' && <p className="text-xs text-[#ff8a8a]">Refunded</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Perks */}
      <Card id="perks">
        <div className="flex items-center gap-2">
          <Crown size={16} className="text-[var(--primary)]" />
          <h2 className="font-bold text-white">Tiers & perks</h2>
        </div>
        <p className="mt-1 text-xs text-[#8b8b96]">
          Tiers unlock from your total store spend. Refunded and test payments don’t count. Each tier-up is announced in our Discord.
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {(data?.tiers ?? []).map((t) => {
            const unlocked = (loyalty?.tier ?? 0) >= t.tier;
            const isNext = loyalty?.next?.tier === t.tier;
            return (
              <li
                key={t.tier}
                className={`rounded-xl border p-3 ${
                  unlocked
                    ? 'border-[var(--green)]/30 bg-[var(--green)]/[0.05]'
                    : isNext
                      ? 'border-[var(--primary)]/40 bg-[var(--primary)]/[0.06]'
                      : 'border-white/[0.06] bg-black/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold text-white">Tier {t.tier}</p>
                  <p className="flex items-center gap-1 text-xs text-[#a6a6b0]">
                    {unlocked ? <Check size={13} className="text-[var(--green)]" /> : <Lock size={12} />}
                    {gbp(t.spend)}
                  </p>
                </div>
                <ul className="mt-1.5 space-y-0.5 text-xs text-[#a6a6b0]">
                  {t.perks.map((perk) => (
                    <li key={perk}>• {perk}</li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </Card>
    </main>
  );
}
