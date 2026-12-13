'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export function CookieSettingsButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        Cookie settings
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-settings-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#2a2a33] bg-[#0e0e11] p-6 text-left shadow-2xl"
          >
            <h2 id="cookie-settings-title" className="font-display text-xl font-bold text-white">
              Cookie settings
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#a1a1ab]">
              RustySpoons only uses essential storage to keep your cart and checkout working. We do not use analytics,
              advertising or tracking cookies.
            </p>

            <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-[#1f1f25] bg-[#0a0a0c] p-4">
              <div>
                <p className="text-sm font-semibold text-white">Strictly necessary</p>
                <p className="mt-0.5 text-xs text-[#8b8b96]">Cart, checkout and secure payment</p>
              </div>
              <span className="rounded-lg border border-[var(--primary)]/40 bg-[var(--primary)]/15 px-3 py-1.5 text-xs font-semibold text-[var(--primary)]">
                Always on
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-4 rounded-xl border border-[#1f1f25] bg-[#0a0a0c] p-4 opacity-70">
              <div>
                <p className="text-sm font-semibold text-white">Analytics &amp; advertising</p>
                <p className="mt-0.5 text-xs text-[#8b8b96]">Not used on this site</p>
              </div>
              <span className="rounded-lg border border-[#2a2a33] px-3 py-1.5 text-xs font-semibold text-[#8b8b96]">
                Off
              </span>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <Link
                href="/privacy"
                onClick={() => setOpen(false)}
                className="text-sm font-semibold text-white underline underline-offset-4 hover:text-[var(--primary)]"
              >
                Privacy details
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl border border-[#2a2a33] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#3a3a45]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
