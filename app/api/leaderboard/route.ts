import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const apiKey = process.env.TIP4SERV_LEADERBOARD_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Leaderboard is not configured' },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const period = searchParams.get('period') || 'all';

  const params = new URLSearchParams({
    page: '1',
    max_page: '50',
    sort: 'revenue',
  });

  if (period === 'month') {
    const now = new Date();
    const start = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
    );
    const end = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1) - 1
    );

    params.set(
      'date_filter',
      JSON.stringify([
        Math.floor(start.getTime() / 1000),
        Math.floor(end.getTime() / 1000),
      ])
    );
  } else if (period !== 'all') {
    return NextResponse.json(
      { error: 'Invalid leaderboard period' },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(
      `https://api.tip4serv.com/v1/store/customers?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: 'application/json',
        },
        next: { revalidate: 300 },
      }
    );

    if (!response.ok) {
      console.error('Tip4Serv leaderboard error:', response.status);
      return NextResponse.json(
        { error: 'Unable to load leaderboard' },
        { status: 502 }
      );
    }

    const data = await response.json();

    const customers = (data.customers || []).map(
      (customer: {
        username: string;
        total_revenue: number;
        payments: number;
        avatar?: string;
      }) => ({
        username: customer.username,
        totalRevenue: customer.total_revenue,
        payments: customer.payments,
        avatar: customer.avatar || null,
      })
    );

    return NextResponse.json({
      customers,
      currency: data.currency || 'GBP',
      period,
    });
  } catch (error) {
    console.error('Leaderboard request failed:', error);
    return NextResponse.json(
      { error: 'Unable to load leaderboard' },
      { status: 500 }
    );
  }
}
