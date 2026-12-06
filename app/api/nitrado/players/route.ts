
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const token = process.env.NITRADO_API_TOKEN;
    const serviceId = process.env.NITRADO_SERVICE_ID;

    if (!token || !serviceId) {
      throw new Error('Missing Nitrado environment variables');
    }

    const url = new URL(
      `https://api.nitrado.net/services/${serviceId}/gameservers/file_server/list`
    );

    url.searchParams.set(
      'dir',
      '/games/ni12824036_1/ftproot/rustconsole/server/profile/logs'
    );

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    const result = await response.json();

    return NextResponse.json({
      status: response.status,
      result,
    });

  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
