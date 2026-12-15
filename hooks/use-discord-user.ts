'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';

export interface DiscordUser {
  id: string;
  username: string;
  globalName: string | null;
  avatar: string | null;
}

interface MeResponse {
  user: DiscordUser | null;
  loginEnabled: boolean;
}

export function useDiscordUser() {
  const queryClient = useQueryClient();
  const query = useQuery<MeResponse>({
    queryKey: ['discord-user'],
    queryFn: async () => {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) return { user: null, loginEnabled: false };
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    queryClient.setQueryData<MeResponse>(['discord-user'], (prev) => ({
      loginEnabled: prev?.loginEnabled ?? true,
      user: null,
    }));
  };

  return {
    user: query.data?.user ?? null,
    loginEnabled: query.data?.loginEnabled ?? false,
    isLoading: query.isLoading,
    logout,
  };
}

export function discordLoginUrl(returnTo?: string) {
  const path =
    returnTo ??
    (typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/');
  return `/api/auth/discord/login?returnTo=${encodeURIComponent(path)}`;
}

export function discordAvatarUrl(user: DiscordUser, size = 64) {
  if (user.avatar) {
    const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=${size}`;
  }
  let index = 0;
  try {
    index = Number((BigInt(user.id) >> BigInt(22)) % BigInt(6));
  } catch {
    index = 0;
  }
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}

export function discordDisplayName(user: DiscordUser) {
  return user.globalName || user.username || 'Player';
}
