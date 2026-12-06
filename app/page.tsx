
"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Flame,
  ShoppingBag,
  MessageCircle,
  Users,
  Activity,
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

          if (match) {
            count = Number(match[1]);
          }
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
    <main className="min-h-screen bg-[#080808] text-white">
      {/* CINEMATIC HERO */}
      <section className="relative min-h-[760px] md:min-h-[850px] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/Fiery Rusted RR Crown Emblem.png')",
          }}
        />

        <div className="absolute inset-0 bg-black/65" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/15 to-[#080808]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(214,154,69,0.20),transparent_65%)]" />

        <div className="relative z-10 container mx-auto px-4 pt-24 pb-16">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-[#f0c477] text-sm font-black tracking-[0.35em] uppercase mb-8">
              <Flame className="w-4 h-4" />
              THE RUSTYSPOONS NETWORK
            </div>

            <h1 className="font-black tracking-tighter leading-[0.85] mb-8">
              <span className="block text-6xl sm:text-7xl md:text-9xl text-[#f0c477] drop-shadow-[0_0_35px_rgba(214,154,69,0.25)]">
                RR1
              </span>
              <span className="block text-5xl sm:text-7xl md:text-8xl text-white mt-3">
                RUSTYSPOONS
              </span>
              <span className="block text-4xl sm:text-6xl md:text-7xl text-[#d69a45] mt-3">
                REMASTERED
              </span>
            </h1>

            <p className="text-[#c8bbaa] text-base md:text-xl tracking-[0.12em] uppercase mb-10">
              SURVIVE. DOMINATE. CONQUER.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/shop"
                className="group inline-flex items-center justify-center gap-3 px-10 py-5 rounded-xl bg-gradient-to-r from-[#98612e] via-[#d69a45] to-[#f0c477] text-[#17110a] font-black text-lg shadow-[0_0_35px_rgba(214,154,69,0.25)] hover:shadow-[0_0_45px_rgba(214,154,69,0.45)] hover:-translate-y-1 transition-all"
              >
                <ShoppingBag className="w-5 h-5" />
                ENTER THE STORE
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>

              <a
                href="https://discord.gg/rustyspoons"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 px-10 py-5 rounded-xl border border-[#d69a45]/60 bg-black/50 backdrop-blur text-[#f0c477] font-black text-lg hover:bg-[#d69a45]/15 hover:-translate-y-1 transition-all"
              >
                <MessageCircle className="w-5 h-5" />
                JOIN DISCORD
                <ArrowRight className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* HERO STAT CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-6xl mx-auto mt-24">
            {/* SERVER STATUS */}
            <div className="rounded-2xl border border-green-500/30 bg-black/75 backdrop-blur-md p-6 text-center shadow-[0_0_25px_rgba(34,197,94,0.07)]">
              <div className="flex items-center justify-center gap-2 text-sm font-bold tracking-[0.18em] text-[#d8d0c5] uppercase">
                <Activity className="w-4 h-4 text-green-400" />
                Server Status
              </div>

              <p className="text-3xl md:text-4xl font-black text-green-400 mt-3">
                ONLINE
              </p>

              <p className="text-xs text-[#a99a88] mt-2">
                Nitrado server connection
              </p>
            </div>

            {/* PLAYER COUNT */}
            <div className="rounded-2xl border border-[#d69a45]/30 bg-black/75 backdrop-blur-md p-6 text-center">
              <div className="flex items-center justify-center gap-2 text-sm font-bold tracking-[0.18em] text-[#d8d0c5] uppercase">
                <Users className="w-4 h-4 text-[#f0c477]" />
                Players Online
              </div>

              <p className="text-3xl md:text-4xl font-black text-white mt-3">
                {players !== null ? players : "—"}
              </p>

              <p className="text-xs text-[#a99a88] mt-2">
                {players !== null
                  ? "Live player count"
                  : "Connecting to live count..."}
              </p>
            </div>

            {/* LIVE WIPE COUNTDOWN */}
            <WipeCountdown />
          </div>
        </div>
      </section>

      {/* SERVER DASHBOARD */}
      <ServerSection />

      {/* STORE */}
      <section className="relative py-24">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#d69a45]/[0.025] to-transparent pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 text-[#d69a45] text-sm font-bold tracking-[0.25em] uppercase mb-4">
              <Flame className="w-4 h-4" />
              The Armory
            </div>

            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
              FEATURED <span className="text-[#d69a45]">PRODUCTS</span>
            </h2>

            <p className="text-[#b5aa9a] text-lg max-w-xl mx-auto">
              Find your next upgrade and get ready for the fight.
            </p>
          </div>

          <ProductsGrid />

          <div className="text-center mt-12">
            <Link
              href="/shop"
              className="inline-flex items-center gap-3 px-8 py-4 rounded-xl border border-[#d69a45]/50 text-[#f0c477] font-bold hover:bg-[#d69a45] hover:text-[#111111] transition-all"
            >
              VIEW ALL PRODUCTS
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FINAL COMMUNITY CTA */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="relative overflow-hidden rounded-3xl border border-[#d69a45]/30 bg-gradient-to-br from-[#302113] via-[#191510] to-[#101010] p-10 md:p-16 text-center">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(214,154,69,0.13),transparent_70%)] pointer-events-none" />

            <div className="relative z-10">
              <Flame className="w-12 h-12 text-[#d69a45] mx-auto mb-6" />

              <h2 className="text-3xl md:text-5xl font-black text-white mb-5">
                YOUR NEXT <span className="text-[#d69a45]">ADVENTURE</span>
                <br />
                STARTS HERE.
              </h2>

              <p className="text-[#b5aa9a] text-lg max-w-xl mx-auto mb-9">
                Gear up. Stand your ground. Become part of RustySpoons Remastered.
              </p>

              <Link
                href="/shop"
                className="inline-flex items-center gap-3 px-9 py-5 rounded-xl bg-[#d69a45] text-[#111111] font-black text-lg hover:bg-[#f0c477] hover:-translate-y-1 transition-all"
              >
                VISIT THE STORE
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default HomePage;
