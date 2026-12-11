
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";

import { ProductsGrid } from "@/components/home/products-grid";
import { ServerSection } from "@/components/server-section";
import WipeCountdown from "@/components/wipe-countdown";

type PlayerData = {
  success?: boolean;
  players?: number;
  channelName?: string;
};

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
    <main className="min-h-screen bg-[#090807] text-[#f2eee8]">

      {/* HERO */}

      <section className="relative overflow-hidden border-b border-[#765039]/30">

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,rgba(173,77,36,0.16),transparent_55%)]" />

        <div className="absolute inset-0 opacity-[0.12] bg-[linear-gradient(90deg,transparent_49.9%,rgba(190,120,76,0.15)_50%,transparent_50.1%)] bg-[length:120px_100%]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-[1.1fr_0.9fr] md:py-36">

          <div>

            <div className="mb-8 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.25em] text-[#d17b49]">
              <span className="h-px w-9 bg-[#d17b49]" />
              RR1 Survival Network
            </div>

            <p className="mb-3 text-lg font-semibold uppercase tracking-[0.35em] text-[#b77a50]">
              Console Edition
            </p>

            <h1 className="text-6xl font-black uppercase leading-[0.88] tracking-[-0.065em] sm:text-7xl lg:text-8xl">
              RUSTY
              <br />
              <span className="text-[#d16c39]">SPOONS</span>
            </h1>

            <div className="mt-7 h-[2px] w-24 bg-[#c56b3b]" />

            <p className="mt-7 max-w-lg text-base leading-8 text-[#aaa198]">
              A Rust Console Edition survival network.
              Build your base, fight for control and make
              every wipe count.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">

              <Link
                href="/shop"
                className="inline-flex items-center gap-4 bg-[#c45c2d] px-7 py-4 text-xs font-black uppercase tracking-[0.16em] text-white transition hover:bg-[#e07842]"
              >
                Enter the armory
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href="https://discord.gg/rustyspoons"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 border border-[#765039]/60 px-7 py-4 text-xs font-bold uppercase tracking-[0.13em] text-[#e4d9cc] transition hover:border-[#d17b49] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Join Discord
              </a>

            </div>

          </div>

          {/* BRAND PANEL */}

          <div className="relative min-h-[300px] border border-[#765039]/35 bg-[#100d0a] p-6 sm:min-h-[390px] sm:p-9">

            <div className="absolute left-0 top-0 h-12 w-12 border-l border-t border-[#c16b3d]" />
            <div className="absolute bottom-0 right-0 h-12 w-12 border-b border-r border-[#c16b3d]" />

            <div className="flex h-full min-h-[250px] flex-col justify-between">

              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.22em] text-[#92725b]">
                <span>Network / RR1</span>
                <span>Est. Rust Console</span>
              </div>

              <div className="py-10 text-center">

                <p className="text-[100px] font-black leading-none tracking-[-0.09em] text-[#b95c32] sm:text-[140px]">
                  RR1
                </p>

                <div className="mx-auto mt-4 h-px w-28 bg-[#9d5836]" />

                <p className="mt-5 text-xs font-bold uppercase tracking-[0.32em] text-[#e1d5c8]">
                  RustySpoons Remastered
                </p>

              </div>

              <div className="flex items-center justify-between border-t border-[#765039]/30 pt-4 text-[10px] uppercase tracking-[0.15em] text-[#8c8177]">
                <span>Survive. Build. Dominate.</span>
                <span className="text-[#d17b49]">RR1</span>
              </div>

            </div>
          </div>

        </div>
      </section>


      {/* NETWORK INFORMATION */}

      <section className="border-b border-[#765039]/30 bg-[#0d0b09]">

        <div className="mx-auto grid max-w-7xl divide-y divide-[#765039]/30 px-6 md:grid-cols-3 md:divide-x md:divide-y-0">

          <div className="py-8 md:px-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9b8170]">
              Network
            </p>
            <p className="mt-3 text-2xl font-bold uppercase text-[#d17b49]">
              RR1 Console
            </p>
            <p className="mt-2 text-sm text-[#827a72]">
              Rust Console Edition
            </p>
          </div>

          <div className="py-8 md:px-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9b8170]">
              Players online
            </p>
            <p className="mt-3 text-3xl font-black tabular-nums text-white">
              {players !== null ? players : "—"}
            </p>
            <p className="mt-2 text-sm text-[#827a72]">
              {players !== null
                ? "Currently online"
                : "Live count unavailable"}
            </p>
          </div>

          <div className="py-8 md:px-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9b8170]">
              Wipe schedule
            </p>
            <div className="mt-3">
              <WipeCountdown />
            </div>
          </div>

        </div>
      </section>


      {/* CHRISTMAS SHOWDOWN */}

      <section className="mx-auto max-w-7xl px-6 py-12">

        <div className="flex flex-col justify-between gap-6 border border-[#765039]/40 bg-[#120e0b] p-6 md:flex-row md:items-center md:px-9">

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#c47b4c]">
              Current network event
            </p>

            <h2 className="mt-3 text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
              Christmas Showdown
            </h2>

            <p className="mt-2 text-sm text-[#a99b8e]">
              £500 cash prize · 7–31 December 2026
            </p>
          </div>

          <Link
            href="/christmas-showdown"
            className="inline-flex shrink-0 items-center justify-center gap-4 border border-[#a85c35] px-6 py-4 text-xs font-black uppercase tracking-[0.15em] text-[#e9a36e] transition hover:bg-[#a85c35] hover:text-white"
          >
            View event
            <ArrowRight className="h-4 w-4" />
          </Link>

        </div>
      </section>


      {/* SERVERS */}

      <section className="border-y border-[#765039]/25 bg-[#0b0908] py-20">

        <div className="mx-auto max-w-7xl px-6">

          <div className="mb-12 max-w-xl">

            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#c47b4c]">
              The network
            </p>

            <h2 className="mt-4 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl">
              Find your server.
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#9c938a]">
              Everything you need to get started on RustySpoons.
              Check out the network and prepare for your next wipe.
            </p>

          </div>

          <ServerSection />

        </div>
      </section>


      {/* SHOP */}

      <section className="bg-[#090807] py-24">

        <div className="mx-auto max-w-7xl px-6">

          <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#c47b4c]">
                RustySpoons store
              </p>

              <h2 className="mt-4 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl">
                The armory.
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-[#9c938a]">
                Browse available kits, supplies and server packages.
                Get ready before the next fight.
              </p>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-3 border-b border-[#c47b4c] pb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#e3a16d] transition hover:text-white"
            >
              Browse all products
              <ArrowRight className="h-4 w-4" />
            </Link>

          </div>

          <ProductsGrid />

        </div>
      </section>


      {/* COMMUNITY */}

      <section className="border-t border-[#765039]/30 bg-[#100c09]">

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-6 py-16 md:flex-row md:items-center">

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#c47b4c]">
              Stay connected
            </p>

            <h2 className="mt-3 text-3xl font-black uppercase text-white sm:text-4xl">
              Part of the network?
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[#a49a90]">
              Join the RustySpoons community for wipe announcements,
              updates, events and server information.
            </p>
          </div>

          <a
            href="https://discord.gg/rustyspoons"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-3 bg-[#c45c2d] px-8 py-4 text-xs font-black uppercase tracking-[0.15em] text-white transition hover:bg-[#e07842]"
          >
            Join the community
            <ArrowRight className="h-4 w-4" />
          </a>

        </div>

      </section>


      {/* FOOTER */}

      <footer className="border-t border-[#765039]/25 bg-[#080706]">

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-8 text-xs text-[#80756b] sm:flex-row sm:items-center">

          <p className="font-bold uppercase tracking-[0.18em]">
            RustySpoons Remastered
          </p>

          <p>
            RR1 Survival Network · Rust Console Edition
          </p>

        </div>

      </footer>

    </main>
  );
}
