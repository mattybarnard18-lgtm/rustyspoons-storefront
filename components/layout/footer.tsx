'use client';

import Link from 'next/link';
import { useStore } from '@/hooks/use-api';
import { FaFacebook, FaInstagram, FaYoutube, FaTwitch, FaDiscord, FaTiktok, FaSteam } from 'react-icons/fa';
import { SiX } from 'react-icons/si';
import type { Store } from '@/lib/schemas';
import { CookieSettingsButton } from '@/components/legal/cookie-settings';

interface FooterProps {
  initialStore?: Store | null;
}

export function Footer({ initialStore }: FooterProps) {
  const { data: fetchedStore } = useStore();
  const store = fetchedStore || initialStore;
  const currentYear = new Date().getFullYear();

  const socials = [
    { href: store?.social_medias?.discord, label: 'Discord', Icon: FaDiscord },
    { href: store?.social_medias?.youtube, label: 'YouTube', Icon: FaYoutube },
    { href: store?.social_medias?.tiktok, label: 'TikTok', Icon: FaTiktok },
    { href: store?.social_medias?.twitch, label: 'Twitch', Icon: FaTwitch },
    { href: store?.social_medias?.twitter, label: 'X', Icon: SiX },
    { href: store?.social_medias?.instagram, label: 'Instagram', Icon: FaInstagram },
    { href: store?.social_medias?.facebook, label: 'Facebook', Icon: FaFacebook },
    { href: store?.social_medias?.steam, label: 'Steam', Icon: FaSteam },
  ].filter((social) => Boolean(social.href));

  const linkClass = 'text-sm text-[#8b8b96] transition-colors hover:text-white';
  const title = store?.title || 'RustySpoons Remastered';

  return (
    <footer className="mt-auto border-t border-[#1f1f25] bg-[#0a0a0c]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <p className="font-display text-lg font-extrabold uppercase text-white">
              RustySpoons <span className="text-[var(--primary)]">RR1</span>
            </p>
            <p className="mt-3 max-w-sm text-sm leading-6 text-[#8b8b96]">
              Rust Console Edition community on PlayStation and Xbox.
              Weekly wipes every Monday, live events and kits to get you started.
            </p>

            {socials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {socials.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1f1f25] text-[#8b8b96] transition-colors hover:border-[#34343d] hover:text-white"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="eyebrow">Store</p>
            <div className="mt-4 flex flex-col gap-2.5">
              <Link href="/shop" className={linkClass}>Shop</Link>
              <Link href="/cart" className={linkClass}>Cart</Link>
              <Link href="/top-supporters" className={linkClass}>Top Supporters</Link>
            </div>
          </div>

          <div>
            <p className="eyebrow">Community</p>
            <div className="mt-4 flex flex-col gap-2.5">
              <Link href="/christmas-showdown" className={linkClass}>Christmas Showdown</Link>
              <Link href="/prize-spins" className={linkClass}>Prize Spins</Link>
              <Link href="/rules" className={linkClass}>Server Rules</Link>
              <Link href="/faq" className={linkClass}>FAQ</Link>
              <a href="https://discord.gg/rustyspoons" target="_blank" rel="noopener noreferrer" className={linkClass}>
                Discord
              </a>
              {store?.menu_links?.map((menuLink, index) => (
                <a
                  key={index}
                  href={menuLink.link.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {menuLink.title}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-[#1f1f25] pt-6">
          <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <Link href="/terms" className="text-[#8b8b96] transition-colors hover:text-white">Terms of Service</Link>
            <Link href="/privacy" className="text-[#8b8b96] transition-colors hover:text-white">Privacy Policy</Link>
            <Link href="/refund-policy" className="text-[#8b8b96] transition-colors hover:text-white">Refund Policy</Link>
            <CookieSettingsButton className="text-[#8b8b96] transition-colors hover:text-white" />
          </nav>
          <p className="mt-4 max-w-3xl text-xs leading-5 text-[#6e6e78]">
            {title} is an independent Rust Console Edition community and is not affiliated with, endorsed by or connected to
            Facepunch Studios, Double Eleven, Sony or Microsoft. All in-game items are digital, have no cash value and are
            non-transferable. Your statutory rights under UK consumer law are not affected.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2 text-xs text-[#6e6e78] sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {currentYear} {title}. All rights reserved.</p>
          <p>
            Payments powered by Tip4Serv ·{' '}
            <a
              href="https://github.com/Tip4Serv/duster-theme"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              Source
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
