import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";
import { readSession } from "@/lib/discord-auth";
import { spin, spinSummary, SpinError } from "@/lib/prize-spins";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "private, no-store" };

// POST /api/prize-spins/spin  { tier }
// Spends one of the player's paid spins. The prize is picked here, saved, and
// can then be claimed with /claim on Discord.
export async function POST(request: NextRequest) {
  const user = readSession(request);
  if (!user) {
    return NextResponse.json({ error: "Log in with Discord to spin." }, { status: 401, headers: noStore });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;

  const client = await getDatabase().pool.connect();
  try {
    const result = await spin(client, user.id, body?.tier);
    const summary = await spinSummary(client, user.id);
    return NextResponse.json({ ...result, summary }, { headers: noStore });
  } catch (error) {
    if (error instanceof SpinError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: noStore });
    }
    console.error("Prize spin failed:", error);
    return NextResponse.json({ error: "The spin didn't go through and nothing was used. Try again." }, { status: 500, headers: noStore });
  } finally {
    client.release();
  }
}
