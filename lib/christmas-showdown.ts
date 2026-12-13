// Christmas Showdown prize rules (shared by the API route and the page).

export const SHOWDOWN_PRIZE_POOL = 500;
// Minimum spend to qualify. Each prize place is worth the same as this entry spend.
export const SHOWDOWN_MIN_SPEND = 100;
export const SHOWDOWN_WINNER_COUNT = 5;
export const SHOWDOWN_PRIZE_TIERS = Array.from(
  { length: SHOWDOWN_WINNER_COUNT },
  () => SHOWDOWN_PRIZE_POOL / SHOWDOWN_WINNER_COUNT
);

export type ShowdownResult = {
  /** True once qualifying players have spent at least the £500 pot in total. */
  potGoesAhead: boolean;
  qualifyingSpend: number;
  qualifiers: number;
  /** Prize per rank (index 0 = 1st). Empty while the pot is not going ahead. */
  shares: number[];
};

/**
 * Spends must be sorted highest first.
 * - Only players who spend at least £100 qualify.
 * - The pot only goes ahead if qualifying players' combined spend reaches £500.
 * - The top 5 qualifiers get £100 each. If fewer than 5 qualify, the full
 *   £500 is split equally between them (rounding pennies go to 1st).
 */
export function calculateShowdownResult(spends: number[]): ShowdownResult {
  const qualifying = spends.filter((spend) => spend >= SHOWDOWN_MIN_SPEND);
  const qualifyingSpend =
    Math.round(qualifying.reduce((sum, s) => sum + s, 0) * 100) / 100;
  const potGoesAhead = qualifyingSpend >= SHOWDOWN_PRIZE_POOL;
  const winners = Math.min(qualifying.length, SHOWDOWN_WINNER_COUNT);

  if (!potGoesAhead || winners === 0) {
    return { potGoesAhead, qualifyingSpend, qualifiers: qualifying.length, shares: [] };
  }

  const poolPence = SHOWDOWN_PRIZE_POOL * 100;
  const pence = Array.from({ length: winners }, () => Math.floor(poolPence / winners));
  pence[0] += poolPence - pence.reduce((sum, p) => sum + p, 0);

  return {
    potGoesAhead,
    qualifyingSpend,
    qualifiers: qualifying.length,
    shares: pence.map((p) => p / 100),
  };
}
