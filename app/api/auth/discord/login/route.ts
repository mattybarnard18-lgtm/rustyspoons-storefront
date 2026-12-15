import { NextRequest, NextResponse } from 'next/server';
import {
  createLoginState,
  discordRedirectUri,
  getDiscordCredentials,
  safeReturnPath,
  setStateCookie,
  withParam,
} from '@/lib/discord-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const returnTo = safeReturnPath(request.nextUrl.searchParams.get('returnTo'));
  const { clientId, configured } = getDiscordCredentials();

  if (!configured) {
    return NextResponse.redirect(
      withParam(returnTo, 'discord_error', 'not_configured', request.nextUrl.origin),
    );
  }

  const { state, cookieValue } = createLoginState(returnTo);
  const authorizeUrl = new URL('https://discord.com/oauth2/authorize');
  authorizeUrl.searchParams.set('client_id', clientId);
  authorizeUrl.searchParams.set('redirect_uri', discordRedirectUri(request));
  authorizeUrl.searchParams.set('response_type', 'code');
  authorizeUrl.searchParams.set('scope', 'identify');
  authorizeUrl.searchParams.set('state', state);
  authorizeUrl.searchParams.set('prompt', 'none');

  const response = NextResponse.redirect(authorizeUrl);
  setStateCookie(response, cookieValue);
  return response;
}
