import { NextRequest, NextResponse } from 'next/server';
import { getDiscordCredentials, readSession } from '@/lib/discord-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const user = readSession(request);
  return NextResponse.json(
    { user, loginEnabled: getDiscordCredentials().configured },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}
