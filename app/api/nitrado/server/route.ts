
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

    let playersOnline: number | null = null;

    const playerDebug: Record<string, unknown> = {
      requestSucceeded: false,
      httpStatus: null,
      responseStatus: null,
      dataKeys: [],
      playersType: "unavailable",
      samplePlayerKeys: [],
    };

    try {
      const playersResponse = await fetch(
        `https://api.nitrado.net/services/${serviceId}/gameservers/games/players`,
        {
          headers,
          cache: "no-store",
        }
      );

      playerDebug.httpStatus = playersResponse.status;

      const playersResult = await playersResponse.json();

      playerDebug.responseStatus = playersResult?.status ?? null;
      playerDebug.dataKeys = Object.keys(
        playersResult?.data ?? {}
      );

      const players = playersResult?.data?.players;

      playerDebug.playersType = Array.isArray(players)
        ? "array"
        : typeof players;

      if (Array.isArray(players)) {
        playerDebug.requestSucceeded = true;
        playerDebug.samplePlayerKeys = players[0]
          ? Object.keys(players[0])
          : [];

        playersOnline = players.filter(
          (player: { online?: boolean }) => player.online === true
        ).length;
      }
    } catch {
      playerDebug.error = "Could not read player API response";
    }

    return NextResponse.json({
      connected: true,
      status: server.status ?? "unknown",
      game: server.game_human ?? server.game ?? "Rust",
      maxPlayers: server.slots ?? null,
      playersOnline,
      playerDebug,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to contact Nitrado." },
      { status: 502 }
    );
  }
}
