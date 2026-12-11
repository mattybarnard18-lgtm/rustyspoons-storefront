
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  MessageCircle,
  Radio,
  Shield,
  ShoppingBag,
  Trophy,
} from "lucide-react";

import { ProductsGrid } from "@/components/home/products-grid";
import { ServerSection } from "@/components/server-section";
import WipeCountdown from "@/components/wipe-countdown";

type PlayerData = {
  success?: boolean;
  players?: number;
  channelName?: string;
};

const DISCORD_URL = "https://discord.gg/rustyspoons";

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
          const match = data.channelName.match(/🌐\s*(\d+)/u);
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
    <main className="min-h-screen overflow-hidden bg-[#090807] text-[#f3eee7]">

      {/* HERO */}

      <section className="relative flex min-h-[680px] items-center overflow-hidden border-b border-[#9b5937]/30 sm:min-h-[760px]">

        <div
          className="absolute inset-0 bg-cover bg-[center_55%] scale-[1.02]"
          style={{ backgroundImage: "url('/rr1-harbour.webp')" }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#080706] via-[#080706]/75 to-[#080706]/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090807] via-transparent to-black/20" />
        <div className="absolute inset-0 bg-[#4a1f0e]/10 mix-blend-multiply" />

        <div className="relative mx-auto w-full max-w-[1440px] px-6 py-28 sm:px-10 lg:px-16">

          <div className="max-w-3xl">

            <div className="mb-8 flex items-center gap-3">
              <span className="h-px w-10 bg-[#e18a54]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#e7a06f]">
                RR1 · Rust Console Edition
              </span>
            </div>

            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.32em] text-white/75">
              Welcome to the network
            </p>

            <h1 className="text-6xl font-black uppercase leading-[0.86] tracking-[-0.075em] sm:text-8xl lg:text-[112px]">
              RUSTY
              <span className="block text-[#e07842]">SPOONS</span>
            </h1>

            <div className="mt-8 h-[2px] w-20 bg-[#d16c39]" />

            <p className="mt-7 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
              Your next wipe starts here. Build your base, defend your
              ground and make your mark on RR1.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">

              <Link
                href="/shop"
                className="group inline-flex items-center gap-5 bg-[#c65e30] px-7 py-4 text-[11px] font-black uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#e07842]"
              >
                <ShoppingBag className="h-4 w-4" />
                Enter the armory
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 border border-white/35 bg-black/25 px-7 py-4 text-[11px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm transition hover:border-[#e18a54] hover:bg-black/50"
              >
                <MessageCircle className="h-4 w-4" />
                Join Discord
              </a>

            </div>

            <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/20 pt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-white/65">
              <span className="flex items-center gap-2">
                <Shield className="h-3.5 w-3.5 text-[#e18a54]" />
                Rust Console
              </span>
              <span className="flex items-center gap-2">
                <Radio className="h-3.5 w-3.5 text-[#e18a54]" />
                RR1 Network
              </span>
              <span className="flex items-center gap-2">
                <Trophy className="h-3.5 w-3.5 text-[#e18a54]" />
                Community Events
              </span>
            </div>

          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#c16b3d]/70 to-transparent" />
      </section>


      {/* LIVE NETWORK STRIP */}

      <section className="border-b border-[#765039]/30 bg-[#0d0b09]">

        <div className="mx-auto grid max-w-[1440px] divide-y divide-[#765039]/30 px-6 sm:px-10 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-16">

          <div className="flex items-center gap-5 py-7 md:px-8">
            <div className="flex h-11 w-11 items-center justify-center border border-[#765039]/50 bg-[#17100c]">
              <Shield className="h-5 w-5 text-[#d17b49]" />
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#99877a]">
                Network
              </p>
              <p className="mt-1 text-lg font-bold text-white">
                RR1 Console
              </p>
              <p className="mt-1 text-xs text-[#8e8379]">
                Rust Console Edition
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 py-7 md:px-8">
            <div className="flex h-11 w-11 items-center justify-center border border-[#315b43]/50 bg-[#0e1711]">
              <Radio className="h-5 w-5 text-[#76bd8e]" />
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#99877a]">
                Players online
              </p>
              <p className="mt-1 text-2xl font-black tabular-nums text-white">
                {players !== null ? players : "—"}
              </p>
              <p className="mt-1 text-xs text-[#8e8379]">
                {players !== null ? "Live community count" : "Live count unavailable"}
              </p>
            </div>
          </div>

          <div className="py-7 md:px-8">
            <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.22em] text-[#99877a]">
              Wipe schedule
            </p>
            <WipeCountdown />
          </div>

        </div>
      </section>


      {/* INTRODUCTION / LIGHTHOUSE */}

      <section className="relative border-b border-[#765039]/30 bg-[#0a0908]">

        <div className="mx-auto grid max-w-[1440px] items-center gap-0 px-6 py-20 sm:px-10 lg:grid-cols-2 lg:px-16 lg:py-28">

          <div className="relative z-10 py-8 lg:py-12 lg:pr-16">

            <p className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.28em] text-[#d17b49]">
              <span className="h-px w-8 bg-[#d17b49]" />
              The RR1 experience
            </p>

            <h2 className="mt-7 max-w-xl text-4xl font-black uppercase leading-[0.98] tracking-[-0.045em] text-white sm:text-6xl">
              Every wipe
              <span className="block text-[#d16c39]">writes a story.</span>
            </h2>

            <p className="mt-7 max-w-lg text-sm leading-8 text-[#aaa198]">
              From the first foundations to the final fights, RR1 is
              built around the moments that make Rust worth playing.
              Get involved, find your people and make the next wipe count.
            </p>

            <Link
              href="/shop"
              className="mt-9 inline-flex items-center gap-4 border-b border-[#c16b3d] pb-3 text-[10px] font-black uppercase tracking-[0.2em] text-[#e4a174] transition hover:text-white"
            >
              Explore the network
              <ArrowRight className="h-4 w-4" />
            </Link>

          </div>

          <div className="relative min-h-[340px] overflow-hidden border border-[#765039]/35 sm:min-h-[480px]">

            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-[1.035]"
              style={{ backgroundImage: "url('/rr1-lighthouse.webp')" }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10" />
            <div className="absolute inset-0 border-[12px] border-black/10" />

            <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between p-6 sm:p-8">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#e7a06f]">
                  RR1 / The world
                </p>
                <p className="mt-2 text-xl font-black uppercase tracking-tight text-white">
                  Find your ground.
                </p>
              </div>
              <span className="border border-white/30 bg-black/30 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                Console Edition
              </span>
            </div>

          </div>

        </div>
      </section>


      {/* CHRISTMAS SHOWDOWN */}

      <section className="border-b border-[#765039]/30 bg-[#100c09]">

        <div className="mx-auto max-w-[1440px] px-6 py-12 sm:px-10 lg:px-16">

          <div className="relative flex flex-col justify-between gap-6 overflow-hidden border border-[#95603d]/45 bg-[#15100c] p-7 sm:p-9 md:flex-row md:items-center">

            <div className="absolute bottom-0 left-0 top-0 w-1 bg-[#c56b3b]" />

            <div className="relative">
              <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#d18a55]">
                RR1 seasonal event
              </p>

              <h2 className="mt-3 text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
                Christmas Showdown
              </h2>

              <p className="mt-2 text-sm text-[#aaa198]">
                £500 cash prize · 7–31 December 2026
              </p>
            </div>

            <Link
              href="/christmas-showdown"
              className="relative inline-flex shrink-0 items-center justify-center gap-4 border border-[#a85c35] px-6 py-4 text-[10px] font-black uppercase tracking-[0.17em] text-[#e9a36e] transition hover:bg-[#a85c35] hover:text-white"
            >
              View event
              <ArrowRight className="h-4 w-4" />
            </Link>

          </div>
        </div>
      </section>


      {/* SERVER SECTION */}

      <section className="border-b border-[#765039]/30 bg-[#0b0908] py-20 sm:py-24">

        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">

          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#d17b49]">
                The network
              </p>

              <h2 className="mt-4 text-4xl font-black uppercase tracking-[-0.04em] text-white sm:text-5xl">
                Get in the game.
              </h2>
            </div>

            <p className="max-w-md text-sm leading-7 text-[#9c938a]">
              Find the information you need before joining the fight.
              Keep up with the network and prepare for the next wipe.
            </p>

          </div>

          <ServerSection />

        </div>
      </section>


      {/* STORE */}

      <section className="bg-[#090807] py-20 sm:py-28">

        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">

          <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#d17b49]">
                RustySpoons store
              </p>

              <h2 className="mt-4 text-4xl font-black uppercase tracking-[-0.04em] text-white sm:text-6xl">
                The armory.
              </h2>

              <p className="mt-5 max-w-lg text-sm leading-7 text-[#9c938a]">
                Browse the available kits and packages.
                Get equipped and get back out there.
              </p>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-3 border-b border-[#c47b4c] pb-3 text-[10px] font-black uppercase tracking-[0.18em] text-[#e3a16d] transition hover:text-white"
            >
              Browse the store
              <ArrowRight className="h-4 w-4" />
            </Link>

          </div>

          <ProductsGrid />

        </div>
      </section>


      {/* COMMUNITY */}

      <section className="relative overflow-hidden border-y border-[#765039]/30 bg-[#120d09]">

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_50%,rgba(173,77,36,0.12),transparent_55%)]" />

        <div className="relative mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-6 py-16 sm:px-10 md:flex-row md:items-center lg:px-16">

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#d17b49]">
              The community
            </p>

            <h2 className="mt-4 text-3xl font-black uppercase tracking-tight text-white sm:text-5xl">
              See you on wipe day.
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#a49a90]">
              Join the RustySpoons Discord for announcements,
              events, updates and everything happening across RR1.
            </p>
          </div>

          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-4 bg-[#c45c2d] px-8 py-4 text-[10px] font-black uppercase tracking-[0.18em] text-white transition hover:bg-[#e07842]"
          >
            <MessageCircle className="h-4 w-4" />
            Join the community
            <ArrowRight className="h-4 w-4" />
          </a>

        </div>
      </section>


      {/* FOOTER */}

      <footer className="bg-[#080706]">

        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-6 py-9 text-[10px] text-[#80756b] sm:flex-row sm:items-center sm:px-10 lg:px-16">

          <p className="font-bold uppercase tracking-[0.2em] text-[#c4a18a]">
            RustySpoons Remastered
          </p>

          <p className="uppercase tracking-[0.12em]">
            RR1 Survival Network · Rust Console Edition
          </p>

        </div>

      </footer>

    </main>
  );
}
