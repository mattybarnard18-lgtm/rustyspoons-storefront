import { NextRequest, NextResponse } from 'next/server';
import {
  DISCORD_API_URL,
  clearStateCookie,
  createSessionToken,
  discordRedirectUri,
  getDiscordCredentials,
  setSessionCookie,
  verifyLoginState,
  withParam,
} from '@/lib/discord-auth';

const CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;

export const dynamic = 'force-dynamic';

/**
 * Discord sends players back here after they approve the login.
 * The state is checked against a short-lived cookie set by /api/auth/discord/login,
 * then the player is signed in with a signed session cookie and sent back to the
 * page they came from. Their Discord ID is also passed along so checkout can fill it in.
 */
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const code = request.nextUrl.searchParams.get('code');
  const returnTo = verifyLoginState(request, request.nextUrl.searchParams.get('state'));

  const fail = (reason: string) => {
    const response = NextResponse.redirect(
      withParam(returnTo || '/', 'discord_error', reason, origin),
    );
    clearStateCookie(response);
    return response;
  };

  if (!returnTo) return fail('invalid_state');
  if (request.nextUrl.searchParams.get('error')) return fail('cancelled');
  if (!code) return fail('no_code');

  const { clientId, clientSecret, configured } = getDiscordCredentials();
  if (!configured) return fail('not_configured');

  try {
    const tokenResponse = await fetch(`${DISCORD_API_URL}/oauth2/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: discordRedirectUri(request),
      }),
    });
    if (!tokenResponse.ok) return fail('token_exchange');

    const { access_token: accessToken } = await tokenResponse.json();

    const userResponse = await fetch(`${DISCORD_API_URL}/users/@me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!userResponse.ok) return fail('get_user');

    const userData = await userResponse.json();
    const token = createSessionToken({
      id: String(userData.id),
      username: String(userData.username ?? ''),
      globalName: userData.global_name ?? null,
      avatar: userData.avatar ?? null,
    });
    if (!token) return fail('not_configured');

    const redirectUrl = new URL(returnTo, origin);
    if (redirectUrl.pathname === '/checkout') {
      redirectUrl.searchParams.set('discord_id', String(userData.id));
    }

    const response = NextResponse.redirect(redirectUrl);
    setSessionCookie(response, token);
    clearStateCookie(response);
    return response;
  } catch (error) {
    console.error('Discord login error:', error);
    return fail('unknown');
  }
}

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code) {
      return NextResponse.json({ error: 'No code provided' }, { status: 400 });
    }

    const redirectUri = process.env.NEXT_PUBLIC_DISCORD_REDIRECT_URI || `${request.nextUrl.origin}/api/oauth/discord/callback`;

    // Exchange code for access token
    const tokenResponse = await fetch(`${DISCORD_API_URL}/oauth2/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: CLIENT_ID || '',
        client_secret: CLIENT_SECRET || '',
        code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenResponse.ok) {
      return NextResponse.json({ error: 'Token exchange failed' }, { status: 400 });
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // Get user info
    const userResponse = await fetch(`${DISCORD_API_URL}/users/@me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!userResponse.ok) {
      return NextResponse.json({ error: 'Failed to get user info' }, { status: 400 });
    }

    const userData = await userResponse.json();
    return NextResponse.json({ id: userData.id });
  } catch (error) {
    console.error('Discord OAuth POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
