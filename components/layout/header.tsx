
'use client';

import Link from 'next/link';
import Image from 'next/image';
import type { Route } from 'next';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ShoppingCart,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

import { useStore } from '@/hooks/use-api';
import { useCart } from '@/hooks/use-cart';
import type { Store } from '@/lib/schemas';
import { DiscordLoginButton } from '@/components/auth/discord-login';

interface HeaderProps {
  initialStore?: Store | null;
}

const navigation: {
  label: string;
  href: Route;
}[] = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'Item Store', href: '/item-store' as Route },
  { label: 'Prize Spins', href: '/prize-spins' as Route },
  { label: 'Christmas Showdown', href: '/christmas-showdown' as Route },
  { label: 'Top Supporters', href: '/top-supporters' },
  { label: 'Rules', href: '/rules' as Route },
  { label: 'FAQ', href: '/faq' as Route },
];

export function Header({ initialStore }: HeaderProps) {
  const { data: fetchedStore } = useStore();
  const store = fetchedStore || initialStore;

  const cart = useCart();
  const pathname = usePathname();

  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const cartItemCount = mounted ? cart.getItemCount() : 0;

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.06] bg-[#0a0a0c]/75 backdrop-blur-[14px]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-6">

          {/* BRAND */}
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-3"
            aria-label="RustySpoons home"
          >
            <div className="relative h-9 w-9 overflow-hidden rounded-lg">
              <Image
                src={store?.logo || '/Fiery%20Rusted%20RR%20Crown%20Emblem.png'}
                alt={store?.title || 'RustySpoons'}
                fill
                sizes="36px"
                className="object-cover"
                unoptimized
              />
            </div>

            <span className="hidden font-display text-[15px] font-extrabold uppercase tracking-tight text-white min-[420px]:block">
              RustySpoons
              <span className="ml-1.5 text-[var(--primary)]">RR1</span>
            </span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-4 whitespace-nowrap lg:flex xl:gap-7"
          >
            {navigation.map((item) => {
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex h-16 items-center text-sm font-medium transition-colors ${
                    active ? 'text-white' : 'text-[#8b8b96] hover:text-white'
                  }`}
                >
                  {item.label}

                  {active && (
                    <motion.span
                      layoutId="navbar-active"
                      className="absolute inset-x-0 -bottom-px h-px bg-[var(--primary)]"
                    />
                  )}
                </Link>
              );
            })}

            {store?.menu_links?.map((item, index) => (
              <a
                key={`${item.link}-${index}`}
                href={item.link.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-[#8b8b96] transition-colors hover:text-white"
              >
                {item.title}
              </a>
            ))}
          </nav>

          {/* DESKTOP ACTIONS */}
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <a
              href="https://discord.gg/rustyspoons"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost h-10 px-3 lg:max-xl:hidden"
            >
              Discord
            </a>

            <DiscordLoginButton />

            <Link href="/cart" className="btn btn-glass h-10 px-4">
              <ShoppingCart size={16} />
              Cart
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--primary)] px-1.5 text-[10px] font-bold text-[#120a07]">
                {cartItemCount}
              </span>
            </Link>
          </div>

          {/* MOBILE ACTIONS */}
          <div className="flex items-center gap-2 md:hidden">
            <DiscordLoginButton compact />

            <Link
              href="/cart"
              aria-label={`Cart, ${cartItemCount} items`}
              className="btn btn-glass h-10 gap-2 px-3"
            >
              <ShoppingCart size={17} />
              <span className="text-xs font-bold">{cartItemCount}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="btn btn-glass h-10 w-10 px-0"
            >
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-white/[0.06] bg-[#0a0a0c] md:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto max-w-7xl px-4 py-3 sm:px-6"
            >
              {[...navigation.map((item) => ({ ...item, external: false })),
                ...(store?.menu_links?.map((item) => ({
                  label: item.title,
                  href: item.link.trim() as Route,
                  external: true,
                })) ?? []),
              ].map((item, index) => {
                const active = !item.external && isActive(item.href);
                const className = `flex items-center justify-between border-b border-white/[0.05] py-4 text-[15px] font-medium transition-colors ${
                  active ? 'text-white' : 'text-[#a6a6b0] hover:text-white'
                }`;
                const content = (
                  <>
                    <span className="flex items-center gap-3">
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />}
                      {item.label}
                    </span>
                    <ChevronRight size={16} className="text-[#6e6e78]" />
                  </>
                );

                return item.external ? (
                  <a
                    key={`${item.href}-${index}`}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className={className}
                  >
                    {content}
                  </a>
                ) : (
                  <Link
                    key={`${item.href}-${index}`}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={className}
                  >
                    {content}
                  </Link>
                );
              })}

              <div className="grid grid-cols-2 gap-2 pt-4 pb-2">
                <a
                  href="https://discord.gg/rustyspoons"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-glass"
                >
                  Discord
                </a>
                <Link
                  href="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-primary"
                >
                  <ShoppingCart size={16} />
                  Cart ({cartItemCount})
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
