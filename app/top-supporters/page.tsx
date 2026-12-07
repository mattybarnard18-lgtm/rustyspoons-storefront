'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Customer = {
  username: string;
  totalRevenue: number;
  payments: number;
  avatar: string | null;
};

type LeaderboardData = {
  customers: Customer[];
  currency: string;
  period: string;
};

export default function TopSupportersPage() {
  const [period, setPeriod] = useState<'all' | 'month'>('all');
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadLeaderboard() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(
          `/api/leaderboard?period=${period}`,
          { cache: 'no-store' }
        );

        if (!response.ok) {
          throw new Error('Unable to load supporter rankings');
        }

        const result = await response.json();

        if (active) setData(result);
      } catch {
        if (active) {
          setError('The leaderboard is temporarily unavailable.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadLeaderboard();

    return () => {
      active = false;
    };
  }, [period]);

  const formatMoney = (amount: number) =>
    new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: data?.currency || 'GBP',
    }).format(amount);

  const customers = data?.customers || [];
  const podium = customers.slice(0, 3);
  const remaining = customers.slice(3);

  const podiumOrder = [
    { customer: podium[1], rank: 2 },
    { customer: podium[0], rank: 1 },
    { customer: podium[2], rank: 3 },
  ];

  return (
    <main className="min-h-screen bg-[#0b0908] text-[#f2e9df]">
      <div className="mx-auto max-w-6xl px-4 py-12">

        <div className="mb-8">
          <Link
            href="/"
            className="text-sm text-orange-400 hover:text-orange-300"
          >
            ← Back to RR1
          </Link>
        </div>

        <section className="mb-12 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.35em] text-orange-500">
            RR1 Community
          </p>

          <h1 className="text-4xl font-black uppercase tracking-wider sm:text-6xl">
            Top Supporters
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm text-stone-400 sm:text-base">
            The legends keeping RustySpoons Remastered alive.
            Every purchase makes a difference.
          </p>
        </section>

        <div className="mb-10 flex justify-center gap-3">
          <button
            onClick={() => setPeriod('all')}
            className={`rounded-lg border px-6 py-3 text-sm font-bold transition ${
              period === 'all'
                ? 'border-orange-500 bg-orange-600 text-white'
                : 'border-stone-700 bg-stone-900 text-stone-400 hover:border-orange-500'
            }`}
          >
            ALL TIME
          </button>

          <button
            onClick={() => setPeriod('month')}
            className={`rounded-lg border px-6 py-3 text-sm font-bold transition ${
              period === 'month'
                ? 'border-orange-500 bg-orange-600 text-white'
                : 'border-stone-700 bg-stone-900 text-stone-400 hover:border-orange-500'
            }`}
          >
            THIS MONTH
          </button>
        </div>

        {loading && (
          <div className="py-20 text-center text-orange-400">
            Loading supporter rankings...
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-6 text-center text-red-300">
            {error}
          </div>
        )}

        {!loading && !error && customers.length === 0 && (
          <div className="py-16 text-center text-stone-400">
            No supporters found for this period yet.
          </div>
        )}

        {!loading && !error && customers.length > 0 && (
          <>
            <section className="mb-12 grid grid-cols-1 items-end gap-4 sm:grid-cols-3">

              {podiumOrder.map(({ customer, rank }) => {
                if (!customer) return null;

                const first = rank === 1;

                return (
                  <div
                    key={customer.username}
                    className={`relative flex flex-col items-center rounded-2xl border p-6 text-center ${
                      first
                        ? 'border-yellow-500/60 bg-gradient-to-b from-yellow-950/50 to-stone-950 sm:pb-10'
                        : rank === 2
                          ? 'border-stone-500/50 bg-stone-900'
                          : 'border-orange-800/50 bg-stone-950'
                    }`}
                  >
                    <span className="mb-3 text-3xl">
                      {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
                    </span>

                    {customer.avatar ? (
                      <img
                        src={customer.avatar}
                        alt=""
                        className="mb-4 h-20 w-20 rounded-full border-2 border-orange-500 object-cover"
                      />
                    ) : (
                      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border-2 border-orange-500 bg-stone-800 text-2xl font-black">
                        {customer.username.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <p className="mb-2 break-all font-bold">
                      {customer.username}
                    </p>

                    <p className="text-xl font-black text-orange-400">
                      {formatMoney(customer.totalRevenue)}
                    </p>

                    <p className="mt-2 text-xs text-stone-500">
                      {customer.payments} payments
                    </p>

                    {first && (
                      <span className="mt-4 rounded-full bg-yellow-500/15 px-4 py-1 text-xs font-bold tracking-wider text-yellow-400">
                        TOP SUPPORTER
                      </span>
                    )}
                  </div>
                );
              })}
            </section>

            <section className="overflow-hidden rounded-2xl border border-stone-800 bg-[#14110f]">

              <div className="border-b border-stone-800 px-5 py-5">
                <h2 className="text-xl font-black uppercase tracking-wider">
                  Supporter Rankings
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  Ranked by total spending
                </p>
              </div>

              {remaining.map((customer, index) => (
                <div
                  key={customer.username}
                  className="flex items-center gap-3 border-b border-stone-800/70 px-4 py-4 transition hover:bg-orange-950/20 sm:gap-5 sm:px-6"
                >
                  <span className="w-8 text-center font-bold text-stone-500">
                    #{index + 4}
                  </span>

                  {customer.avatar ? (
                    <img
                      src={customer.avatar}
                      alt=""
                      className="h-11 w-11 rounded-full border border-stone-700 object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-stone-800 font-bold">
                      {customer.username.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="break-all font-semibold">
                      {customer.username}
                    </p>
                    <p className="text-xs text-stone-500">
                      {customer.payments} payments
                    </p>
                  </div>

                  <p className="whitespace-nowrap font-bold text-orange-400">
                    {formatMoney(customer.totalRevenue)}
                  </p>
                </div>
              ))}

            </section>

            <p className="mt-6 text-center text-xs text-stone-600">
              Rankings powered by Tip4Serv · RustySpoons Remastered
            </p>
          </>
        )}
      </div>
    </main>
  );
}
