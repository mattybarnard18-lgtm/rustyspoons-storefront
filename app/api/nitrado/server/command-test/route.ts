
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const token = process.env.NITRADO_API_TOKEN;
  const serviceId = process.env.NITRADO_SERVICE_ID;

  if (!token || !serviceId) {
    return NextResponse.json(
      { error: "Nitrado configuration missing." },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `https://api.nitrado.net/services/${serviceId}/gameservers/app_server/command`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          command: "serverinfo",
        }),
        cache: "no-store",
      }
    );

    const result = await response.json().catch(() => null);

    return NextResponse.json({
      httpStatus: response.status,
      apiStatus: result?.status ?? "unknown",
      message: result?.message ?? null,
      commandAccepted: response.ok && result?.status === "success",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to contact Nitrado." },
      { status: 502 }
    );
  }
}
