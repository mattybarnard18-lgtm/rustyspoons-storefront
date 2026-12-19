
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  Trophy,
  Wrench,
} from "lucide-react";

import { ProductsGrid } from "@/components/home/products-grid";
import { ServerSection } from "@/components/server-section";
import WipeCountdown from "@/components/wipe-countdown";
import { NewYearBanner } from "@/components/home/new-year-banner";
import { ServerGoal } from "@/components/home/server-goal";

type PlayerData = {
  success?: boolean;
  players?: number;
  channelName?: string;
};

const joinSteps = [
  {
    title: "Launch Rust Console Edition",
    body: "On PlayStation or Xbox, head to the community server browser.",
  },
  {
    title: "Search for RustySpoons",
    body: "Look for RR1 RustySpoons Remastered in the list.",
  },
  {
    title: "Join the server",
    body: "Spawn in, find your spot and start building.",
  },
  {
    title: "Get wipe alerts",
    body: "Join the Discord for wipe times, events and server news.",
  },
];

const communityLinks = [
  {
    title: "Discord",
    body: "Wipe announcements, server updates, events and support.",
    href: "https://discord.gg/rustyspoons",
    icon: MessageCircle,
    color: "#8f98ff",
    external: true,
    badge: null,
  },
  {
    title: "Top Supporters",
    body: "The players who keep RR1 running, ranked on the leaderboard.",
    href: "/top-supporters",
    icon: Trophy,
    color: "#ffb347",
    external: false,
    badge: null,
  },
  {
    title: "Prize Spins",
    body: "Spin for kits, weapons and resources every wipe.",
    href: "/prize-spins",
    icon: Sparkles,
    color: "#ff6a3d",
    external: false,
    badge: "Coming soon",
  },
];

export default function HomePage() {
  const [players, setPlayers] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    async function loadPlayers() {
      try {
        const response = await fetch("/api/discord/player-count", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const data: PlayerData = await response.json();

        let count: number | null = null;

        if (data.success && typeof data.players === "number") {
          count = data.players;
        } else if (data.success && data.channelName) {
          const match = data.channelName.match(/🌐\D{0,40}?(\d+)/u);
          if (match) count = Number(match[1]);
        }

        if (active && count !== null) {
          setPlayers(count);
        }
      } catch (error) {
        console.error("Player count unavailable:", error);
      }
    }

    loadPlayers();

    const interval = setInterval(loadPlayers, 60000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="overflow-hidden bg-[#0a0a0c] text-[#f4f4f5]">

      <NewYearBanner />

      {/* HERO */}

      <section className="relative border-b border-[#1f1f25]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-[0.22]"
          style={{ backgroundImage: "url('/rr1-harbour.webp')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0c]/60 via-[#0a0a0c]/80 to-[#0a0a0c]" />
        <div className="grid-fade absolute inset-0" />
        <div className="absolute left-1/2 top-0 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-[#ff6a3d]/[0.07] blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-24 sm:px-6 sm:pt-32 lg:px-8">
          <div className="flex flex-wrap gap-2">
            <span className="chip">PlayStation</span>
            <span className="chip">Xbox</span>
            <span className="chip">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
              Rust Console Edition
            </span>
          </div>

          <h1 className="font-display mt-8 max-w-6xl text-[clamp(2.75rem,8vw,6.5rem)] font-extrabold uppercase leading-[0.92]">
            Survive the wipe.
            <br />
            <span className="display-accent">Own RR1.</span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-7 text-[#a6a6b0] sm:text-lg">
            RustySpoons Remastered is a Rust Console community with
            weekly wipes every Monday, live events and a store packed with kits to
            get you started.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/shop" className="btn btn-primary">
              <ShoppingBag className="h-4 w-4" />
              Visit store
            </Link>

            <a
              href="https://discord.gg/rustyspoons"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-glass"
            >
              <MessageCircle className="h-4 w-4" />
              Join the Discord
            </a>

            <Link href="/custom" className="btn btn-glass">
              <Wrench className="h-4 w-4 text-[var(--primary)]" />
              Custom kit builder
            </Link>

            <a href="#servers" className="btn btn-ghost">
              Find the server
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>

          {/* LIVE STATS */}

          <div className="mt-20 grid gap-px overflow-hidden rounded-2xl border border-[#1f1f25] bg-[#1f1f25] md:grid-cols-[1fr_1.4fr_1fr]">
            <div className="bg-[#0d0d10]/90 p-6 backdrop-blur">
              <p className="flex items-center gap-2 text-xs font-medium text-[#8b8b96]">
                <span className="live-dot" />
                Players online
              </p>
              <p className="font-display mt-3 text-3xl font-extrabold tabular-nums text-white sm:text-[2rem]">
                {players !== null ? players : "--"}
                <span className="text-lg text-[#6e6e78] sm:text-xl"> / 200</span>
              </p>
              <p className="mt-2 text-xs text-[#6e6e78]">
                Live from the RR1 network
              </p>
            </div>

            <div className="bg-[#0d0d10]/90 p-6 backdrop-blur">
              <p className="text-xs font-medium text-[#8b8b96]">Next wipe</p>
              <div className="mt-3">
                <WipeCountdown showLastWipe={false} />
              </div>
            </div>

            <Link
              href="/christmas-showdown"
              className="group bg-[#0d0d10]/90 p-6 backdrop-blur transition-colors hover:bg-[#131317]"
            >
              <p className="text-xs font-medium text-[#8b8b96]">Live event</p>
              <p className="font-display mt-3 text-3xl font-extrabold text-white sm:text-[2rem]">
                £500
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-[#6e6e78] transition-colors group-hover:text-white">
                Christmas Showdown · 7–31 Dec
                <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </Link>
          </div>

          <ServerGoal />
        </div>
      </section>


      {/* SERVERS */}

      <section id="servers" className="scroll-mt-16 border-b border-[#1f1f25] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Servers</p>
              <h2 className="font-display mt-4 text-4xl font-extrabold uppercase sm:text-5xl">
                Pick your <span className="display-accent">server.</span>
              </h2>
            </div>

            <span className="chip self-start sm:self-auto">
              <span className="live-dot" />
              Live status
            </span>
          </div>

          <div className="mt-12 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
            <ServerSection />

            <div className="panel p-6">
              <p className="text-sm font-semibold text-white">How to join</p>
              <ol className="mt-5 space-y-5">
                {joinSteps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#1f1f25] text-sm font-bold text-[var(--primary)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-white">{step.title}</p>
                      <p className="mt-1 text-sm leading-6 text-[#8b8b96]">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>


      {/* STORE */}

      <section className="border-b border-[#1f1f25] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Store</p>
              <h2 className="font-display mt-4 text-4xl font-extrabold uppercase sm:text-5xl">
                Gear up <span className="display-accent">before wipe.</span>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-[#8b8b96]">
                Kits, supplies and server packages, delivered straight to
                your character.
              </p>
            </div>

            <Link href="/shop" className="btn btn-glass self-start sm:self-auto">
              Browse all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ProductsGrid />
        </div>
      </section>


      {/* COMMUNITY */}

      <section className="border-b border-[#1f1f25] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="eyebrow">Community</p>
          <h2 className="font-display mt-4 text-4xl font-extrabold uppercase sm:text-5xl">
            More than <span className="display-accent">a server.</span>
          </h2>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {communityLinks.map((item) => {
              const Icon = item.icon;
              const inner = (
                <>
                  <div className="flex items-center justify-between">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl border"
                      style={{
                        color: item.color,
                        borderColor: `${item.color}33`,
                        backgroundColor: `${item.color}14`,
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    {item.badge ? (
                      <span className="chip">{item.badge}</span>
                    ) : (
                      <ArrowUpRight className="h-5 w-5 text-[#6e6e78] transition-colors group-hover:text-white" />
                    )}
                  </div>
                  <p className="mt-10 text-lg font-semibold text-white">{item.title}</p>
                  <p className="mt-2 text-sm leading-6 text-[#8b8b96]">{item.body}</p>
                </>
              );

              return item.external ? (
                <a
                  key={item.title}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="panel panel-hover group p-6"
                >
                  {inner}
                </a>
              ) : (
                <Link key={item.title} href={item.href as Route} className="panel panel-hover group p-6">
                  {inner}
                </Link>
              );
            })}
          </div>
        </div>
      </section>


      {/* CLOSING CTA */}

      <section className="relative py-28">
        <div className="absolute left-1/2 top-1/2 h-[320px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff6a3d]/[0.06] blur-[120px]" />

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold uppercase leading-[0.95]">
            See you <span className="display-accent">on wipe day.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-[#8b8b96]">
            Grab your kit, join the Discord for wipe alerts and make your
            mark on RR1.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/shop" className="btn btn-primary">
              <ShoppingBag className="h-4 w-4" />
              Visit store
            </Link>
            <a
              href="https://discord.gg/rustyspoons"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-glass"
            >
              <MessageCircle className="h-4 w-4" />
              Join the Discord
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}
