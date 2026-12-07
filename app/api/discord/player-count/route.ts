
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const token = process.env.DISCORD_BOT_TOKEN;

    if (!token) {
      throw new Error('Missing Discord bot token');
    }

    const channelId = '1579502171333071031';

    const response = await fetch(
      `https://discord.com/api/v10/channels/${channelId}`,
      {
        headers: {
          Authorization: `Bot ${token}`,
        },
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      throw new Error(`Discord returned HTTP ${response.status}`);
    }

    const channel = await response.json();

    if (typeof channel.name !== 'string') {
      throw new Error('Discord channel name is missing');
    }

    // Match the number immediately after the 🌐 symbol.
    const match = channel.name.match(/🌐\s*(\d+)/u);

    if (!match) {
      console.error('Could not parse Discord channel name:', channel.name);
      throw new Error('Player count not found in Discord channel name');
    }

    return NextResponse.json(
      {
        success: true,
        players: Number(match[1]),
        maxPlayers: 100,
        channelName: channel.name,
        updatedAt: new Date().toISOString(),
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error) {
    console.error('Discord player count error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
