import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";
import { listKits } from "@/lib/kit-delivery";
import { denied, readLookup } from "../_shared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/game-delivery/kits?discord_id=123 (or ?player=Gamertag)
// Lists the custom kits a player owns and when each can next be claimed.
export async function GET(request: NextRequest) {
  const blocked = denied(request);
  if (blocked) return blocked;

  const lookup = readLookup(Object.fromEntries(request.nextUrl.searchParams));
  if (typeof lookup === "string") return NextResponse.json({ error: lookup }, { status: 400 });

  try {
    const kits = await listKits(getDatabase().pool, lookup);
    return NextResponse.json({ kits });
  } catch (error) {
    console.error("Listing custom kits failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not load kits" }, { status: 500 });
  }
}
