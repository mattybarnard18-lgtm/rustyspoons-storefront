import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";
import { readSession } from "@/lib/discord-auth";
import { listWins, spinSummary } from "@/lib/prize-spins";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "private, no-store" };

// GET /api/prize-spins/me
// The logged-in player's spins left on each tier and their recent wins.
export async function GET(request: NextRequest) {
  const user = readSession(request);
  if (!user) return NextResponse.json({ user: null }, { headers: noStore });

  const client = await getDatabase().pool.connect();
  try {
    const summary = await spinSummary(client, user.id);
    const wins = await listWins(client, user.id, { limit: 20 });
    return NextResponse.json(
      {
        user: { id: user.id },
        ...summary,
        wins: wins.map((w) => ({
          code: w.win_code,
          prizeId: w.prize_id,
          method: w.method,
          status: w.status,
          boosted: w.boosted,
          wonAt: w.won_at,
          test: w.test_purchase,
        })),
      },
      { headers: noStore }
    );
  } catch (error) {
    console.error("Loading prize spins for player failed:", error);
    return NextResponse.json({ error: "Couldn't load your spins." }, { status: 500, headers: noStore });
  } finally {
    client.release();
  }
}
