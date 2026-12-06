
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const token = process.env.DISCORD_BOT_TOKEN;

    if (!token) {
      throw new Error('Missing DISCORD_BOT_TOKEN environment variable');
    }

    const channelId = '1564717215826321438';

    const response = await fetch(
      `https://discord.com/api/v10/channels/${channelId}`,
      {
        headers: {
          Authorization: `Bot ${token}`,
        },
        cache: 'no-store',
      }
    );

    const channel = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          error: channel.message || 'Discord API request failed',
          status: response.status,
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      channelName: channel.name,
      channelId: channel.id,
      channelType: channel.type,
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
