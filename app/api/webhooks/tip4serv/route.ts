
import { NextRequest, NextResponse } from "next/server";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { getDatabase } from "@netlify/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Tip4ServPayload = {
  event?: string;
  request_id?: string;
  created_at?: string;
  mode?: string;
  data?: {
    id?: string | number;
    type?: string | number;
    amount?: {
      total_paid?: string | number;
      currency?: string;
    };
    user?: {
      username?: string;
      discord_id?: string;
      discord_username?: string;
      steam_id?: string;
      steam_username?: string;
      eosid?: string;
    };
  };
};

function validSignature(
  body: string,
  timestamp: string,
  signature: string,
  secretBase64: string
): boolean {
  if (!/^\d+$/.test(timestamp)) return false;
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;

  const seconds = Number(timestamp);

  if (!Number.isSafeInteger(seconds)) return false;
  if (Math.abs(Date.now() / 1000 - seconds) > 300) return false;

  const secret = Buffer.from(secretBase64, "base64");
  if (secret.length === 0) return false;

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest();

  const received = Buffer.from(signature, "hex");

  return (
    received.length === expected.length &&
    timingSafeEqual(received, expected)
  );
}

function makeCustomerKey(user: NonNullable<Tip4ServPayload["data"]>["user"], paymentId: string) {
  const identity =
    (user?.discord_id && `discord:${user.discord_id}`) ||
    (user?.steam_id && `steam:${user.steam_id}`) ||
    (user?.eosid && `eos:${user.eosid}`) ||
    (user?.username && `username:${user.username.trim().toLowerCase()}`) ||
    `payment:${paymentId}`;

  return createHash("sha256").update(identity).digest("hex");
}

export async function POST(request: NextRequest) {
  const secret = process.env.TIP4SERV_WEBHOOK_SECRET;

  if (!secret) {
    console.error("Tip4Serv webhook secret is not configured.");
    return NextResponse.json(
      { error: "Webhook is not configured" },
      { status: 500 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || 0);

  if (contentLength > 1_000_000) {
    return NextResponse.json(
      { error: "Request too large" },
      { status: 413 }
    );
  }

  const body = await request.text();
  const timestamp = request.headers.get("X-Pay-Timestamp") || "";
  const signature = request.headers.get("X-Pay-Signature") || "";

  if (!validSignature(body, timestamp, signature, secret)) {
    return NextResponse.json(
      { error: "Invalid webhook signature or timestamp" },
      { status: 401 }
    );
  }

  let payload: Tip4ServPayload;

  try {
    payload = JSON.parse(body);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const eventType = payload.event;
  const requestId = payload.request_id;
  const data = payload.data;

  if (
    !requestId ||
    requestId.length > 200 ||
    !eventType ||
    !data?.id
  ) {
    return NextResponse.json(
      { error: "Missing required webhook fields" },
      { status: 400 }
    );
  }

  const isPayment = eventType === "payment.success";
  const isRefund =
    eventType === "payment.refund" ||
    eventType === "payment.refunded";

  if (!isPayment && !isRefund) {
    return NextResponse.json({
      received: true,
      ignored: true,
    });
  }

  const paymentId = String(data.id);

  if (paymentId.length > 200) {
    return NextResponse.json(
      { error: "Invalid payment ID" },
      { status: 400 }
    );
  }

  const mode = payload.mode === "live" ? "live" : "test";
  const db = getDatabase();
  const client = await db.pool.connect();

  try {
    await client.query("BEGIN");

    // Store the delivery ID once. Tip4Serv retries keep the same request_id.
    const eventResult = await client.query(
      `INSERT INTO public.tip4serv_events
        (request_id, event_type, payment_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (request_id) DO NOTHING
       RETURNING request_id`,
      [requestId, eventType, paymentId]
    );

    if (eventResult.rowCount === 0) {
      await client.query("COMMIT");

      return NextResponse.json({
        received: true,
        duplicate: true,
      });
    }

    if (isPayment) {
      // Only ordinary purchases are included. Subscription records
      // are not counted as individual purchases by this receiver.
      if (Number(data.type ?? 1) !== 1) {
        await client.query(
          `UPDATE public.tip4serv_events
           SET processed_at = NOW()
           WHERE request_id = $1`,
          [requestId]
        );

        await client.query("COMMIT");

        return NextResponse.json({
          received: true,
          ignored: "subscription",
        });
      }

      const amount = Number(data.amount?.total_paid);
      const currency = String(data.amount?.currency || "").toUpperCase();

      if (
        !Number.isFinite(amount) ||
        amount < 0 ||
        !/^[A-Z]{3}$/.test(currency)
      ) {
        throw new Error("Invalid payment amount or currency");
      }

      const user = data.user;
      const customerKey = makeCustomerKey(user, paymentId);

      const parsedDate = payload.created_at
        ? new Date(payload.created_at)
        : new Date();

      const paidAt = Number.isNaN(parsedDate.getTime())
        ? new Date()
        : parsedDate;

      // A refund may have arrived before the success event.
      const previousRefund = await client.query(
        `SELECT 1
         FROM public.tip4serv_events
         WHERE payment_id = $1
           AND event_type IN ('payment.refund', 'payment.refunded')
         LIMIT 1`,
        [paymentId]
      );

      const alreadyRefunded = previousRefund.rowCount > 0;

      await client.query(
        `INSERT INTO public.tip4serv_payments
          (
            payment_id,
            customer_key,
            display_name,
            amount,
            currency,
            payment_status,
            paid_at,
            refunded_at,
            mode,
            campaign_eligible,
            display_opt_in
          )
         VALUES ($1, $2, NULL, $3, $4, $5, $6, $7, $8, FALSE, FALSE)
         ON CONFLICT (payment_id)
         DO UPDATE SET
           customer_key = EXCLUDED.customer_key,
           amount = EXCLUDED.amount,
           currency = EXCLUDED.currency,
           payment_status = CASE
             WHEN public.tip4serv_payments.payment_status = 'refunded'
               OR EXCLUDED.payment_status = 'refunded'
             THEN 'refunded'
             ELSE 'paid'
           END,
           refunded_at = COALESCE(
             public.tip4serv_payments.refunded_at,
             EXCLUDED.refunded_at
           ),
           mode = EXCLUDED.mode,
           updated_at = NOW()`,
        [
          paymentId,
          customerKey,
          amount,
          currency,
          alreadyRefunded ? "refunded" : "paid",
          paidAt,
          alreadyRefunded ? new Date() : null,
          mode,
        ]
      );
    }

    if (isRefund) {
      await client.query(
        `UPDATE public.tip4serv_payments
         SET payment_status = 'refunded',
             refunded_at = NOW(),
             updated_at = NOW()
         WHERE payment_id = $1`,
        [paymentId]
      );
    }

    await client.query(
      `UPDATE public.tip4serv_events
       SET processed_at = NOW()
       WHERE request_id = $1`,
      [requestId]
    );

    await client.query("COMMIT");

    return NextResponse.json({
      received: true,
      processed: true,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error(
      "Tip4Serv webhook processing failed:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
