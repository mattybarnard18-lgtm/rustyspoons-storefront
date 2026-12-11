
"use client";

import Link from "next/link";
import {
  ArrowRight,
  MessageCircle,
  ShoppingBag,
} from "lucide-react";

const DISCORD_URL = "https://discord.gg/rustyspoons";

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#090706] text-white">

      <section className="relative isolate min-h-[760px] overflow-hidden border-b border-[#9b5937]/40 bg-[#090706] sm:min-h-[850px]">

        {/* Actual harbour photograph */}
        <img
          src="/rr1-harbour.webp"
          alt="RustySpoons Rust Console harbour"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          fetchPriority="high"
        />

        {/* Cinematic overlays */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/35 to-black/5" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#090706] via-transparent to-black/15" />

        {/* Copper atmosphere */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_55%,rgba(190,76,35,0.20),transparent_55%)]" />

        <div className="relative mx-auto flex min-h-[760px] max-w-[1500px] items-center px-6 py-28 sm:min-h-[850px] sm:px-12 lg:px-20">

          <div className="max-w-3xl">

            <div className="mb-8 flex items-center gap-3">
              <span className="h-px w-12 bg-[#e17b45]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#f0b17e]">
                RR1 Survival Network · Rust Console Edition
              </span>
            </div>

            <p className="mb-5 text-xs font-bold uppercase tracking-[0.35em] text-white/80">
              Welcome to the world of
            </p>

            <h1 className="text-7xl font-black uppercase leading-[0.82] tracking-[-0.075em] text-white sm:text-8xl lg:text-[120px]">
              RUSTY
              <span className="block text-[#e47742]">SPOONS</span>
            </h1>

            <div className="mt-9 h-[3px] w-24 bg-gradient-to-r from-[#e47742] to-[#e7bd76]" />

            <p className="mt-8 max-w-xl text-base leading-8 text-white/85 sm:text-lg">
              Survive the wipe. Build your legacy. Fight for your ground.
              Welcome to RR1 — where every wipe brings a new story.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">

              <Link
                href="/shop"
                className="group inline-flex items-center gap-5 border border-[#e18a54] bg-[#c85e30] px-8 py-5 text-[11px] font-black uppercase tracking-[0.18em] text-white shadow-[0_8px_35px_rgba(190,76,35,0.25)] transition duration-300 hover:-translate-y-1 hover:bg-[#e07842]"
              >
                <ShoppingBag className="h-4 w-4" />
                Enter the armory
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-4 border border-white/50 bg-black/35 px-8 py-5 text-[11px] font-black uppercase tracking-[0.18em] text-white backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-[#e18a54] hover:bg-black/65"
              >
                <MessageCircle className="h-4 w-4" />
                Join the community
                <ArrowRight className="h-4 w-4" />
              </a>

            </div>

            <div className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/25 pt-7">

              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-white/75">
                <span className="mr-2 text-[#e18a54]">◆</span>
                Rust Console
              </span>

              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-white/75">
                <span className="mr-2 text-[#e18a54]">◆</span>
                RR1 Network
              </span>

              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-white/75">
                <span className="mr-2 text-[#e18a54]">◆</span>
                Community Events
              </span>

            </div>

          </div>

          <div className="absolute bottom-9 right-10 hidden text-right md:block">
            <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/60">
              RustySpoons Remastered
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#e6a16e]">
              RR1 / EST. Rust Console
            </p>
          </div>

        </div>
      </section>

    </main>
  );
}
