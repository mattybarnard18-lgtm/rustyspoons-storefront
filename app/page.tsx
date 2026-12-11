
"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Flame,
  ShoppingBag,
  MessageCircle,
  Users,
  Activity,
  Shield,
  Crosshair,
  Radio,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { ProductsGrid } from "@/components/home/products-grid";
import { ServerSection } from "@/components/server-section";
import WipeCountdown from "@/components/wipe-countdown";

type PlayerData = {
  success: boolean;
  players?: number;
  maxPlayers?: number;
  channelName?: string;
};

function HomePage() {
  const [players, setPlayers] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    async function fetchPlayers() {
      try {
        const response = await fetch("/api/discord/player-count", {
          cache: "no-store",
        });

        if (!response.ok) throw new Error("Player count unavailable");

        const data: PlayerData = await response.json();
        let count: number | null = null;

        if (data.success && typeof data.players === "number") {
          count = data.players;
        } else if (data.success && data.channelName) {
          const match = data.channelName.match(/🌐\s*(\d+)/u);
          if (match) count = Number(match[1]);
        }

        if (active && count !== null) setPlayers(count);
      } catch (error) {
        console.error("Failed to retrieve player count:", error);
      }
    }

    fetchPlayers();
    const interval = setInterval(fetchPlayers, 60000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-[#08080b] text-[#f5f2f7]">
      <div className="santa-flyby" aria-hidden="true" />

      {/* Premium network strip */}
      <div className="relative z-20 border-y border-white/[0.07] bg-black/65 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 py-3 text-[10px] font-extrabold uppercase tracking-[0.28em] text-[#c8b8d8] sm:text-xs">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-300" />
          </span>
          RR1 Survival Network
          <span className="text-white/20">/</span>
          <span className="text-white/55">Rust Console Edition</span>
        </div>
      </div>

      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <div
          className="absolute inset-0 -z-30 bg-cover bg-center"
          style={{ backgroundImage: "url('/rr1-apocalypse-hero.png')" }}
        />
        <div className="absolute inset-0 -z-20 bg-[#08070b]/80" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_38%,rgba(139,76,190,0.27),transparent_52%),linear-gradient(180deg,rgba(7,7,10,0.28),#08080b_96%)]" />
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.16] [background-image:radial-gradient(#d9c4ef_0.7px,transparent_0.7px)] [background-size:38px_38px]" />
        <div className="pointer-events-none absolute left-1/2 top-24 -z-10 h-[28rem] w-[52rem] -translate-x-1/2 rounded-full bg-violet-600/10 blur-[120px]" />

        <div className="mx-auto max-w-7xl px-4 pb-16 pt-24 sm:pb-20 sm:pt-28 lg:pb-24 lg:pt-32">
          <div className="mx-auto max-w-5xl text-center">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-300/25 bg-black/35 px-4 py-2 text-[10px] font-black uppercase tracking-[0.28em] text-violet-200 shadow-[0_0_35px_rgba(168,85,247,0.12)] backdrop-blur-xl sm:text-xs">
              <Flame className="h-4 w-4 text-violet-300" />
              The RustySpoons Network
            </div>

            <p className="mb-1 text-6xl font-black uppercase leading-none tracking-[-0.075em] text-violet-300 drop-shadow-[0_0_35px_rgba(168,85,247,0.28)] sm:text-8xl md:text-[9rem]">
              RR1
            </p>

            <h1 className="mt-3 text-5xl font-black uppercase leading-[0.9] tracking-[-0.065em] text-white sm:text-7xl md:text-8xl">
              RustySpoons
              <span className="mt-3 block text-3xl tracking-[-0.035em] text-white/75 sm:text-5xl md:text-6xl">
                Remastered
              </span>
            </h1>

            <div className="mx-auto mt-8 h-px w-36 bg-gradient-to-r from-transparent via-violet-300/80 to-transparent" />

            <p className="mt-7 text-xs font-bold uppercase tracking-[0.3em] text-white/65 sm:text-sm">
              Survive. Dominate. Conquer.
            </p>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/55 sm:text-base">
              Your next wipe starts here. Gear up, find your squad and make
              your mark across the RR1 survival network.
            </p>

            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/shop"
                className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-lg border border-violet-300/60 bg-gradient-to-r from-violet-700 to-fuchsia-600 px-8 py-4 text-xs font-black uppercase tracking-[0.13em] text-white shadow-[0_12px_45px_rgba(139,92,246,0.25)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_55px_rgba(168,85,247,0.4)]"
              >
                <ShoppingBag className="h-4 w-4" />
                Shop kits
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <a
                href="https://discord.gg/rustyspoons"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-14 items-center justify-center gap-3 rounded-lg border border-white/15 bg-black/35 px-8 py-4 text-xs font-black uppercase tracking-[0.13em] text-white/85 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-violet-300/50 hover:bg-violet-500/10"
              >
                <MessageCircle className="h-4 w-4 text-violet-200" />
                Join the community
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-12 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-white/35">
              <Sparkles className="h-3.5 w-3.5 text-violet-300/70" />
              Built for the survivors
              <Sparkles className="h-3.5 w-3.5 text-violet-300/70" />
            </div>
          </div>

          {/* Live status cards */}
          <div className="mx-auto mt-20 grid max-w-6xl gap-3 md:grid-cols-3">
            <div className="group relative overflow-hidden rounded-xl border border-emerald-400/20 bg-[#0c1011]/85 p-6 text-center shadow-[0_15px_55px_rgba(0,0,0,0.3)] backdrop-blur-xl transition hover:border-emerald-300/35">
              <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-emerald-300/70 to-transparent" />
              <div className="mb-4 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-white/55">
                <Activity className="h-4 w-4 text-emerald-300" />
                Server status
              </div>
              <p className="text-3xl font-black uppercase tracking-tight text-emerald-300 sm:text-4xl">
                Online
              </p>
              <p className="mt-2 text-xs text-white/40">RR1 Console server</p>
              <div className="mt-4 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-300/75">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
                Server status
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-xl border border-violet-400/20 bg-[#100c16]/85 p-6 text-center shadow-[0_15px_55px_rgba(0,0,0,0.3)] backdrop-blur-xl transition hover:border-violet-300/40">
              <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-violet-300/70 to-transparent" />
              <div className="mb-4 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-white/55">
                <Users className="h-4 w-4 text-violet-300" />
                Players online
              </div>
              <p className="text-4xl font-black tracking-tight text-white sm:text-5xl">
                {players !== null ? players : "—"}
              </p>
              <p className="mt-2 text-xs text-white/40">
                {players !== null
                  ? "Survivors currently online"
                  : "Connecting to live count..."}
              </p>
              <div className="mt-4 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-violet-200/75">
                <Radio className="h-3 w-3" />
                Live Discord feed
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-xl border border-fuchsia-400/20 bg-[#130c17]/85 p-5 text-center shadow-[0_15px_55px_rgba(0,0,0,0.3)] backdrop-blur-xl transition hover:border-fuchsia-300/40">
              <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-fuchsia-300/70 to-transparent" />
              <div className="mb-3 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-white/55">
                <Flame className="h-4 w-4 text-fuchsia-300" />
                Wipe schedule
              </div>
              <WipeCountdown />
            </div>
          </div>

          <div className="mt-10 flex justify-center">
            <a
              href="#servers"
              className="flex flex-col items-center gap-2 text-[9px] font-bold uppercase tracking-[0.28em] text-white/35 transition hover:text-violet-200"
            >
              Explore the network
              <ChevronDown className="h-4 w-4 animate-bounce" />
            </a>
          </div>
        </div>
      </section>

      {/* Christmas event */}
      <section className="relative border-y border-orange-300/15 bg-[#100d12] px-4 py-5">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(217,119,6,0.10),transparent_70%)]" />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 rounded-xl border border-orange-300/15 bg-black/35 p-4 backdrop-blur-xl sm:flex-row sm:px-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-orange-300/20 bg-orange-950/30 text-2xl">
              🎄
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-orange-200/75">
                RR1 Christmas event
              </p>
              <h2 className="mt-1 text-lg font-black uppercase tracking-tight text-white sm:text-xl">
                Christmas Showdown{" "}
                <span className="text-orange-300">· £500 Cash Prize</span>
              </h2>
              <p className="mt-1 text-xs text-white/45">
                Campaign dates: 7–31 December 2026
              </p>
            </div>
          </div>

          <div className="flex w-full flex-col items-center gap-2 sm:w-auto sm:flex-row">
            <span className="rounded-full border border-amber-300/20 bg-amber-950/30 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-amber-200">
              Live event
            </span>
            <Link
              href="/christmas-showdown"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-orange-300/35 bg-orange-500/10 px-5 py-3 text-xs font-black uppercase tracking-wider text-orange-100 transition hover:bg-orange-500/20 sm:w-auto"
            >
              View event <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Server dashboard */}
      <section
        id="servers"
        className="relative border-t border-white/[0.06] bg-[#09090d]"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(139,92,246,0.09),transparent_65%)]" />
        <div className="relative">
          <ServerSection />
        </div>
      </section>

      {/* Armory */}
      <section className="relative overflow-hidden bg-[#08080b] py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(139,92,246,0.10),transparent_65%)]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.10] [background-image:linear-gradient(rgba(196,181,253,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(196,181,253,0.07)_1px,transparent_1px)] [background-size:64px_64px]" />

        <div className="relative z-10 mx-auto max-w-7xl px-4">
          <div className="mb-14 text-center">
            <div className="mb-5 inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.32em] text-violet-200">
              <Crosshair className="h-4 w-4" />
              Supply depot / RR1
            </div>
            <h2 className="text-4xl font-black uppercase tracking-[-0.05em] text-white sm:text-6xl">
              The <span className="text-violet-300">Armory</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/45 sm:text-base">
              Gear up for the next fight. Explore the kits and supplies
              available across the RustySpoons network.
            </p>
            <div className="mx-auto mt-8 h-px w-28 bg-gradient-to-r from-transparent via-violet-300/70 to-transparent" />
          </div>

          <ProductsGrid />

          <div className="mt-14 text-center">
            <Link
              href="/shop"
              className="group inline-flex items-center gap-3 rounded-lg border border-violet-300/30 bg-violet-500/[0.07] px-8 py-4 text-xs font-black uppercase tracking-[0.13em] text-violet-100 transition hover:-translate-y-0.5 hover:border-violet-200/60 hover:bg-violet-500/15"
            >
              View full armory
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Community */}
      <section className="relative overflow-hidden border-t border-white/[0.06] bg-[#0b0910] px-4 py-24">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.13),transparent_68%)]" />
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-2xl border border-violet-300/15 bg-gradient-to-br from-[#191126] via-[#100d16] to-[#09090d] p-8 text-center shadow-[0_25px_90px_rgba(0,0,0,0.45)] sm:p-14 md:p-20">
          <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(135deg,transparent_48%,rgba(196,181,253,0.18)_49%,transparent_50%)] [background-size:38px_38px]" />
          <div className="relative z-10">
            <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-400/10 text-violet-200 shadow-[0_0_35px_rgba(139,92,246,0.15)]">
              <Shield className="h-8 w-8" />
            </div>
            <p className="mb-5 text-[10px] font-black uppercase tracking-[0.32em] text-violet-200">
              No one survives alone
            </p>
            <h2 className="text-4xl font-black uppercase leading-tight tracking-[-0.05em] text-white sm:text-5xl md:text-6xl">
              Find your
              <span className="block text-violet-300">tribe.</span>
            </h2>
            <p className="mx-auto mb-10 mt-6 max-w-xl text-sm leading-7 text-white/50 sm:text-base">
              Join the RustySpoons community for wipe announcements, server
              updates, events and everything happening across RR1.
            </p>
            <a
              href="https://discord.gg/rustyspoons"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 rounded-lg border border-violet-200/45 bg-gradient-to-r from-violet-700 to-fuchsia-600 px-9 py-4 text-xs font-black uppercase tracking-[0.13em] text-white shadow-[0_12px_45px_rgba(139,92,246,0.22)] transition hover:-translate-y-1 hover:shadow-[0_16px_55px_rgba(168,85,247,0.35)]"
            >
              <MessageCircle className="h-4 w-4" />
              Join RustySpoons
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

export default HomePage;
