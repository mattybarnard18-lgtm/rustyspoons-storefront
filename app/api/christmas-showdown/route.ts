import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const TIME_ZONE = 'Europe/London';

const CAMPAIGN_START = { year: 2026, month: 12, day: 7 };
const CAMPAIGN_END_EXCLUSIVE = { year: 2027, month: 1, day: 1 };

function londonMidnightUtc(year: number, month: number, day: number) {
  const targetUtc = Date.UTC(year, month - 1, day);

  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(new Date(targetUtc));
  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  const londonRepresentationAsUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second')
  );

  return targetUtc - (londonRepresentationAsUtc - targetUtc);
}

export async function GET() {
  // This must remain disabled until the competition rules and entry
  // mechanism have been reviewed and approved.
  if (process.env.CHRISTMAS_SHOWDOWN_ENABLED !== 'true') {
    return NextResponse.json(
      {
        enabled: false,
        status: 'under_review',
        message: 'The RR1 Christmas Showdown is not open yet.',
        campaign: {
          prize: 500,
          currency: 'GBP',
          startDate: '2026-12-07',
          endDate: '2026-12-31',
          timeZone: TIME_ZONE,
          ranking: 'highest_eligible_net_spend',
        },
        customers: [],
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }

  const apiKey = process.env.TIP4SERV_LEADERBOARD_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { enabled: true, error: 'Christmas Showdown leaderboard is not configured' },
      { status: 500 }
    );
  }

  try {
    const start = londonMidnightUtc(
      CAMPAIGN_START.year,
      CAMPAIGN_START.month,
      CAMPAIGN_START.day
    );
    const endExclusive = londonMidnightUtc(
      CAMPAIGN_END_EXCLUSIVE.year,
      CAMPAIGN_END_EXCLUSIVE.month,
      CAMPAIGN_END_EXCLUSIVE.day
    );

    const params = new URLSearchParams({
      page: '1',
      max_page: '50',
      sort: 'revenue',
      date_filter: JSON.stringify([
        Math.floor(start / 1000),
        Math.floor((endExclusive - 1) / 1000),
      ]),
    });

    const response = await fetch(
      `https://api.tip4serv.com/v1/store/customers?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: 'application/json',
        },
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      console.error('Tip4Serv Christmas Showdown error:', response.status);
      return NextResponse.json(
        { enabled: true, error: 'Unable to load Christmas Showdown leaderboard' },
        { status: 502 }
      );
    }

    const data = await response.json();

    const customers = (data.customers || []).map(
      (customer: {
        username?: string;
        total_revenue?: number;
        payments?: number;
        avatar?: string;
      }) => ({
        username: customer.username || 'Supporter',
        totalRevenue: Number(customer.total_revenue || 0),
        payments: Number(customer.payments || 0),
        avatar: customer.avatar || null,
      })
    );

    return NextResponse.json(
      {
        enabled: true,
        status: 'active',
        campaign: {
          prize: 500,
          currency: data.currency || 'GBP',
          startDate: '2026-12-07',
          endDate: '2026-12-31',
          timeZone: TIME_ZONE,
          ranking: 'highest_eligible_net_spend',
        },
        customers,
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error) {
    console.error('Christmas Showdown request failed:', error);
    return NextResponse.json(
      { enabled: true, error: 'Unable to load Christmas Showdown leaderboard' },
      { status: 500 }
    );
  }
}
