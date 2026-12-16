import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";
import { claimKits } from "@/lib/kit-delivery";
import { denied, readLookup } from "../_shared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/game-delivery/claim
// Body: { "discord_id": "123", "kit_id"?: 4, "deliver_to"?: "Gamertag" }
// Starts the cooldown and returns the console commands for each ready kit.
// The bot runs them, then reports back on /api/game-delivery/claims/{claim_id}.
export async function POST(request: NextRequest) {
  const blocked = denied(request);
  if (blocked) return blocked;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body" }, { status: 400 });
  }

  const lookup = readLookup(body ?? {});
  if (typeof lookup === "string") return NextResponse.json({ error: lookup }, { status: 400 });
  const deliverTo = typeof body.deliver_to === "string" ? body.deliver_to : null;

  const client = await getDatabase().pool.connect();
  try {
    const result = await claimKits(client, { ...lookup, deliverTo });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Claiming custom kits failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not claim kits" }, { status: 500 });
  } finally {
    client.release();
  }
}
