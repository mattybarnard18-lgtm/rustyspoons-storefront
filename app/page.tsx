
import Link from "next/link";
import { ShoppingBag, Sparkles, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080706] text-white">

      {/* CENTRED CINEMATIC HERO */}
      <section className="relative isolate flex min-h-[780px] items-center justify-center overflow-hidden border-b border-[#9b5937]/25">

        {/* Atmospheric harbour background */}
        <div className="absolute inset-0 -z-20">
          <img
            src="/rr1-harbour.webp"
            alt="RustySpoons harbour"
            fetchPriority="high"
            className="h-full w-full object-cover object-center opacity-[0.17]"
          />
        </div>

        {/* Dark premium background */}
        <div className="absolute inset-0 -z-10 bg-[#080706]/75" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_42%,rgba(190,76,35,0.17),transparent_55%)]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/20 via-transparent to-black/70" />

        {/* Subtle atmospheric lights */}
        <div className="pointer-events-none absolute left-[15%] top-[22%] h-1 w-1 rounded-full bg-[#e7a66d] opacity-60 shadow-[0_0_12px_3px_rgba(231,166,109,0.35)]" />
        <div className="pointer-events-none absolute right-[19%] top-[34%] h-1 w-1 rounded-full bg-[#e7a66d] opacity-50 shadow-[0_0_12px_3px_rgba(231,166,109,0.3)]" />
        <div className="pointer-events-none absolute left-[28%] bottom-[24%] h-1 w-1 rounded-full bg-[#e47742] opacity-50" />
        <div className="pointer-events-none absolute right-[31%] bottom-[19%] h-1 w-1 rounded-full bg-[#e47742] opacity-40" />

        <div className="relative mx-auto flex w-full max-w-7xl flex-col items-center px-6 py-28 text-center">

          {/* Eyebrow */}
          <div className="mb-9 flex items-center gap-3">
            <span className="h-px w-8 bg-[#b76b43]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.38em] text-[#dca477] sm:text-xs">
              The RustySpoons Network
            </span>
            <span className="h-px w-8 bg-[#b76b43]" />
          </div>

          <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.4em] text-[#b9a99a] sm:text-xs">
            Rust Console Edition
          </p>

          {/* Main wordmark */}
          <h1 className="text-[clamp(4.5rem,13vw,11rem)] font-black uppercase leading-[0.77] tracking-[-0.085em]">
            <span className="block text-[#e47742] drop-shadow-[0_5px_35px_rgba(190,76,35,0.15)]">
              RUSTY
            </span>
            <span className="mt-3 block text-[#f2eee8]">
              SPOONS
            </span>
          </h1>

          {/* Brand signature */}
          <div className="mt-9 h-px w-20 bg-gradient-to-r from-transparent via-[#c8794e] to-transparent" />

          <p className="mt-7 max-w-lg text-sm leading-7 text-[#c5bbb1] sm:text-base">
            Survive the wipe. Build your legacy.
            Make your mark on RR1.
          </p>

          {/* Main actions */}
          <div className="mt-10 flex w-full flex-col justify-center gap-4 sm:w-auto sm:flex-row">

            <Link
              href="/shop"
              className="group flex items-center justify-center gap-4 border border-[#e18a54] bg-[#bd572d] px-9 py-4 text-xs font-black uppercase tracking-[0.15em] text-white shadow-[0_8px_35px_rgba(190,76,35,0.16)] transition duration-300 hover:-translate-y-1 hover:bg-[#df7540] hover:shadow-[0_12px_40px_rgba(190,76,35,0.28)]"
            >
              <ShoppingBag className="h-4 w-4" />
              Shop kits
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>

            {/* Prize Spins - route coming soon */}
            <button
              type="button"
              disabled
              title="Prize Spins coming soon"
              className="flex cursor-not-allowed items-center justify-center gap-4 border border-[#806044]/70 bg-black/45 px-9 py-4 text-xs font-black uppercase tracking-[0.15em] text-[#eee4d9]/65 backdrop-blur-sm"
            >
              <Sparkles className="h-4 w-4 text-[#d99a61]" />
              Prize spins · Coming soon
            </button>

          </div>

          {/* Footer signature */}
          <div className="mt-20 flex items-center gap-4 text-[9px] font-bold uppercase tracking-[0.28em] text-[#8e8175]">
            <span>RR1</span>
            <span className="h-1 w-1 rounded-full bg-[#bd7048]" />
            <span>Rust Console</span>
            <span className="h-1 w-1 rounded-full bg-[#bd7048]" />
            <span>Remastered</span>
          </div>

        </div>
        
        </section>
      
    </main>
  );
}
