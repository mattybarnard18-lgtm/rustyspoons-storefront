
'use client';

import { useEffect, useState } from 'react';

type Customer = {
  username: string;
  totalRevenue: number;
  payments: number;
  avatar: string | null;
};

type Campaign = {
  prize: number;
  currency: string;
  startDate: string;
  endDate: string;
  timeZone: string;
};

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export default function ChristmasShowdownPage() {
  const [enabled, setEnabled] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState<Countdown | null>(null);

  useEffect(() => {
    async function loadCampaign() {
      try {
        const response = await fetch('/api/christmas-showdown', {
          cache: 'no-store',
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Unable to load campaign');
        }

        setEnabled(data.enabled === true);
        setCustomers(data.customers || []);
        setCampaign(data.campaign || null);
      } catch {
        setError('Unable to load the Christmas Showdown right now.');
      } finally {
        setLoading(false);
      }
    }

    loadCampaign();
  }, []);

  useEffect(() => {
    const updateCountdown = () => {
      // Countdown is based on UK local time.
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/London',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      }).formatToParts(new Date());

      const get = (type: string) =>
        Number(parts.find((part) => part.type === type)?.value);

      const londonNow = Date.UTC(
        get('year'),
        get('month') - 1,
        get('day'),
        get('hour'),
        get('minute'),
        get('second')
      );

      const closingTime = Date.UTC(2027, 0, 1, 0, 0, 0);
      const difference = Math.max(0, closingTime - londonNow);

      setCountdown({
        days: Math.floor(difference / 86400000),
        hours: Math.floor((difference % 86400000) / 3600000),
        minutes: Math.floor((difference % 3600000) / 60000),
        seconds: Math.floor((difference % 60000) / 1000),
      });
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatMoney = (amount: number) =>
    new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
    }).format(amount);

  const podium = [
    customers[1],
    customers[0],
    customers[2],
  ];

  return (
    <main className="min-h-screen bg-[#090b0d] text-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-orange-900/40">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage: "url('/rr1-apocalypse-hero.png')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-[#090b0d]/70 to-[#090b0d]" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 text-center md:py-28">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-500/40 bg-orange-950/60 px-5 py-2 text-xs font-bold uppercase tracking-[0.25em] text-orange-300">
            ❄ RR1 Christmas Event ❄
          </div>

          <h1 className="text-4xl font-black uppercase tracking-tight sm:text-6xl md:text-7xl">
            Christmas
            <span className="block text-orange-500">
              Showdown
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm text-gray-300 sm:text-lg">
            Support RR1. Climb the leaderboard.
            Compete for the ultimate Christmas prize.
          </p>

          <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-orange-500/40 bg-black/70 p-7 shadow-[0_0_50px_rgba(249,115,22,0.12)]">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-orange-300">
              Christmas cash prize
            </p>

            <div className="my-3 text-6xl font-black text-orange-400 sm:text-8xl">
              £500
            </div>

            <p className="text-sm font-bold uppercase tracking-widest text-gray-300">
              One Christmas winner
            </p>
          </div>
        </div>
      </section>

      {/* Campaign status */}
      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="rounded-2xl border border-orange-500/30 bg-[#151719] p-6 text-center">
          <div className="mb-3 text-3xl">🔒</div>

          <h2 className="text-xl font-black uppercase tracking-wider text-orange-400">
            {enabled ? 'Campaign status' : 'Competition under review'}
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-gray-400">
            {enabled
              ? 'Campaign information is available below. Please read the official rules and eligibility conditions.'
              : 'The RR1 Christmas Showdown is being prepared. The competition is not open and no purchases are currently being counted. Full rules and legal approval are required before launch.'}
          </p>

          <div className="mt-5 inline-flex rounded-full border border-orange-500/30 bg-orange-950/40 px-5 py-2 text-xs font-bold uppercase tracking-widest text-orange-300">
            {enabled ? 'Campaign enabled' : 'Launch pending approval'}
          </div>
        </div>
      </section>

      {/* Dates */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-5 pb-10 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#151719] p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
            Selected campaign start
          </p>
          <p className="mt-2 text-2xl font-black">7 December 2026</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#151719] p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
            Planned closing date
          </p>
          <p className="mt-2 text-2xl font-black">31 December 2026</p>
          <p className="mt-2 text-xs text-gray-500">23:59 UK time</p>
        </div>
      </section>

      {/* Countdown */}
      <section className="mx-auto max-w-6xl px-5 pb-12">
        <div className="rounded-2xl border border-orange-900/40 bg-gradient-to-br from-[#21140e] to-[#111315] p-7 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-300">
            Planned closing countdown
          </p>

          <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-5">
            {[
              ['Days', countdown?.days],
              ['Hours', countdown?.hours],
              ['Minutes', countdown?.minutes],
              ['Seconds', countdown?.seconds],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-xl border border-orange-500/20 bg-black/50 px-2 py-5"
              >
                <div className="text-2xl font-black text-orange-400 sm:text-4xl">
                  {value === undefined ? '--' : String(value).padStart(2, '0')}
                </div>
                <div className="mt-2 text-[10px] font-bold uppercase tracking-widest text-gray-500 sm:text-xs">
                  {label}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-5 text-xs text-gray-500">
            This is the planned closing date, not confirmation that the competition is open.
          </p>
        </div>
      </section>

      {/* Leaderboard */}
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-orange-400">
            The supporters
          </p>

          <h2 className="mt-2 text-3xl font-black uppercase sm:text-4xl">
            Christmas Leaderboard
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            Rankings will appear here if the campaign is approved and activated.
          </p>
        </div>

        {!enabled ? (
          <div className="rounded-2xl border border-white/10 bg-[#151719] p-10 text-center">
            <div className="text-4xl">🏆</div>
            <h3 className="mt-4 text-lg font-black uppercase">
              Leaderboard not open yet
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              The campaign rankings will be displayed here after approval and launch.
            </p>
          </div>
        ) : loading ? (
          <p className="py-10 text-center text-gray-400">
            Loading leaderboard...
          </p>
        ) : error ? (
          <p className="py-10 text-center text-red-400">{error}</p>
        ) : customers.length === 0 ? (
          <p className="rounded-xl bg-[#151719] p-8 text-center text-gray-400">
            No campaign leaderboard entries are available yet.
          </p>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-3">
              {podium.map((customer, index) => {
                if (!customer) return <div key={index} />;

                const rank = [2, 1, 3][index];

                return (
                  <div
                    key={customer.username}
                    className={`rounded-2xl border p-6 text-center ${
                      rank === 1
                        ? 'border-yellow-500/50 bg-yellow-950/20 md:-translate-y-3'
                        : 'border-white/10 bg-[#151719]'
                    }`}
                  >
                    <div className="text-3xl">
                      {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
                    </div>

                    <div className="mx-auto mt-4 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-orange-500/40 bg-black">
                      {customer.avatar ? (
                        <img
                          src={customer.avatar}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-2xl">👑</span>
                      )}
                    </div>

                    <h3 className="mt-4 font-black">
                      {customer.username}
                    </h3>

                    <p className="mt-2 text-xl font-black text-orange-400">
                      {formatMoney(customer.totalRevenue)}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {customer.payments} payments
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 overflow-hidden rounded-xl border border-white/10 bg-[#151719]">
              {customers.map((customer, index) => (
                <div
                  key={customer.username}
                  className="flex items-center justify-between gap-4 border-b border-white/5 px-5 py-4 last:border-0"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="w-8 font-black text-gray-500">
                      #{index + 1}
                    </span>

                    <span className="truncate font-bold">
                      {customer.username}
                    </span>
                  </div>

                  <span className="shrink-0 font-black text-orange-400">
                    {formatMoney(customer.totalRevenue)}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Rules notice */}
      <section className="border-t border-white/10 bg-black/40 px-5 py-12">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-xl font-black uppercase">
            Official competition rules
          </h2>

          <p className="mt-4 text-sm leading-7 text-gray-500">
            Full terms, eligibility requirements, entry conditions,
            refund treatment, winner verification and prize payment
            arrangements will be published here before any competition launch.
          </p>

          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-orange-400">
            RR1 RustySpoons Remastered
          </p>
        </div>
      </section>
    </main>
  );
}
