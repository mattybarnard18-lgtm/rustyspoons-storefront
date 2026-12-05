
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

  try {
    const response = await fetch(
      `https://api.nitrado.net/services/${serviceId}/gameservers`,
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
        { error: "Nitrado API request failed.", status: response.status },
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

    return NextResponse.json({
      connected: true,
      status: server.status ?? "unknown",
      game: server.game_human ?? server.game ?? "Rust",
      ip: server.ip ?? null,
      port: server.port ?? null,
      maxPlayers: server.slots ?? null,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to contact Nitrado." },
      { status: 502 }
    );
  }
}

