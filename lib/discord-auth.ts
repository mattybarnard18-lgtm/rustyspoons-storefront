import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { NextRequest, NextResponse } from 'next/server';

export const DISCORD_API_URL = 'https://discord.com/api/v10';
export const SESSION_COOKIE = 'rs_session';
export const STATE_COOKIE = 'rs_oauth_state';
export const LOGIN_STATE_PREFIX = 'login.';

const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const STATE_MAX_AGE = 60 * 10; // 10 minutes

export interface DiscordSessionUser {
  id: string;
  username: string;
  globalName: string | null;
  avatar: string | null;
}

interface SessionPayload extends DiscordSessionUser {
  exp: number;
}

export function getDiscordCredentials() {
  const clientId = process.env.DISCORD_CLIENT_ID || process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID || '';
  const clientSecret = process.env.DISCORD_CLIENT_SECRET || '';
  return { clientId, clientSecret, configured: Boolean(clientId && clientSecret) };
}

function signingKey(): Buffer | null {
  const { clientSecret } = getDiscordCredentials();
  if (!clientSecret) return null;
  // Derive a dedicated signing key so the client secret itself is never used directly.
  return createHmac('sha256', clientSecret).update('rustyspoons-session-v1').digest();
}

function sign(value: string): string | null {
  const key = signingKey();
  if (!key) return null;
  return createHmac('sha256', key).update(value).digest('base64url');
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function createSessionToken(user: DiscordSessionUser): string | null {
  const payload: SessionPayload = { ...user, exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = sign(body);
  return signature ? `${body}.${signature}` : null;
}

export function readSession(request: NextRequest): DiscordSessionUser | null {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [body, signature] = token.split('.');
  if (!body || !signature) return null;
  const expected = sign(body);
  if (!expected || !safeEqual(signature, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!payload.id || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return {
      id: payload.id,
      username: payload.username,
      globalName: payload.globalName ?? null,
      avatar: payload.avatar ?? null,
    };
  } catch {
    return null;
  }
}

const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export function setSessionCookie(response: NextResponse, token: string) {
  response.cookies.set(SESSION_COOKIE, token, { ...cookieBase, maxAge: SESSION_MAX_AGE });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, '', { ...cookieBase, maxAge: 0 });
}

/** Only allow same-site relative paths, to avoid open redirects. */
export function safeReturnPath(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return '/';
  if (value.startsWith('/api/')) return '/';
  return value.slice(0, 512);
}

export function createLoginState(returnTo: string) {
  const nonce = randomBytes(24).toString('base64url');
  return { state: `${LOGIN_STATE_PREFIX}${nonce}`, cookieValue: `${nonce}|${returnTo}` };
}

export function setStateCookie(response: NextResponse, value: string) {
  response.cookies.set(STATE_COOKIE, value, { ...cookieBase, maxAge: STATE_MAX_AGE });
}

export function clearStateCookie(response: NextResponse) {
  response.cookies.set(STATE_COOKIE, '', { ...cookieBase, maxAge: 0 });
}

/** Validates the returned state against the cookie and gives back the return path. */
export function verifyLoginState(request: NextRequest, state: string | null): string | null {
  const cookie = request.cookies.get(STATE_COOKIE)?.value;
  if (!state || !cookie || !state.startsWith(LOGIN_STATE_PREFIX)) return null;
  const nonce = state.slice(LOGIN_STATE_PREFIX.length);
  const sep = cookie.indexOf('|');
  if (sep < 0) return null;
  const cookieNonce = cookie.slice(0, sep);
  if (!nonce || !safeEqual(nonce, cookieNonce)) return null;
  return safeReturnPath(cookie.slice(sep + 1));
}

export function discordRedirectUri(request: NextRequest) {
  return `${request.nextUrl.origin}/api/oauth/discord/callback`;
}

export function withParam(path: string, key: string, value: string, origin: string) {
  const url = new URL(path, origin);
  url.searchParams.set(key, value);
  return url;
}
