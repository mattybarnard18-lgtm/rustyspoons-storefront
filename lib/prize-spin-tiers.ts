// Prize Spins tiers and prices, shared by the page and the server.

export const PRIZE_SPIN_TIERS = [
  { id: 1, name: "Tier 1", subtitle: "Most popular", price: 3 },
  { id: 2, name: "Tier 2", subtitle: "Best balance", price: 5 },
  { id: 3, name: "Tier 3", subtitle: "Best rewards", price: 7 },
] as const;

export const MAX_SPINS_PER_ORDER = 20;

export function tierPrice(tier: number): number | null {
  return PRIZE_SPIN_TIERS.find((t) => t.id === tier)?.price ?? null;
}
