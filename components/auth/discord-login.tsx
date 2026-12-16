'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { ChevronDown, LogOut, UserRound } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

import {
  discordAvatarUrl,
  discordDisplayName,
  discordLoginUrl,
  useDiscordUser,
} from '@/hooks/use-discord-user';

export function DiscordIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.317 4.369a19.8 19.8 0 0 0-4.885-1.515.074.074 0 0 0-.079.036c-.21.375-.444.864-.607 1.25a18.27 18.27 0 0 0-5.487 0c-.163-.386-.397-.875-.61-1.25a.077.077 0 0 0-.079-.036 19.74 19.74 0 0 0-4.885 1.515.07.07 0 0 0-.032.028C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 6.01 3.037.073.073 0 0 0 .084-.026c.462-.63.873-1.295 1.226-1.994a.07.07 0 0 0-.038-.097 13.1 13.1 0 0 1-1.872-.892.073.073 0 0 1-.007-.12c.126-.095.252-.194.373-.293a.072.072 0 0 1 .075-.01c3.928 1.793 8.18 1.793 12.062 0a.072.072 0 0 1 .075.009c.12.099.247.198.373.294a.073.073 0 0 1-.006.12c-.598.35-1.225.645-1.873.891a.07.07 0 0 0-.037.098c.353.698.765 1.363 1.225 1.993a.072.072 0 0 0 .084.028 19.86 19.86 0 0 0 6.01-3.037.071.071 0 0 0 .032-.056c.54-4.659-.91-8.7-3.847-12.291a.056.056 0 0 0-.033-.028ZM8.02 15.33c-1.183 0-2.157-.969-2.157-2.156 0-1.186.974-2.157 2.157-2.157 1.186 0 2.157.972 2.157 2.157 0 1.187-.971 2.156-2.157 2.156Zm7.975 0c-1.183 0-2.157-.969-2.157-2.156 0-1.186.974-2.157 2.157-2.157 1.186 0 2.157.972 2.157 2.157 0 1.187-.971 2.156-2.157 2.156Z" />
    </svg>
  );
}

/** Header button: "Log in" when signed out, avatar + menu when signed in. */
export function DiscordLoginButton({ compact = false }: { compact?: boolean }) {
  const { user, loginEnabled, isLoading, logout } = useDiscordUser();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (isLoading || (!user && !loginEnabled)) return null;

  if (!user) {
    return (
      <a
        href={discordLoginUrl()}
        onClick={(e) => {
          e.currentTarget.href = discordLoginUrl();
        }}
        aria-label="Log in with Discord"
        className="btn h-10 gap-2 bg-[#5865F2] px-3 text-white hover:bg-[#4752C4]"
      >
        <DiscordIcon size={17} />
        <span className={compact ? 'hidden sm:inline' : 'lg:max-xl:hidden'}>Log in</span>
      </a>
    );
  }

  const name = discordDisplayName(user);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Signed in as ${name}`}
        className="btn btn-glass h-10 gap-2 pl-1.5 pr-2.5"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={discordAvatarUrl(user)}
          alt=""
          width={28}
          height={28}
          className="h-7 w-7 rounded-full"
        />
        <span
          className={`max-w-[9rem] truncate text-sm font-semibold ${
            compact ? 'hidden' : 'lg:max-xl:hidden'
          }`}
        >
          {name}
        </span>
        <ChevronDown size={14} className="text-[#8b8b96]" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-xl border border-white/[0.08] bg-[#111114] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.06] p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={discordAvatarUrl(user, 96)}
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 rounded-full"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{name}</p>
                <p className="truncate text-xs text-[#8b8b96]">@{user.username}</p>
              </div>
            </div>
            <Link
              href={'/account' as Route}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-2 border-b border-white/[0.06] px-3 py-3 text-left text-sm text-[#a6a6b0] transition-colors hover:bg-white/[0.04] hover:text-white"
            >
              <UserRound size={15} />
              My account
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={async () => {
                setOpen(false);
                await logout();
              }}
              className="flex w-full items-center gap-2 px-3 py-3 text-left text-sm text-[#a6a6b0] transition-colors hover:bg-white/[0.04] hover:text-white"
            >
              <LogOut size={15} />
              Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
