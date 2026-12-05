
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const token = process.env.NITRADO_API_TOKEN;
  const serviceId = process.env.NITRADO_SERVICE_ID;

  if (!token || !serviceId) {
    return NextResponse.json(
      { error: "Nitrado configuration missing." },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `https://api.nitrado.net/services/${serviceId}/gameservers/games/players`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Could not retrieve players.", status: response.status },
        { status: 502 }
      );
    }

    const result = await response.json();
    const players = result?.data?.players;

    if (!Array.isArray(players)) {
      return NextResponse.json(
        { error: "Unexpected player data from Nitrado." },
        { status: 502 }
      );
    }

    const onlinePlayers = players.filter(
      (player: { online?: boolean }) => player.online === true
    );

    return NextResponse.json({
      connected: true,
      online: onlinePlayers.length,
      players: onlinePlayers.map(
        (player: { name?: string }) => player.name ?? "Unknown"
      ),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to contact Nitrado." },
      { status: 502 }
    );
  }
}

