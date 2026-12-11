
<section className="relative isolate flex min-h-[680px] items-center overflow-hidden border-b border-[#9b5937]/30 bg-[#090706] sm:min-h-[740px]">

  {/* Harbour background */}
  <img
    src="/rr1-harbour.webp"
    alt="RustySpoons harbour"
    fetchPriority="high"
    className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
  />

  {/* Restrained cinematic shading */}
  <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/35 to-black/10" />
  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#090706]/75 via-transparent to-black/10" />

  <div className="mx-auto w-full max-w-[1450px] px-7 py-28 sm:px-14 lg:px-20">

    <div className="max-w-2xl">

      <p className="mb-7 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#e9a06e]">
        RR1 · Rust Console Edition
      </p>

      <h1 className="text-7xl font-black uppercase leading-[0.84] tracking-[-0.07em] text-white sm:text-8xl lg:text-[112px]">
        RUSTY
        <span className="block text-[#e47742]">SPOONS</span>
      </h1>

      <p className="mt-8 max-w-lg text-base leading-7 text-white/80 sm:text-lg">
        Build your base. Defend your ground. Make every wipe count.
      </p>

      <div className="mt-9 flex flex-wrap gap-3">

        <Link
          href="/shop"
          className="inline-flex items-center gap-4 bg-[#c85e30] px-7 py-4 text-xs font-bold uppercase tracking-[0.15em] text-white transition hover:bg-[#e47742]"
        >
          Enter the armory
          <ArrowRight className="h-4 w-4" />
        </Link>

        <a
          href={DISCORD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 border border-white/40 bg-black/25 px-7 py-4 text-xs font-bold uppercase tracking-[0.15em] text-white transition hover:border-[#e47742] hover:bg-black/50"
        >
          <MessageCircle className="h-4 w-4" />
          Join Discord
        </a>

      </div>

    </div>

  </div>

</section>
