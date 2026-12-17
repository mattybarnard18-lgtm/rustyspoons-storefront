import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";
import { readSession } from "@/lib/discord-auth";
import { cleanName, KitError, quoteKit, sanitiseDraft } from "@/lib/custom-kit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "private, no-store" };
const MAX_PENDING_PER_HOUR = 20;

// POST /api/custom-kit/checkouts
// Saves the kit against the logged-in Discord account before checkout. The
// Tip4Serv webhook matches the payment back to it (same Discord ID and
// amount), so /claim can deliver exactly this kit.
export async function POST(request: NextRequest) {
  const user = readSession(request);
  if (!user) {
    return NextResponse.json({ error: "Log in with Discord first, so /claim knows the kit is yours." }, { status: 401, headers: noStore });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "That kit is not valid." }, { status: 400, headers: noStore });
  }

  let draft;
  let quote;
  try {
    draft = sanitiseDraft(body.draft);
    quote = quoteKit(draft);
  } catch (error) {
    const message = error instanceof KitError ? error.message : "That kit is not valid.";
    return NextResponse.json({ error: message }, { status: 400, headers: noStore });
  }
  if (!quote.ok) {
    return NextResponse.json({ error: "Add more to the kit before checking out." }, { status: 400, headers: noStore });
  }
  const player = cleanName(body.gamertag).slice(0, 64) || null;

  const client = await getDatabase().pool.connect();
  try {
    const recent = await client.query(
      `SELECT COUNT(*)::int AS n FROM public.custom_kit_checkouts
       WHERE discord_id = $1 AND created_at > NOW() - INTERVAL '1 hour'`,
      [user.id]
    );
    if (Number(recent.rows[0]?.n) >= MAX_PENDING_PER_HOUR) {
      return NextResponse.json({ error: "You've started a lot of checkouts. Wait a few minutes, then try again." }, { status: 429, headers: noStore });
    }
    const result = await client.query(
      `INSERT INTO public.custom_kit_checkouts (discord_id, player_name, draft, plan, price)
       VALUES ($1, $2, $3::jsonb, $4, $5) RETURNING id`,
      [user.id, player, JSON.stringify({ ...draft, name: quote.name }), draft.plan, (quote.price / 100).toFixed(2)]
    );
    return NextResponse.json(
      { checkoutId: Number(result.rows[0].id), price: quote.price / 100, name: quote.name, plan: draft.plan },
      { headers: noStore }
    );
  } catch (error) {
    console.error("Saving custom kit checkout failed:", error);
    return NextResponse.json({ error: "Couldn't start checkout. Try again in a minute." }, { status: 500, headers: noStore });
  } finally {
    client.release();
  }
}
