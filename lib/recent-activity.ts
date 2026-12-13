// Shared types and timings for the "just bought" popup.

export type RecentActivity = {
  id: string;
  type: "purchase" | "prize";
  name: string;
  item: string;
  productId: number | null;
  extraItems: number;
  at: string;
};

export const ACTIVITY_WINDOW_DAYS = 7;
export const ACTIVITY_MAX_PER_VISIT = 6;
export const ACTIVITY_SHOW_MS = 5000;
export const ACTIVITY_GAP_MIN_MS = 15000;
export const ACTIVITY_GAP_MAX_MS = 25000;
