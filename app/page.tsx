
import {
  ArrowRight,
  Flame,
  ShieldCheck,
  ShoppingBag,
  Crosshair,
  MessageCircle,
} from 'lucide-react';
import Link from 'next/link';
import { ProductsGrid } from '@/components/home/products-grid';
import { ServerSection } from '@/components/server-section';
import WipeCountdown from "@/components/wipe-countdown";

function HomePage() {
  return (
    <main className="min-h-screen bg-background">

      {/* HERO SECTION */}
      <section className="relative min-h-[620px] md:min-h-[720px] flex items-center overflow-hidden">

        {/* Cinematic hero background */}
<div
  className="absolute inset-0 bg-cover bg-center"
  style={{ backgroundImage: "url('/Fiery Rusted RR Crown Emblem.png')" }}
/>

{/* Dark overlay for readable text */}
<div className="absolute inset-0 bg-black/65" />

{/* Amber cinematic lighting */}
<div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-transparent to-black/30" />
<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(214,154,69,0.18),transparent_65%)]" />

        {/* Decorative amber lighting */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#d69a45]/10 blur-[140px] rounded-full" />

        <div className="container mx-auto px-4 relative z-10 py-24">

          <div className="max-w-5xl mx-auto text-center">

            {/* Brand badge */}
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#d69a45]/40 bg-[#d69a45]/10 mb-8">
              <Flame className="w-4 h-4 text-[#f0c477]" />
              <span className="text-sm font-bold tracking-[0.2em] text-[#f0c477] uppercase">
                RustySpoons Remastered
              </span>
            </div>

            {/* Main heading */}
            <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tight mb-6 leading-[1.05]">
              <span className="block text-white">
                SURVIVE.
              </span>

              <span className="block bg-gradient-to-r from-[#98612e] via-[#f0c477] to-[#d69a45] bg-clip-text text-transparent">
                DOMINATE.
              </span>
            </h1>

            <p className="text-lg md:text-2xl text-[#b5aa9a] max-w-2xl mx-auto mb-10 leading-relaxed">
              Gear up, secure your advantage and make your mark
              on RustySpoons Remastered.
            </p>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">

              <Link
                href="/shop"
                className="group inline-flex items-center justify-center gap-3 px-9 py-5 rounded-xl bg-gradient-to-r from-[#98612e] via-[#d69a45] to-[#f0c477] text-[#17110a] font-black text-lg shadow-[0_0_35px_rgba(214,154,69,0.2)] hover:shadow-[0_0_45px_rgba(214,154,69,0.4)] hover:-translate-y-1 transition-all"
              >
                <ShoppingBag className="w-5 h-5" />
                ENTER THE STORE
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>

              <a
  href="https://discord.gg/rustyspoons"
  target="_blank"
  rel="noopener noreferrer"
  className="inline-flex items-center justify-center gap-3 px-9 py-5 rounded-xl border border-[#d69a45]/40 bg-white/5 text-[#f0c477] font-bold text-lg hover:bg-[#d69a45]/10 hover:border-[#f0c477] transition-all"
>
  <MessageCircle className="w-5 h-5" />
  JOIN DISCORD
  <ArrowRight className="w-5 h-5" />
</a>

            </div>

            {/* Feature strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto mt-20">

              <div className="flex items-center justify-center gap-3 p-5 rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-sm">
                <ShieldCheck className="w-6 h-6 text-[#d69a45]" />
                <span className="text-sm font-semibold text-[#e7dfd3]">
                  PREMIUM PERKS
                </span>
              </div>

              <div className="flex items-center justify-center gap-3 p-5 rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-sm">
                <Flame className="w-6 h-6 text-[#d69a45]" />
                <span className="text-sm font-semibold text-[#e7dfd3]">
                  RUSTY SPOONS
                </span>
              </div>

              <div className="flex items-center justify-center gap-3 p-5 rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-sm">
                <ShoppingBag className="w-6 h-6 text-[#d69a45]" />
                <span className="text-sm font-semibold text-[#e7dfd3]">
                  EXCLUSIVE ITEMS
                </span>
              </div>

            </div>

          </div>
        </div>
      </section>
      
<WipeCountdown />
<ServerSection />
      {/* STORE PRODUCTS */}
      <section className="relative py-20">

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

            <p className="text-muted text-lg max-w-xl mx-auto">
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

      {/* FINAL CTA */}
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
