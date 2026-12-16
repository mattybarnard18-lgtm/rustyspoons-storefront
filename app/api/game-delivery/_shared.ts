import { NextRequest, NextResponse } from "next/server";
import { botAuthorised, type Lookup } from "@/lib/kit-delivery";

export function denied(request: NextRequest) {
  if (!process.env.GAME_DELIVERY_API_KEY) {
    return NextResponse.json({ error: "Game delivery is not configured" }, { status: 503 });
  }
  if (!botAuthorised(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }
  return null;
}

/** Reads discord_id / player / kit_id from a query string or JSON body. */
export function readLookup(source: Record<string, unknown>): Lookup | string {
  const discordId = String(source.discord_id ?? "").trim();
  const player = String(source.player ?? "").trim().slice(0, 64);
  const rawKit = source.kit_id;
  const kitId = rawKit == null || rawKit === "" ? null : Number(rawKit);
  if (discordId && !/^\d{5,25}$/.test(discordId)) return "discord_id must be a Discord user ID";
  if (!discordId && !player) return "Send discord_id or player";
  if (kitId !== null && !Number.isSafeInteger(kitId)) return "kit_id must be a number";
  return { discordId: discordId || null, player: player || null, kitId };
}
