
"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

type ServerData = {
  connected: boolean;
  status: string;
  game: string;
  maxPlayers: number | null;
};

type PlayerData = {
  success: boolean;
  players?: number;
  maxPlayers?: number;
};

export function ServerSection() {
  const [server, setServer] = useState<ServerData | null>(null);
  const [players, setPlayers] = useState<PlayerData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchServerStatus() {
      try {
        const response = await fetch("/api/nitrado/server", {
          cache: "no-store",
        });

        if (!response.ok) throw new Error("Server unavailable");

        const data: ServerData = await response.json();

        if (active) setServer(data);
      } catch {
        if (active) setServer(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    async function fetchPlayers() {
      try {
        const response = await fetch("/api/discord/player-count", {
          cache: "no-store",
        });

        if (!response.ok) throw new Error("Player count unavailable");

        const data: PlayerData = await response.json();

        if (active) setPlayers(data);
      } catch {
        if (active) setPlayers(null);
      }
    }

    fetchServerStatus();
    fetchPlayers();

    const interval = setInterval(() => {
      fetchServerStatus();
      fetchPlayers();
    }, 60000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const isOnline = server?.connected && server.status === "started";

  const playerCount =
    players?.success && typeof players.players === "number"
      ? players.players
      : null;

  const maxPlayers = players?.maxPlayers ?? server?.maxPlayers ?? 100;

  const fill =
    playerCount !== null && maxPlayers > 0
      ? Math.min(100, Math.round((playerCount / maxPlayers) * 100))
      : 0;

  const statusLabel = loading ? "Checking" : isOnline ? "Online" : "Offline";
  const statusColor = loading
    ? "bg-[#ffd60a]"
    : isOnline
      ? "bg-[#3ddc84]"
      : "bg-[#ff3b3b]";

  return (
    <div className="panel panel-hover overflow-hidden">
      <div className="relative h-40 overflow-hidden border-b border-[#1f1f25] sm:h-48">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60"
          style={{ backgroundImage: "url('/rr1-lighthouse.webp')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111114] via-[#111114]/40 to-transparent" />

        <div className="absolute left-5 top-5 flex gap-2">
          <span className="chip bg-black/50 backdrop-blur">
            <span className={`h-1.5 w-1.5 rounded-full ${statusColor}`} />
            {statusLabel}
          </span>
          <span className="chip bg-black/50 backdrop-blur">PS · Xbox</span>
        </div>
      </div>

      <div className="flex flex-col gap-6 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-[#6e6e78]">RR1 · Main server</p>
          <h3 className="mt-1 font-display text-xl font-extrabold uppercase text-white sm:text-2xl">
            RustySpoons Remastered
          </h3>

          <div className="mt-5 max-w-sm">
            <div className="flex items-baseline justify-between text-xs text-[#8b8b96]">
              <span>Players</span>
              <span className="font-semibold tabular-nums text-white">
                {playerCount !== null ? playerCount : "--"}
                <span className="text-[#6e6e78]"> / {maxPlayers}</span>
              </span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-[var(--primary)] transition-[width] duration-700"
                style={{ width: `${fill}%` }}
              />
            </div>
          </div>
        </div>

        <a href="/shop" className="btn btn-glass shrink-0">
          View store <ArrowUpRight size={16} />
        </a>
      </div>
    </div>
  );
}
