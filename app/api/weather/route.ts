import { NextResponse } from 'next/server';
import { getWeather, handleError, parseCoords } from '../../lib/openweather';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { lat, lon } = parseCoords(new URL(request.url).searchParams);
    return NextResponse.json(await getWeather(lat, lon));
  } catch (err) {
    return handleError(err);
  }
}
