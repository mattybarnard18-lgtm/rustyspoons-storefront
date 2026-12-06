
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const token = process.env.NITRADO_API_TOKEN;
    const serviceId = process.env.NITRADO_SERVICE_ID;

    if (!token || !serviceId) {
      throw new Error('Missing Nitrado environment variables');
    }

    const response = await fetch(
      `https://api.nitrado.net/services/${serviceId}/gameservers/games/players`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
        cache: 'no-store',
      }
    );

    const result = await response.json();

    if (!response.ok || result.status !== 'success') {
      return NextResponse.json({
        success: false,
        httpStatus: response.status,
        result,
      });
    }

    const players = result.data?.players;

    if (!Array.isArray(players)) {
      return NextResponse.json({
        success: false,
        error: 'Nitrado returned no players array',
        responseKeys: Object.keys(result.data || {}),
      });
    }

    const onlinePlayers = players.filter((player: any) =>
      player.online === true ||
      player.online === 1 ||
      player.online === '1' ||
      player.online === 'true'
    );

    return NextResponse.json({
      success: true,
      playersReturned: players.length,
      onlineCount: onlinePlayers.length,
      sampleFields: players[0] ? Object.keys(players[0]) : [],
      sampleOnlineValues: players.slice(0, 5).map(
        (player: any) => player.online ?? null
      ),
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
