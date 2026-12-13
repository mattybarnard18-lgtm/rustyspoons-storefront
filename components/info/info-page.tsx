import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Route } from 'next';

const infoLinks: { href: Route; label: string }[] = [
  { href: '/rules' as Route, label: 'Server Rules' },
  { href: '/faq' as Route, label: 'FAQ' },
];

interface InfoPageProps {
  eyebrow: string;
  title: ReactNode;
  intro: ReactNode;
  current: string;
  children: ReactNode;
}

export function InfoPage({ eyebrow, title, intro, current, children }: InfoPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-3 font-display text-3xl font-extrabold uppercase text-white sm:text-5xl">{title}</h1>
      <div className="mt-4 text-sm leading-6 text-[#a1a1ab]">{intro}</div>

      <nav aria-label="Help pages" className="mt-6 flex flex-wrap gap-2">
        {infoLinks.map((link) => (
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

      <div className="mt-10 space-y-4">{children}</div>
    </div>
  );
}
