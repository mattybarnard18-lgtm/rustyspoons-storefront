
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

        if (active && count !== null) {
          setPlayers(count);
        }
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
    <main className="min-h-screen overflow-hidden bg-[#0b0908] text-[#f2e9df]">

        <div
      className="santa-flyby"
      aria-hidden="true"
    />
      
      {/* =====================================
          APOCALYPSE HERO
      ===================================== */}

      <section className="relative flex min-h-[850px] items-center justify-center overflow-hidden bg-[#0b0908] md:min-h-[950px]">

        {/* Existing RR1 crown artwork */}
  <div
  className="absolute inset-0 bg-cover bg-center"
  style={{
    backgroundImage: "url('/rr1-apocalypse-hero.png')",
  }}
/>

        {/* Industrial lighting */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-[#180b07]/45 to-[#0b0908]" />

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(214,74,27,0.24),transparent_65%)]" />

        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.55),transparent_25%,transparent_75%,rgba(0,0,0,0.55))]" />

        {/* Industrial grid */}
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(214,90,36,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(214,90,36,0.06)_1px,transparent_1px)] [background-size:65px_65px]" />

        {/* Top warning strip */}
        <div className="absolute left-0 right-0 top-0 z-20 border-b border-[#d65a24]/30 bg-black/60 py-2 backdrop-blur-sm">
          <div className="container mx-auto flex items-center justify-center gap-3 px-4 text-[10px] font-black uppercase tracking-[0.3em] text-[#e17a42] sm:text-xs">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff5b24]" />
            RR1 SURVIVAL NETWORK
            <span className="hidden text-[#766052] sm:inline">/</span>
            <span className="hidden text-[#a99a8b] sm:inline">
              CONSOLE EDITION
            </span>
          </div>
        </div>

        {/* Hero content */}
        <div className="relative z-10 container mx-auto px-4 pb-14 pt-28">

          <div className="mx-auto max-w-6xl text-center">

            <div className="mb-8 inline-flex items-center gap-3 border border-[#a74727]/50 bg-black/50 px-5 py-3 text-xs font-black uppercase tracking-[0.3em] text-[#f28a3c] shadow-[0_0_30px_rgba(214,90,36,0.12)] backdrop-blur-md">
              <Flame className="h-4 w-4" />
              THE RUSTYSPOONS NETWORK
            </div>

            <h1 className="mb-8 font-black uppercase leading-[0.82] tracking-[-0.07em]">

              <span className="block text-7xl text-[#ff9a51] drop-shadow-[0_0_35px_rgba(214,90,36,0.4)] sm:text-8xl md:text-[11rem]">
                RR1
              </span>

              <span className="mt-5 block text-5xl text-white drop-shadow-[0_5px_25px_rgba(0,0,0,0.9)] sm:text-7xl md:text-8xl">
                RUSTYSPOONS
              </span>

              <span className="mt-5 block text-4xl text-[#c6532c] drop-shadow-[0_0_25px_rgba(214,74,27,0.35)] sm:text-6xl md:text-7xl">
                REMASTERED
              </span>

            </h1>

            <div className="mx-auto mb-8 h-[2px] w-40 bg-gradient-to-r from-transparent via-[#e66a32] to-transparent" />

            <p className="mb-12 text-sm font-bold uppercase tracking-[0.28em] text-[#c5b4a4] sm:text-lg">
              SURVIVE. DOMINATE. CONQUER.
            </p>

            {/* Main actions */}
            <div className="flex flex-col justify-center gap-4 sm:flex-row">

              <Link
                href="/shop"
                className="group inline-flex items-center justify-center gap-3 border border-[#ff9a51] bg-gradient-to-r from-[#963c21] via-[#d65a24] to-[#ef8740] px-9 py-5 text-sm font-black uppercase tracking-wider text-white shadow-[0_0_35px_rgba(214,90,36,0.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_50px_rgba(214,90,36,0.5)]"
              >
                <ShoppingBag className="h-5 w-5" />
                ENTER THE ARMORY
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>

              <a
                href="https://discord.gg/rustyspoons"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 border border-[#a74727]/70 bg-black/65 px-9 py-5 text-sm font-black uppercase tracking-wider text-[#f28a3c] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[#ff9a51] hover:bg-[#a74727]/20"
              >
                <MessageCircle className="h-5 w-5" />
                JOIN THE COMMUNITY
                <ArrowRight className="h-5 w-5" />
              </a>

            </div>

          </div>

          {/* HERO STAT PANELS */}
          <div className="mx-auto mt-24 grid max-w-6xl grid-cols-1 gap-4 md:grid-cols-3">

            {/* SERVER STATUS */}
            <div className="relative overflow-hidden border border-green-500/25 bg-black/80 p-7 text-center shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl">

              <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-transparent via-green-500 to-transparent" />

              <div className="mb-4 flex items-center justify-center gap-2 text-xs font-black uppercase tracking-[0.25em] text-[#c5b4a4]">
                <Activity className="h-4 w-4 text-green-400" />
                Server Status
              </div>

              <p className="text-4xl font-black uppercase tracking-tight text-green-400">
                ONLINE
              </p>

              <p className="mt-2 text-xs text-[#938477]">
                Nitrado server connection
              </p>

              <div className="mt-5 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-green-500/80">
                <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
                Operational
              </div>

            </div>

            {/* PLAYER COUNT */}
            <div className="relative overflow-hidden border border-[#d65a24]/35 bg-black/80 p-7 text-center shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl">

              <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-transparent via-[#e66a32] to-transparent" />

              <div className="mb-4 flex items-center justify-center gap-2 text-xs font-black uppercase tracking-[0.25em] text-[#c5b4a4]">
                <Users className="h-4 w-4 text-[#f28a3c]" />
                Players Online
              </div>

              <p className="text-5xl font-black tracking-tight text-white">
                {players !== null ? players : "—"}
              </p>

              <p className="mt-2 text-xs text-[#938477]">
                {players !== null
                  ? "Survivors currently online"
                  : "Connecting to live count..."}
              </p>

              <div className="mt-5 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#e17a42]">
                <Radio className="h-3 w-3" />
                Live Discord feed
              </div>

            </div>

            {/* WIPE COUNTDOWN */}
            <div className="relative overflow-hidden border border-[#a74727]/40 bg-black/80 p-5 text-center shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl">

              <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-transparent via-[#a74727] to-transparent" />

              <div className="mb-3 flex items-center justify-center gap-2 text-xs font-black uppercase tracking-[0.25em] text-[#c5b4a4]">
                <Flame className="h-4 w-4 text-[#f28a3c]" />
                Next Wipe
              </div>

              <WipeCountdown />

            </div>

          </div>

          <div className="mt-10 flex justify-center">
            <a
              href="#servers"
              className="flex flex-col items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#a99a8b] transition-colors hover:text-[#f28a3c]"
            >
              Explore the network
              <ChevronDown className="h-5 w-5 animate-bounce" />
            </a>
          </div>

        </div>
      </section>

      {/* =====================================
          CHRISTMAS SHOWDOWN HOMEPAGE BANNER
      ===================================== */}
      <section className="relative border-y border-orange-500/30 bg-[#160e0a] px-4 py-5 sm:py-6">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(214,90,36,0.16),transparent_70%)]" />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 rounded-xl border border-orange-500/25 bg-black/55 p-4 shadow-[0_0_35px_rgba(214,90,36,0.10)] backdrop-blur-sm sm:flex-row sm:px-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-orange-400/40 bg-orange-950/50 text-2xl">
              🎄
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-orange-300">
                RR1 Christmas Event
              </p>
              <h2 className="mt-1 text-lg font-black uppercase tracking-tight text-white sm:text-xl">
                Christmas Showdown <span className="text-orange-400">· £500 Cash Prize</span>
              </h2>
              <p className="mt-1 text-xs text-[#b5a394]">
                Planned campaign dates: 7–31 December 2026
              </p>
            </div>
          </div>

          <div className="flex w-full flex-col items-center gap-2 sm:w-auto sm:flex-row">
            <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-950/40 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-amber-300">
              Launch pending review
            </span>
            <Link
              href="/christmas-showdown"
              className="group inline-flex w-full items-center justify-center gap-2 border border-orange-400/70 bg-gradient-to-r from-[#963c21] to-[#d65a24] px-5 py-3 text-xs font-black uppercase tracking-wider text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_25px_rgba(214,90,36,0.35)] sm:w-auto"
            >
              View event
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================
          SERVER DASHBOARD
      ===================================== */}

      <div className="relative border-t border-[#493025]/50 bg-[#100d0b]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(166,71,39,0.09),transparent_65%)]" />
        <div className="relative">
          <ServerSection />
        </div>
      </div>

      {/* =====================================
          THE ARMORY
      ===================================== */}

      <section className="relative overflow-hidden bg-[#0b0908] py-24">

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(166,71,39,0.12),transparent_65%)]" />

        <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(214,90,36,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(214,90,36,0.05)_1px,transparent_1px)] [background-size:60px_60px]" />

        <div className="relative z-10 container mx-auto px-4">

          <div className="mb-14 text-center">

            <div className="mb-5 inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.35em] text-[#e17a42]">
              <Crosshair className="h-4 w-4" />
              SUPPLY DEPOT / RR1
            </div>

            <h2 className="text-5xl font-black uppercase tracking-tight text-white sm:text-6xl">
              THE <span className="text-[#d65a24]">ARMORY</span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#a99a8b] sm:text-base">
              Everything you need to survive the wasteland.
              Stock up, gear up and prepare for the fight.
            </p>

            <div className="mx-auto mt-8 h-[2px] w-28 bg-gradient-to-r from-transparent via-[#d65a24] to-transparent" />

          </div>

          <ProductsGrid />

          <div className="mt-14 text-center">

            <Link
              href="/shop"
              className="group inline-flex items-center gap-3 border border-[#a74727]/70 bg-[#17110e] px-9 py-5 text-sm font-black uppercase tracking-wider text-[#f28a3c] transition-all duration-300 hover:border-[#f28a3c] hover:bg-[#a74727]/20 hover:shadow-[0_0_30px_rgba(214,90,36,0.15)]"
            >
              VIEW FULL ARMORY
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>

          </div>

        </div>
      </section>

      {/* =====================================
          COMMUNITY / FINAL CTA
      ===================================== */}

      <section className="relative overflow-hidden border-t border-[#493025]/50 bg-[#100b09] px-4 py-24">

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(214,74,27,0.17),transparent_70%)]" />

        <div className="relative mx-auto max-w-6xl overflow-hidden border border-[#a74727]/45 bg-gradient-to-br from-[#27140e] via-[#17100d] to-[#0b0908] p-10 text-center shadow-[0_20px_70px_rgba(0,0,0,0.45)] md:p-20">

          <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(135deg,transparent_48%,rgba(214,90,36,0.12)_49%,transparent_50%)] [background-size:35px_35px]" />

          <div className="relative z-10">

            <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center border border-[#d65a24]/50 bg-black/40 text-[#f28a3c] shadow-[0_0_30px_rgba(214,90,36,0.2)]">
              <Shield className="h-8 w-8" />
            </div>

            <p className="mb-5 text-xs font-black uppercase tracking-[0.35em] text-[#e17a42]">
              NO ONE SURVIVES ALONE
            </p>

            <h2 className="text-4xl font-black uppercase leading-tight text-white sm:text-5xl md:text-6xl">
              FIND YOUR
              <span className="block text-[#d65a24]">
                TRIBE.
              </span>
            </h2>

            <p className="mx-auto mb-10 mt-6 max-w-xl text-sm leading-7 text-[#b5a394] sm:text-base">
              Join the RustySpoons community for wipe announcements,
              server updates, events and everything happening across RR1.
            </p>

            <a
              href="https://discord.gg/rustyspoons"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 border border-[#ff9a51] bg-gradient-to-r from-[#963c21] to-[#d65a24] px-10 py-5 text-sm font-black uppercase tracking-wider text-white shadow-[0_0_35px_rgba(214,90,36,0.2)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_50px_rgba(214,90,36,0.4)]"
            >
              <MessageCircle className="h-5 w-5" />
              JOIN RUSTYSPOONS
              <ArrowRight className="h-5 w-5" />
            </a>

          </div>

        </div>
      </section>

    </main>
  );
}

export default HomePage;
