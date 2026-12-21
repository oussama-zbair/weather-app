import { NextResponse } from 'next/server';
import { geocode, handleError, parseQuery } from '../../lib/openweather';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const q = parseQuery(params);
    const limit = Math.min(Math.max(Number(params.get('limit')) || 5, 1), 5);
    return NextResponse.json(await geocode(q, limit));
  } catch (err) {
    return handleError(err);
  }
}
