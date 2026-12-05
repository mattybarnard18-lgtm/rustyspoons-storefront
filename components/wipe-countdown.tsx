
"use client";

import { useEffect, useState } from "react";

const ANCHOR = Date.UTC(2026, 11, 17);

function ukDateTimeToUtc(year: number, month: number, day: number, hour: number) {
  const guess = Date.UTC(year, month - 1, day, hour);

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(guess));

  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  const representedAsUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second")
  );

  return new Date(guess - (representedAsUtc - guess));
}

function getNextWipe(now: Date) {
  const todayParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const get = (type: string) =>
    Number(todayParts.find((part) => part.type === type)?.value);

  const today = Date.UTC(get("year"), get("month") - 1, get("day"));

  for (let i = 0; i <= 28; i++) {
    const date = new Date(today + i * 86400000);
    const difference = (date.getTime() - ANCHOR) / 86400000;

    if (difference >= 0 && difference % 14 === 0) {
      const target = ukDateTimeToUtc(
        date.getUTCFullYear(),
        date.getUTCMonth() + 1,
        date.getUTCDate(),
        18
      );

      if (target.getTime() > now.getTime()) return target;
    }
  }

  return ukDateTimeToUtc(2026, 12, 17, 18);
}

export default function WipeCountdown() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!now) return null;

  const target = getNextWipe(now);
  const remaining = Math.max(0, target.getTime() - now.getTime());

  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining / 3600000) % 24);
  const minutes = Math.floor((remaining / 60000) % 60);
  const seconds = Math.floor((remaining / 1000) % 60);

  const units = [
    { label: "DAYS", value: days },
    { label: "HOURS", value: hours },
    { label: "MINUTES", value: minutes },
    { label: "SECONDS", value: seconds },
  ];

  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <div className="rounded-2xl border border-[#98612e]/50 bg-[#191919] p-8 text-center shadow-[0_0_40px_rgba(214,154,69,0.08)]">
        <p className="mb-3 text-sm font-bold tracking-[0.3em] text-[#d69a45]">
          RR1 SERVER WIPE
        </p>

        <h2 className="mb-3 text-3xl font-black text-white md:text-4xl">
          THE NEXT WIPE IS COMING
        </h2>

        <p className="mb-8 text-sm text-[#a69d90]">
          Thursday 18:00 UK time · Every 14 days
        </p>

        <div className="mx-auto grid max-w-2xl grid-cols-2 gap-3 md:grid-cols-4">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="rounded-xl border border-[#35302a] bg-black/40 p-5"
            >
              <div className="text-4xl font-black tabular-nums text-[#d69a45] md:text-5xl">
                {String(unit.value).padStart(2, "0")}
              </div>
              <div className="mt-2 text-xs font-bold tracking-widest text-[#a69d90]">
                {unit.label}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 text-sm text-[#a69d90]">
          Prepare your base. Stock up. Get ready.
        </p>
      </div>
    </section>
  );
}
