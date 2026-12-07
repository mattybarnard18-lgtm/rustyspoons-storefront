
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

    const match = channel.name?.match(/🌐\s*(\d+)/u);

    if (!match) {
      throw new Error('Player count not found in Discord channel name');
    }

    return NextResponse.json({
      success: true,
      players: Number(match[1]),
      maxPlayers: 100,
      updatedAt: new Date().toISOString(),
    });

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
