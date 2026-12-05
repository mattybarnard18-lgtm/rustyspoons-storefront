
"use client";

import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";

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

  return (
    <div className="rounded-2xl border border-[#d69a45]/30 bg-black/75 backdrop-blur-md p-6 text-center">
      <div className="flex items-center justify-center gap-2 text-sm font-bold tracking-[0.18em] text-[#d8d0c5] uppercase">
        <CalendarDays className="w-4 h-4 text-[#f0c477]" />
        Next Wipe
      </div>

      <div className="mt-3 grid grid-cols-4 gap-2">
        {[
          { label: "DAYS", value: days },
          { label: "HRS", value: hours },
          { label: "MIN", value: minutes },
          { label: "SEC", value: seconds },
        ].map((unit) => (
          <div key={unit.label}>
            <div className="text-2xl md:text-3xl font-black tabular-nums text-[#f0c477]">
              {String(unit.value).padStart(2, "0")}
            </div>
            <div className="mt-1 text-[10px] font-bold tracking-widest text-[#a99a88]">
              {unit.label}
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-[#a99a88] mt-3">
        18:00 UK TIME
      </p>
    </div>
  );
}
