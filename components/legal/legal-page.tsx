import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Route } from 'next';

export const LEGAL_LAST_UPDATED = '13 December 2026';
export const SUPPORT_DISCORD = 'https://discord.gg/rustyspoons';

const legalLinks: { href: Route; label: string }[] = [
  { href: '/terms', label: 'Terms' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/refund-policy', label: 'Refund Policy' },
];

interface LegalPageProps {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  current: string;
  children: ReactNode;
}

export function LegalPage({ eyebrow, title, intro, current, children }: LegalPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-3 font-display text-3xl font-extrabold uppercase text-white sm:text-4xl">
        {title}
      </h1>
      <div className="mt-4 text-sm leading-6 text-[#a1a1ab]">{intro}</div>
      <p className="mt-3 text-xs text-[#6e6e78]">Last updated: {LEGAL_LAST_UPDATED}</p>

      <nav aria-label="Legal pages" className="mt-6 flex flex-wrap gap-2">
        {legalLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={current === link.href ? 'page' : undefined}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              current === link.href
                ? 'border-[var(--primary)] text-white'
                : 'border-[#1f1f25] text-[#8b8b96] hover:border-[#34343d] hover:text-white'
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="mt-10 space-y-6">{children}</div>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-[#1f1f25] bg-[#0e0e11] p-6">
      <h2 className="font-display text-lg font-bold text-white">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-6 text-[#a1a1ab] [&_a]:text-[var(--primary)] [&_a]:underline [&_a:hover]:text-white [&_strong]:text-white [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}
