import { NextResponse } from 'next/server';
import { getDatabase } from '@netlify/database';
import { fetchFromTip4Serv, apiCache } from '@/lib/api-client';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type PrizeRow = {
  prize_id: string;
  prize_name: string;
  rarity: string;
  standard_odds: string;
  boosted_odds: string;
  tier: number;
  kit_type: 'lifetime' | 'one_time' | null;
  product_id: number | null;
};

type ConfigRow = {
  enabled: boolean;
  spins_per_wipe_boosted: number;
  wipe_anchor: Date;
  wipe_interval_days: number;
};

async function getProductImages(): Promise<Record<number, string>> {
  const cacheKey = 'prize-spins:product-images';
  const cached = apiCache.get(cacheKey) as Record<number, string> | null;
  if (cached) return cached;

  try {
    const response = await fetchFromTip4Serv(
      '/store/products?page=1&max_page=100&details=false&only_enabled=true'
    );
    if (!response.ok) return {};
    const data = (await response.json()) as {
      products?: { id: number; image?: string | null }[];
    };
    const images: Record<number, string> = {};
    for (const product of data.products ?? []) {
      if (product.image) images[product.id] = product.image;
    }
    apiCache.set(cacheKey, images);
    return images;
  } catch {
    return {};
  }
}

function nextWipe(anchor: Date, intervalDays: number): string {
  const interval = intervalDays * 24 * 60 * 60 * 1000;
  const now = Date.now();
  let next = anchor.getTime();
  if (next <= now) {
    next += Math.ceil((now - next) / interval) * interval;
    if (next <= now) next += interval;
  }
  return new Date(next).toISOString();
}

export async function GET() {
  const db = getDatabase();
  const client = await db.pool.connect();

  try {
    const [prizes, config, images] = await Promise.all([
      client.query<PrizeRow>(
        `SELECT prize_id, prize_name, rarity, standard_odds, boosted_odds,
                tier, kit_type, product_id
         FROM public.prize_spin_prizes
         WHERE active = TRUE
         ORDER BY tier, display_order`
      ),
      client.query<ConfigRow>(
        `SELECT enabled, spins_per_wipe_boosted, wipe_anchor, wipe_interval_days
         FROM public.prize_spin_config WHERE id = 1`
      ),
      getProductImages(),
    ]);

    const cfg = config.rows[0] as ConfigRow | undefined;

    return NextResponse.json(
      {
        enabled: cfg?.enabled ?? false,
        boostedSpinsPerWipe: cfg?.spins_per_wipe_boosted ?? 2,
        nextWipe: cfg ? nextWipe(new Date(cfg.wipe_anchor), cfg.wipe_interval_days) : null,
        prizes: (prizes.rows as PrizeRow[]).map((row: PrizeRow) => ({
          id: row.prize_id,
          name: row.prize_name,
          rarity: row.rarity,
          standardOdds: Number(row.standard_odds),
          boostedOdds: Number(row.boosted_odds),
          tier: Number(row.tier),
          kitType: row.kit_type,
          productId: row.product_id,
          image: row.product_id ? images[row.product_id] ?? null : null,
        })),
      },
      { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } }
    );
  } catch (error) {
    console.error('Prize Spins database error:', error);
    return NextResponse.json({ error: 'Failed to load prize spins' }, { status: 500 });
  } finally {
    client.release();
  }
}
