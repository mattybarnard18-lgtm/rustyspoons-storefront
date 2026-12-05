
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const token = process.env.NITRADO_API_TOKEN;
  const serviceId = process.env.NITRADO_SERVICE_ID;

  if (!token || !serviceId) {
    return NextResponse.json(
      { error: "Nitrado environment variables are missing." },
      { status: 500 }
    );
  }

  const headers = {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };

  try {
    const response = await fetch(
      `https://api.nitrado.net/services/${serviceId}/gameservers`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Nitrado API request failed." },
        { status: 502 }
      );
    }

    const result = await response.json();
    const server = result?.data?.gameserver;

    if (!server) {
      return NextResponse.json(
        { error: "Nitrado did not return server details." },
        { status: 502 }
      );
    }

    // Fetch the live player list separately.
    let playersOnline: number | null = null;

    try {
      const playersResponse = await fetch(
        `https://api.nitrado.net/services/${serviceId}/gameservers/games/players`,
        {
          method: "GET",
          headers,
          cache: "no-store",
        }
      );

      if (playersResponse.ok) {
        const playersResult = await playersResponse.json();
        const players = playersResult?.data?.players;

        if (Array.isArray(players)) {
          playersOnline = players.filter(
            (player: { online?: boolean }) => player.online === true
          ).length;
        }
      }
    } catch {
      // Keep server status working if player data is unavailable.
    }

    return NextResponse.json({
      connected: true,
      status: server.status ?? "unknown",
      game: server.game_human ?? server.game ?? "Rust",
      maxPlayers: server.slots ?? null,
      playersOnline,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to contact Nitrado." },
      { status: 502 }
    );
  }
}
