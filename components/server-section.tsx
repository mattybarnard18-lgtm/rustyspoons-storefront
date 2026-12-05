
"use client";

import { useEffect, useState } from "react";

import {
  CalendarDays,
  Gamepad2,
  Search,
  Users,
  Activity,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";

type ServerData = {
  connected: boolean;
  status: string;
  game: string;
  maxPlayers: number | null;
  playersOnline: number | null;
};

export function ServerSection() {
  const [server, setServer] = useState<ServerData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchServerStatus() {
      try {
        const response = await fetch("/api/nitrado/server", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Server status unavailable");
        }

        const data: ServerData = await response.json();

        if (active) {
          setServer(data);
        }
      } catch {
        if (active) {
          setServer(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchServerStatus();

    const interval = setInterval(fetchServerStatus, 60000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const isOnline = server?.connected && server.status === "started";

  return (
    <section id="servers" className="relative py-20 bg-[#100f0d]">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-[#d69a45] uppercase tracking-[0.25em] text-sm font-bold mb-3">
            THE RUSTYSPOONS NETWORK
          </p>
          <h2 className="text-4xl md:text-5xl font-black text-white">
            RR1 <span className="text-[#d69a45]">SERVER DASHBOARD</span>
          </h2>
          <p className="text-[#b5aa9a] mt-4">
            Everything you need to join the RustySpoons battlefield.
          </p>
        </div>

        <div className="max-w-6xl mx-auto overflow-hidden rounded-2xl border border-[#d69a45]/40 bg-[#191714] shadow-[0_0_50px_rgba(214,154,69,0.08)]">
          <div className="relative p-8 md:p-12 bg-gradient-to-br from-[#4a321c] via-[#241b13] to-[#15120f]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(240,196,119,0.18),transparent_65%)]" />

            <div className="relative z-10">
              <span className="inline-flex rounded-full border border-[#d69a45]/50 bg-black/30 px-4 py-2 text-xs font-bold tracking-widest text-[#f0c477]">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <Activity className="text-[#d69a45] mb-4" />
                <p className="text-[#a99a88] text-xs uppercase tracking-wider">
                  Server Status
                </p>
                <p className="text-white font-bold text-lg mt-2">
                  {loading
                    ? "Checking..."
                    : isOnline
                      ? "ONLINE"
                      : "UNAVAILABLE"}
                </p>
                <p className="text-[#a99a88] text-xs mt-1">
                  {loading
                    ? "Contacting Nitrado"
                    : isOnline
                      ? "Connected to Nitrado"
                      : "Unable to verify server"}
                </p>
                <span
                  className={`inline-block w-2 h-2 rounded-full mt-3 ${
                    isOnline ? "bg-green-500" : "bg-yellow-500"
                  }`}
                />
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <Users className="text-[#d69a45] mb-4" />
                <p className="text-[#a99a88] text-xs uppercase tracking-wider">
                  Players Online
                </p>
                <p className="text-white font-bold text-lg mt-2">
                  {loading
                    ? "Checking..."
                    : server?.playersOnline !== null &&
                        server?.playersOnline !== undefined
                      ? server.playersOnline
                      : "—"}
                </p>
                <p className="text-[#a99a88] text-xs mt-1">
                  {server?.playersOnline !== null &&
                  server?.playersOnline !== undefined
                    ? "Live player count"
                    : "Live count unavailable"}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <Gamepad2 className="text-[#d69a45] mb-4" />
                <p className="text-[#a99a88] text-xs uppercase tracking-wider">
                  Platform
                </p>
                <p className="text-white font-bold text-lg mt-2">
                  Rust Console
                </p>
                <p className="text-[#a99a88] text-xs mt-1">
                  Community Server
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <CalendarDays className="text-[#d69a45] mb-4" />
                <p className="text-[#a99a88] text-xs uppercase tracking-wider">
                  Wipe Schedule
                </p>
                <p className="text-white font-bold text-lg mt-2">
                  Every 14 Days
                </p>
                <p className="text-[#d69a45] text-xs mt-1">
                  3rd & 17th • 18:00 UK
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-xl border border-[#d69a45]/25 bg-[#d69a45]/[0.05] p-6">
                <div className="flex items-center gap-3 mb-5">
                  <Search className="text-[#f0c477]" />
                  <h4 className="text-xl font-bold text-white">
                    HOW TO JOIN RR1
                  </h4>
                </div>

                <ol className="space-y-3 text-[#c8bbaa] list-decimal list-inside">
                  <li>Launch Rust Console Edition.</li>
                  <li>Open the Community Servers browser.</li>
                  <li>Search RR1 RustySpoons Remastered.</li>
                  <li>Select the server and join the adventure.</li>
                </ol>
              </div>

              <div className="rounded-xl border border-[#d69a45]/25 bg-gradient-to-br from-[#302113] to-[#17130f] p-6 flex flex-col justify-between">
                <div>
                  <MessageCircle className="text-[#f0c477] mb-4" size={30} />

                  <h4 className="text-xl font-bold text-white">
                    JOIN THE COMMUNITY
                  </h4>

                  <p className="text-[#c8bbaa] mt-3 text-sm leading-relaxed">
                    Get wipe announcements, server updates, community news
                    and connect with other RustySpoons players.
                  </p>
                </div>

                <a
                  href="https://discord.gg/rustyspoons"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex items-center justify-center gap-3 rounded-xl bg-[#d69a45] px-6 py-4 font-bold text-[#15110b] transition-all hover:bg-[#f0c477] hover:-translate-y-1"
                >
                  JOIN RUSTYSPOONS DISCORD
                  <ArrowUpRight size={18} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
