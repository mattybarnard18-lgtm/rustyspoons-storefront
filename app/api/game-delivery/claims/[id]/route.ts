import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";
import { finishClaim } from "@/lib/kit-delivery";
import { denied } from "../../_shared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/game-delivery/claims/{claim_id}
// Body: { "status": "delivered" } or { "status": "failed", "error": "Player offline" }
// A failed claim gives the cooldown back so the player can try again.
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const blocked = denied(request);
  if (blocked) return blocked;

  const claimId = Number((await params).id);
  if (!Number.isSafeInteger(claimId) || claimId < 1) {
    return NextResponse.json({ error: "Invalid claim ID" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body" }, { status: 400 });
  }
  if (body?.status !== "delivered" && body?.status !== "failed") {
    return NextResponse.json({ error: 'status must be "delivered" or "failed"' }, { status: 400 });
  }

  try {
    const claim = await finishClaim(
      getDatabase().pool,
      claimId,
      body.status === "delivered",
      typeof body.error === "string" ? body.error : null
    );
    if (!claim) {
      return NextResponse.json({ error: "Claim not found or already reported" }, { status: 404 });
    }
    return NextResponse.json({ claim_id: claimId, status: claim.status });
  } catch (error) {
    console.error("Updating custom kit claim failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not update claim" }, { status: 500 });
  }
}
