import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";
import { readSession } from "@/lib/discord-auth";
import { createSpinOrder, SpinError } from "@/lib/prize-spins";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "private, no-store" };

// POST /api/prize-spins/orders
// Saves the spins the player is about to pay for against their Discord
// account. The Tip4Serv webhook marks the order paid, and the spins appear
// on /prize-spins.
export async function POST(request: NextRequest) {
  const user = readSession(request);
  if (!user) {
    return NextResponse.json({ error: "Log in with Discord first, so your spins and prizes are saved to you." }, { status: 401, headers: noStore });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "That order is not valid." }, { status: 400, headers: noStore });
  }

  const client = await getDatabase().pool.connect();
  try {
    const order = await createSpinOrder(client, {
      discordId: user.id,
      discordName: user.globalName || user.username || null,
      playerName: body.gamertag,
      tier: body.tier,
      quantity: body.quantity,
    });
    return NextResponse.json(order, { headers: noStore });
  } catch (error) {
    if (error instanceof SpinError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: noStore });
    }
    console.error("Creating prize spin order failed:", error);
    return NextResponse.json({ error: "Couldn't start your order. Try again in a minute." }, { status: 500, headers: noStore });
  } finally {
    client.release();
  }
}
