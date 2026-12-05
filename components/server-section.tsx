
import { CalendarDays, Gamepad2, Search, Shield } from 'lucide-react';

export function ServerSection() {
  return (
    <section id="servers" className="relative py-20 bg-[#100f0d]">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-[#d69a45] uppercase tracking-[0.25em] text-sm font-bold mb-3">
            The RustySpoons Network
          </p>
          <h2 className="text-4xl md:text-5xl font-black text-white">
            OUR <span className="text-[#d69a45]">SERVER</span>
          </h2>
          <p className="text-[#b5aa9a] mt-4">
            Your next Rust Console adventure starts here.
          </p>
        </div>

        <div className="max-w-5xl mx-auto overflow-hidden rounded-2xl border border-[#d69a45]/30 bg-[#1b1814] shadow-[0_0_50px_rgba(214,154,69,0.07)]">

          <div className="relative p-8 md:p-12 bg-gradient-to-br from-[#4a321c] via-[#241b13] to-[#15120f]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(240,196,119,0.14),transparent_65%)]" />

            <div className="relative z-10">
              <span className="inline-flex rounded-full border border-[#d69a45]/40 bg-black/30 px-4 py-2 text-xs font-bold tracking-widest text-[#f0c477]">
                RR1 • FLAGSHIP SERVER
              </span>

              <h3 className="mt-6 text-3xl md:text-5xl font-black text-white">
                RUSTYSPOONS
                <span className="block text-[#f0c477]">
                  REMASTERED
                </span>
              </h3>

              <p className="mt-4 text-[#d1c2af]">
                Rust Console Edition • Community Server
              </p>
            </div>
          </div>

          <div className="p-6 md:p-10">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <Gamepad2 className="text-[#d69a45] mb-3" />
                <p className="text-[#a99a88] text-xs uppercase">Platform</p>
                <p className="text-white font-bold mt-1">Rust Console</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <CalendarDays className="text-[#d69a45] mb-3" />
                <p className="text-[#a99a88] text-xs uppercase">Wipe Schedule</p>
                <p className="text-white font-bold mt-1">Every 2 Weeks</p>
                <p className="text-[#d69a45] text-sm mt-1">
                  Thursday • 18:00 UK
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <Shield className="text-[#d69a45] mb-3" />
                <p className="text-[#a99a88] text-xs uppercase">Server</p>
                <p className="text-white font-bold mt-1">RR1</p>
              </div>

            </div>

            <div className="rounded-xl border border-[#d69a45]/20 bg-[#d69a45]/5 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Search className="text-[#f0c477]" />
                <h4 className="text-xl font-bold text-white">
                  How to Join
                </h4>     
<a
  href="https://discord.gg/rustyspoons"
  target="_blank"
  rel="noopener noreferrer"
  className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-[#d69a45]/50 bg-[#d69a45] px-6 py-4 font-bold text-[#15110b] transition-all hover:bg-[#f0c477] hover:-translate-y-1 hover:shadow-[0_0_25px_rgba(214,154,69,0.3)]"
>
  JOIN THE RUSTYSPOONS DISCORD
  <span>↗</span>
</a>

              </div>

              <ol className="space-y-3 text-[#c8bbaa] list-decimal list-inside">
                <li>Launch Rust Console Edition.</li>
                <li>Open the Community Servers browser.</li>
                <li>Search for RR1 RustySpoons Remastered.</li>
                <li>Select the server and join the adventure.</li>
              </ol>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
