
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const token = process.env.NITRADO_API_TOKEN;
    const serviceId = process.env.NITRADO_SERVICE_ID;

    if (!token || !serviceId) {
      throw new Error('Missing Nitrado environment variables');
    }

    const filePath = 'rustconsole/server/profile/logs/public.log';

    // Ask Nitrado for the latest section of the server log.
    const seekUrl = new URL(
      `https://api.nitrado.net/services/${serviceId}/gameservers/file_server/seek`
    );

    seekUrl.searchParams.set('file', filePath);
    seekUrl.searchParams.set('offset', '-65536');
    seekUrl.searchParams.set('length', '65536');
    seekUrl.searchParams.set('mode', 'raw');

    const seekResponse = await fetch(seekUrl.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

  if (!seekResponse.ok) {
  const errorDetails = await seekResponse.text();

  console.error('Nitrado seek error:', seekResponse.status, errorDetails);

  return NextResponse.json(
    {
      success: false,
      error: 'Nitrado file request failed',
      status: seekResponse.status,
      details: errorDetails.slice(0, 1000),
    },
    { status: 502 }
  );
}

    const seekResult = await seekResponse.json();
    const downloadToken = seekResult.data?.token;

    if (!downloadToken?.url || !downloadToken?.token) {
      throw new Error('Nitrado did not return a log download token');
    }

    // Download the requested section of the log.
    const downloadUrl = new URL(downloadToken.url);
    downloadUrl.searchParams.set('token', downloadToken.token);

    const logResponse = await fetch(downloadUrl.toString(), {
      cache: 'no-store',
    });

    if (!logResponse.ok) {
      throw new Error(`Log download failed: ${logResponse.status}`);
    }

    const logText = await logResponse.text();

    // Find the most recent playerlist JSON output.
    const lines = logText.split(/\r?\n/);

    let players: unknown[] | null = null;
    let latestTimestamp: string | null = null;

    for (let i = lines.length - 1; i >= 0; i--) {
      const line = lines[i];

      if (!line.includes('LOG: [\\n')) {
        continue;
      }

      const logPosition = line.indexOf('LOG: ');
      const jsonText = line
        .slice(logPosition + 5)
        .replace(/\\n/g, '\n');

      try {
        const parsed = JSON.parse(jsonText);

        if (
          Array.isArray(parsed) &&
          parsed.every(
            (player) =>
              player &&
              typeof player === 'object' &&
              typeof player.DisplayName === 'string'
          )
        ) {
          players = parsed;
          latestTimestamp = line.slice(0, logPosition).trim();
          break;
        }
      } catch {
        // Ignore log entries that aren't valid player lists.
      }
    }

    if (!players || !latestTimestamp) {
      throw new Error('No valid player list found in the latest log section');
    }

    return NextResponse.json({
      success: true,
      players: players.length,
      maxPlayers: 100,
      playerNames: players.map((player: any) => player.DisplayName),
      lastUpdated: latestTimestamp,
    });

  } catch (error) {
    console.error('Nitrado player count failed:', error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Unable to retrieve live player count',
      },
      { status: 503 }
    );
  }
}
