import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";
import { readSession } from "@/lib/discord-auth";
import { createOrder } from "@/lib/item-orders";
import { OrderError } from "@/lib/item-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "private, no-store" };

// POST /api/item-store/orders
// Prices the basket on the server and saves it against the logged-in Discord
// account. The returned order code goes to Tip4Serv with the payment, and the
// webhook uses it to mark the order paid so /claim can deliver it.
export async function POST(request: NextRequest) {
  const user = readSession(request);
  if (!user) {
    return NextResponse.json({ error: "Log in with Discord first, so /claim knows the items are yours." }, { status: 401, headers: noStore });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "That order is not valid." }, { status: 400, headers: noStore });
  }

  const client = await getDatabase().pool.connect();
  try {
    const order = await createOrder(client, {
      discordId: user.id,
      discordName: user.globalName || user.username || null,
      playerName: (body as Record<string, unknown>).gamertag,
      items: (body as Record<string, unknown>).items,
    });
    return NextResponse.json(
      {
        orderId: order.id,
        code: order.code,
        gamertag: order.playerName,
        total: order.quote.total / 100,
        subtotal: order.quote.subtotal / 100,
        discount: order.quote.discount / 100,
        lines: order.quote.lines,
      },
      { headers: noStore }
    );
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message }, { status: 400, headers: noStore });
    }
    console.error("Creating item store order failed:", error);
    return NextResponse.json({ error: "Couldn't start your order. Try again in a minute." }, { status: 500, headers: noStore });
  } finally {
    client.release();
  }
}
