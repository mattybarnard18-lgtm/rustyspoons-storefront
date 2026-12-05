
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
    const url = new URL(
      `https://api.nitrado.net/services/${serviceId}/gameservers/app_server`
    );

    url.searchParams.set("command", "serverinfo");

    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const body = await response.text();

    return NextResponse.json({
      httpStatus: response.status,
      responseBody: body.slice(0, 4000),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to contact Nitrado." },
      { status: 502 }
    );
  }
}
