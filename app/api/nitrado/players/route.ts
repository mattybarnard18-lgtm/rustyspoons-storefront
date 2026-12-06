
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const token = process.env.NITRADO_API_TOKEN;
    const serviceId = process.env.NITRADO_SERVICE_ID;

    if (!token || !serviceId) {
      throw new Error('Missing Nitrado environment variables');
    }

    const filePath =
      '/games/ni12824036_1/ftproot/rustconsole/server/profile/logs/public.log';

    // Step 1: Ask Nitrado for a temporary download token
    const seekUrl = new URL(
      `https://api.nitrado.net/services/${serviceId}/gameservers/file_server/seek`
    );

    seekUrl.searchParams.set('file', filePath);
    seekUrl.searchParams.set('offset', '-20000');
    seekUrl.searchParams.set('length', '20000');
    seekUrl.searchParams.set('mode', 'raw');

    const seekResponse = await fetch(seekUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    const seekResult = await seekResponse.json();

    if (!seekResponse.ok || seekResult.status !== 'success') {
      return NextResponse.json({
        success: false,
        step: 'request-download-token',
        httpStatus: seekResponse.status,
        result: seekResult,
      });
    }

    const downloadToken = seekResult.data?.token;

    if (!downloadToken?.url || !downloadToken?.token) {
      return NextResponse.json({
        success: false,
        step: 'read-download-token',
        result: seekResult,
      });
    }

    // Step 2: Download the actual log contents
    const downloadUrl = new URL(downloadToken.url);
    downloadUrl.searchParams.set('token', downloadToken.token);

    const fileResponse = await fetch(downloadUrl, {
      cache: 'no-store',
    });

    if (!fileResponse.ok) {
      throw new Error(
        `Log download failed: HTTP ${fileResponse.status}`
      );
    }

    const logText = await fileResponse.text();

    return NextResponse.json({
      success: true,
      characters: logText.length,
      logTail: logText.slice(-5000),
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
