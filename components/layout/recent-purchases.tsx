"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Gift, ShoppingBag, X } from "lucide-react";

import { useProducts } from "@/hooks/use-api";
import {
  ACTIVITY_GAP_MAX_MS,
  ACTIVITY_GAP_MIN_MS,
  ACTIVITY_MAX_PER_VISIT,
  ACTIVITY_SHOW_MS,
  type RecentActivity,
} from "@/lib/recent-activity";

const DISMISSED_KEY = "rr1-activity-dismissed";
const SHOWN_KEY = "rr1-activity-shown";
const FIRST_DELAY_MS = 8000;

function isHiddenPath(pathname: string) {
  return pathname.startsWith("/cart") || pathname.startsWith("/checkout");
}

function readShown(): string[] {
  try {
    const value = JSON.parse(sessionStorage.getItem(SHOWN_KEY) || "[]");
    return Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function timeAgo(iso: string, now: number) {
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  const rtf = new Intl.RelativeTimeFormat("en-GB", { numeric: "auto" });
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return rtf.format(-minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours < 24) return rtf.format(-hours, "hour");
  return rtf.format(-Math.round(hours / 24), "day");
}

export function RecentPurchases() {
  const pathname = usePathname() || "/";
  const hidden = isHiddenPath(pathname);

  const [activity, setActivity] = useState<RecentActivity[]>([]);
  const [current, setCurrent] = useState<(RecentActivity & { ago: string }) | null>(null);
  // Read on the client only; the popup renders nothing until a purchase shows,
  // so server and client markup stay the same.
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      return sessionStorage.getItem(DISMISSED_KEY) === "1";
    } catch {
      return false;
    }
  });
  const hiddenRef = useRef(hidden);

  useEffect(() => {
    hiddenRef.current = hidden;
  }, [hidden]);

  const { data: products } = useProducts(
    { maxPage: 100, onlyEnabled: true },
    { enabled: activity.length > 0 }
  );

  useEffect(() => {
    if (dismissed || readShown().length >= ACTIVITY_MAX_PER_VISIT) return;

    let active = true;
    fetch("/api/recent-activity")
      .then((res) => (res.ok ? res.json() : { activity: [] }))
      .then((data: { activity?: RecentActivity[] }) => {
        if (active && Array.isArray(data.activity)) setActivity(data.activity);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
    // Only fetch once per page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rotate through real recent activity: one popup every 15–25 seconds,
  // each shown for about 5 seconds, never repeating within a visit.
  useEffect(() => {
    if (dismissed || activity.length === 0) return;

    let showTimer: ReturnType<typeof setTimeout>;
    let hideTimer: ReturnType<typeof setTimeout>;
    let stopped = false;

    const schedule = (delay: number) => {
      showTimer = setTimeout(showNext, delay);
    };

    function showNext() {
      if (stopped) return;
      const shown = readShown();
      if (shown.length >= ACTIVITY_MAX_PER_VISIT) return;

      const next = activity.find((entry) => !shown.includes(entry.id));
      if (!next) return;

      const gap =
        ACTIVITY_GAP_MIN_MS +
        Math.random() * (ACTIVITY_GAP_MAX_MS - ACTIVITY_GAP_MIN_MS);

      // Skip while on cart/checkout or the tab is hidden, without using up a slot.
      if (hiddenRef.current || document.visibilityState !== "visible") {
        schedule(gap);
        return;
      }

      try {
        sessionStorage.setItem(SHOWN_KEY, JSON.stringify([...shown, next.id]));
      } catch {}

      setCurrent({ ...next, ago: timeAgo(next.at, Date.now()) });
      hideTimer = setTimeout(() => setCurrent(null), ACTIVITY_SHOW_MS);
      schedule(gap);
    }

    schedule(FIRST_DELAY_MS);

    return () => {
      stopped = true;
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [activity, dismissed]);

  const product = useMemo(() => {
    if (!current || current.type !== "purchase") return null;
    const list = products?.products || [];
    return (
      list.find((p) => current.productId !== null && p.id === current.productId) ||
      list.find((p) => p.name.trim().toLowerCase() === current.item.toLowerCase()) ||
      null
    );
  }, [current, products]);

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISSED_KEY, "1");
    } catch {}
    setDismissed(true);
    setCurrent(null);
  };

  const visible = !dismissed && !hidden && current;
  const href = (
    current?.type === "prize"
      ? "/prize-spins"
      : product
        ? `/product/${product.slug}`
        : "/shop"
  ) as Route;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-3 left-3 z-[45] w-[calc(100vw-5.5rem)] max-w-[300px] sm:bottom-5 sm:left-5 sm:w-auto sm:max-w-[340px]"
    >
      <AnimatePresence>
        {visible && (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="pointer-events-auto relative flex items-center gap-3 rounded-xl border border-[#26262e] bg-[#0e0e11]/95 p-2.5 pr-8 shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur"
          >
            <Link href={href} className="flex min-w-0 items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#1f1f25] bg-[#141418] text-[var(--primary)]">
                {product?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.image} alt="" className="h-full w-full object-cover" />
                ) : current.type === "prize" ? (
                  <Gift className="h-5 w-5" />
                ) : (
                  <ShoppingBag className="h-5 w-5" />
                )}
              </span>
              <span className="min-w-0 text-xs leading-5 text-[#a1a1ab] sm:text-[13px]">
                <span className="font-semibold text-white">{current.name}</span>{" "}
                {current.type === "prize" ? "just won " : "just bought "}
                <span className="font-semibold text-[var(--primary)]">{current.item}</span>
                {current.extraItems > 0 && ` + ${current.extraItems} more`}
                {current.type === "prize" && " from a Prize Spin"}
                <span className="block text-[11px] text-[#6e6e78]">
                  {current.ago}
                </span>
              </span>
            </Link>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Hide recent purchases"
              className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-md text-[#6e6e78] transition-colors hover:bg-[#1f1f25] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
