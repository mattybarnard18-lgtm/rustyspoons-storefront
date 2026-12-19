
"use client";

import { useEffect, useState } from "react";

// Any Monday works as the anchor: wipes repeat every 7 days from here.
const ANCHOR = new Date(Date.UTC(2026, 11, 21));
const WIPE_INTERVAL_DAYS = 7;
const WIPE_HOUR = 16;
const TIME_ZONE = "Europe/London";

function getLondonDate(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  return new Date(Date.UTC(
    get("year"),
    get("month") - 1,
    get("day")
  ));
}

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 86400000);
}

function londonTimeToUtc(date: Date, hour: number) {
  const guess = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    hour
  );

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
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

function getWipeSchedule(now: Date) {
  const today = getLondonDate(now);

  const daysSinceAnchor = Math.floor(
    (today.getTime() - ANCHOR.getTime()) / 86400000
  );

  const cycle = Math.floor(daysSinceAnchor / WIPE_INTERVAL_DAYS);

  const currentWipeDate = addDays(
    ANCHOR,
    cycle * WIPE_INTERVAL_DAYS
  );

  const currentWipe = londonTimeToUtc(
    currentWipeDate,
    WIPE_HOUR
  );

  let lastWipe: Date;
  let nextWipe: Date;

  if (currentWipe.getTime() <= now.getTime()) {
    lastWipe = currentWipe;
    nextWipe = londonTimeToUtc(
      addDays(currentWipeDate, WIPE_INTERVAL_DAYS),
      WIPE_HOUR
    );
  } else {
    lastWipe = londonTimeToUtc(
      addDays(currentWipeDate, -WIPE_INTERVAL_DAYS),
      WIPE_HOUR
    );
    nextWipe = currentWipe;
  }

  return { lastWipe, nextWipe };
}

function formatWipeDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

type WipeCountdownProps = {
  showLastWipe?: boolean;
};

export default function WipeCountdown({ showLastWipe = true }: WipeCountdownProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());

    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!now) {
    return (
      <div className="font-display text-3xl font-extrabold tabular-nums text-white/40">
        --:--:--
      </div>
    );
  }

  const { lastWipe, nextWipe } = getWipeSchedule(now);

  const remaining = Math.max(0, nextWipe.getTime() - now.getTime());

  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining / 3600000) % 24);
  const minutes = Math.floor((remaining / 60000) % 60);
  const seconds = Math.floor((remaining / 1000) % 60);

  const units = [
    { label: "d", value: days },
    { label: "h", value: hours },
    { label: "m", value: minutes },
    { label: "s", value: seconds },
  ];

  return (
    <div>
      <div
        className="flex items-baseline gap-2.5 font-display text-3xl font-extrabold tabular-nums text-white sm:text-[2rem]"
        aria-label={`Next wipe in ${days} days, ${hours} hours, ${minutes} minutes`}
      >
        {units.map((unit) => (
          <span key={unit.label}>
            {String(unit.value).padStart(2, "0")}
            <span className="ml-0.5 text-base font-semibold text-[#6e6e78]">
              {unit.label}
            </span>
          </span>
        ))}
      </div>

      <p className="mt-2 text-xs text-[#8b8b96]">
        Every Monday · 16:00 UK
        {showLastWipe && (
          <>
            <span className="mx-1.5 text-[#3a3a44]">/</span>
            Last wipe {formatWipeDate(lastWipe)}
          </>
        )}
      </p>
    </div>
  );
}
