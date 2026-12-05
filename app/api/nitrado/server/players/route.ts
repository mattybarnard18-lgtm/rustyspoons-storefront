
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

    const onlinePlayers = players.filter((player) => {
      const value = player.online;
      return value === true ||
        value === 1 ||
        (typeof value === "string" &&
          ["true", "1", "yes"].includes(value.toLowerCase()));
    });

    return NextResponse.json({
      connected: true,
      totalRecords: players.length,
      online: onlinePlayers.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to contact Nitrado." },
      { status: 502 }
    );
  }
}
