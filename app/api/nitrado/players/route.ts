
import { NextResponse } from 'next/server';
const { GameDig } = require('gamedig');


export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const state = await GameDig.query({
      type: 'rust',
      host: '46.251.234.74',
      port: 20070,
      givenPortOnly: true,
      socketTimeout: 5000,
      maxRetries: 1,
    });

    return NextResponse.json({
      success: true,
      players: state.numplayers,
      maxPlayers: state.maxplayers,
    });
  } catch (error) {
console.error('Rust server query failed:', error);

return NextResponse.json(
  {
    success: false,
    error: error instanceof Error ? error.message : String(error),
  },
  { status: 503 }
);
  
    return NextResponse.json(
      {
        success: false,
        error: 'Unable to retrieve live player count',
      },
      { status: 503 }
    );
  }
}
