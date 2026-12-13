"use client";

import { useEffect, useState } from "react";
import { PartyPopper } from "lucide-react";

// UK time is GMT over New Year, so these UTC instants are UK midnights.
const NEW_YEAR_START = Date.UTC(2026, 11, 27, 0, 0, 0); // 27 Dec 2026, 00:00
const NEW_YEAR_END = Date.UTC(2027, 0, 3, 0, 0, 0); // end of 2 Jan 2027
const NEW_YEAR_MIDNIGHT = Date.UTC(2027, 0, 1, 0, 0, 0);

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return [
    { label: "Days", value: Math.floor(total / 86400) },
    { label: "Hrs", value: Math.floor((total % 86400) / 3600) },
    { label: "Min", value: Math.floor((total % 3600) / 60) },
    { label: "Sec", value: total % 60 },
  ];
}

export function NewYearBanner() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  if (now === null || now < NEW_YEAR_START || now >= NEW_YEAR_END) return null;

  const celebrating = now >= NEW_YEAR_MIDNIGHT;

  return (
    <section className="relative overflow-hidden border-b border-[#1f1f25] bg-[#0d0d10]">
      <div className="absolute left-1/2 top-0 h-40 w-[700px] -translate-x-1/2 rounded-full bg-[#ffb347]/[0.08] blur-[90px]" />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-center gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#ffb347]/30 bg-[#ffb347]/10 text-[#ffb347]">
            <PartyPopper className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-extrabold uppercase text-white sm:text-2xl">
              {celebrating ? (
                <>
                  Happy New Year <span className="display-accent">2027.</span>
                </>
              ) : (
                <>
                  Countdown to <span className="display-accent">2027.</span>
                </>
              )}
            </p>
            <p className="mt-1 text-sm text-[#8b8b96]">
              {celebrating
                ? "Thanks for an incredible year on RR1. See you on the next wipe."
                : "See the new year in with the RR1 community. Midnight UK time."}
            </p>
          </div>
        </div>

        {!celebrating && (
          <div className="flex gap-2" aria-label="Time until New Year">
            {parts(NEW_YEAR_MIDNIGHT - now).map((part) => (
              <div
                key={part.label}
                className="min-w-[3.75rem] rounded-xl border border-[#1f1f25] bg-[#0a0a0c] px-3 py-2 text-center"
              >
                <p className="font-display text-2xl font-extrabold tabular-nums text-white">
                  {String(part.value).padStart(2, "0")}
                </p>
                <p className="text-[10px] font-medium uppercase tracking-wider text-[#6e6e78]">
                  {part.label}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
