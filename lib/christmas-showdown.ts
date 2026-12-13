// Christmas Showdown prize rules (shared by the API route and the page).

export const SHOWDOWN_PRIZE_POOL = 500;
export const SHOWDOWN_MIN_SPEND = 100;

// Standard split when all five places are filled (sums to £500).
export const SHOWDOWN_PRIZE_TIERS = [175, 125, 90, 65, 45] as const;
export const SHOWDOWN_WINNER_COUNT = SHOWDOWN_PRIZE_TIERS.length;

/**
 * Returns the prize for each qualifying rank (index 0 = 1st place).
 * Only spenders with at least £100 qualify, up to the top 5.
 * If fewer than 5 qualify, the full £500 is re-split among the qualifiers
 * in proportion to their places' standard amounts. Any rounding pennies go to 1st.
 */
export function calculateShowdownShares(spends: number[]): number[] {
  const qualifiers = spends
    .filter((spend) => spend >= SHOWDOWN_MIN_SPEND)
    .slice(0, SHOWDOWN_WINNER_COUNT).length;

  if (qualifiers === 0) return [];

  const weights = SHOWDOWN_PRIZE_TIERS.slice(0, qualifiers);
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  const poolPence = SHOWDOWN_PRIZE_POOL * 100;

  const pence = weights.map((w) => Math.floor((poolPence * w) / totalWeight));
  pence[0] += poolPence - pence.reduce((sum, p) => sum + p, 0);

  return pence.map((p) => p / 100);
}
