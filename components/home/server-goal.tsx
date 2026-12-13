"use client";

import { useEffect, useState } from "react";
import { Server } from "lucide-react";

type GoalData = { raised: number; goal: number; month: string };

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

export function ServerGoal() {
  const [data, setData] = useState<GoalData | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/server-goal")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json && typeof json.raised === "number") setData(json);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!data || data.goal <= 0) return null;

  const percent = Math.min(100, Math.round((data.raised / data.goal) * 100));
  const reached = data.raised >= data.goal;

  return (
    <div className="mt-4 rounded-2xl border border-[#1f1f25] bg-[#0d0d10]/90 p-6 backdrop-blur">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1f1f25] text-[var(--primary)]">
            <Server className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-medium text-[#8b8b96]">{data.month} server costs</p>
            <p className="mt-0.5 text-sm text-white">
              <span className="font-display text-xl font-extrabold tabular-nums">
                {gbp.format(data.raised)}
              </span>
              <span className="text-[#6e6e78]"> of {gbp.format(data.goal)} raised</span>
            </p>
          </div>
        </div>
        <p className="text-xs text-[#8b8b96]">
          {reached
            ? "Goal reached. Thank you for keeping RR1 online!"
            : `${percent}% of this month's server costs covered`}
        </p>
      </div>
      <div
        className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#1f1f25]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={data.goal}
        aria-valuenow={Math.min(data.raised, data.goal)}
        aria-label="Monthly server costs raised"
      >
        <div
          className="h-full rounded-full bg-[var(--primary)] transition-[width] duration-700"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
