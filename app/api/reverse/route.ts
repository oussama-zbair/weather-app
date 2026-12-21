import { NextResponse } from 'next/server';
import { ApiError, handleError, parseCoords, reverse } from '../../lib/openweather';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { lat, lon } = parseCoords(new URL(request.url).searchParams);
    const place = await reverse(lat, lon);
    if (!place) throw new ApiError('Location not found.', 404);
    return NextResponse.json(place);
  } catch (err) {
    return handleError(err);
  }
}
