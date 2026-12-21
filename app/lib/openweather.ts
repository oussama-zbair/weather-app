import { NextResponse } from 'next/server';
import type { WeatherData } from '../types/weather';

const BASE = 'https://api.openweathermap.org';

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

function getKey(): string {
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) {
    throw new ApiError('OPENWEATHER_API_KEY is not configured on the server.', 500);
  }
  return key;
}

export function parseCoords(params: URLSearchParams): { lat: number; lon: number } {
  const lat = Number(params.get('lat'));
  const lon = Number(params.get('lon'));
  if (
    params.get('lat') === null ||
    params.get('lon') === null ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    throw new ApiError('Invalid coordinates.', 400);
  }
  return { lat, lon };
}

export function parseQuery(params: URLSearchParams): string {
  const q = (params.get('q') ?? '').trim();
  if (q.length < 2 || q.length > 100) {
    throw new ApiError('Query must be between 2 and 100 characters.', 400);
  }
  return q;
}

async function owm<T>(path: string, query: Record<string, string | number>): Promise<T> {
  const url = new URL(path, BASE);
  for (const [k, v] of Object.entries(query)) url.searchParams.set(k, String(v));
  url.searchParams.set('appid', getKey());
  let res: Response;
  try {
    res = await fetch(url, { cache: 'no-store' });
  } catch {
    throw new ApiError('Weather provider is unreachable.', 502);
  }
  if (res.status === 401) {
    throw new ApiError('OpenWeather rejected the API key. Check OPENWEATHER_API_KEY.', 500);
  }
  if (!res.ok) {
    throw new ApiError('Weather provider returned an error.', res.status === 404 ? 404 : 502);
  }
  return res.json() as Promise<T>;
}

export async function geocode(q: string, limit: number) {
  const data = await owm<any[]>('/geo/1.0/direct', { q, limit });
  return data.map((p) => ({
    name: p.name as string,
    country: p.country as string,
    state: p.state as string | undefined,
    lat: p.lat as number,
    lon: p.lon as number,
  }));
}

export async function reverse(lat: number, lon: number) {
  const data = await owm<any[]>('/geo/1.0/reverse', { lat, lon, limit: 1 });
  if (!data.length) return null;
  const p = data[0];
  return { name: p.name as string, country: p.country as string, lat, lon };
}

export async function getWeather(lat: number, lon: number): Promise<WeatherData> {
  const [current, forecast, air] = await Promise.all([
    owm<any>('/data/2.5/weather', { lat, lon, units: 'metric' }),
    owm<any>('/data/2.5/forecast', { lat, lon, units: 'metric' }),
    owm<any>('/data/2.5/air_pollution', { lat, lon }),
  ]);

  if (!current.main || !forecast.list) {
    throw new ApiError('Invalid weather data format.', 502);
  }

  // The free forecast endpoint returns 3-hour steps. Group by local day to get a real min/max.
  const tz: number = current.timezone ?? 0;
  const byDay = new Map<string, any[]>();
  for (const item of forecast.list) {
    const day = new Date((item.dt + tz) * 1000).toISOString().slice(0, 10);
    const bucket = byDay.get(day) ?? [];
    bucket.push(item);
    byDay.set(day, bucket);
  }
  const daily = Array.from(byDay.values())
    .slice(0, 5)
    .map((items) => {
      const midday =
        items.reduce((best, it) => {
          const hour = new Date((it.dt + tz) * 1000).getUTCHours();
          const bestHour = new Date((best.dt + tz) * 1000).getUTCHours();
          return Math.abs(hour - 12) < Math.abs(bestHour - 12) ? it : best;
        }, items[0]);
      return {
        dt: midday.dt,
        temp: {
          day: midday.main.temp,
          min: Math.min(...items.map((i) => i.main.temp_min)),
          max: Math.max(...items.map((i) => i.main.temp_max)),
        },
        weather: midday.weather,
        humidity: midday.main.humidity,
        wind_speed: midday.wind.speed,
      };
    });

  return {
    current: {
      dt: current.dt,
      timezone: tz,
      temp: current.main.temp,
      humidity: current.main.humidity,
      wind_speed: current.wind.speed,
      weather: current.weather,
      feels_like: current.main.feels_like,
      pressure: current.main.pressure,
      sunrise: current.sys.sunrise,
      sunset: current.sys.sunset,
    },
    daily,
    hourly: forecast.list.slice(0, 8).map((item: any) => ({
      dt: item.dt,
      temp: item.main.temp,
      weather: item.weather,
    })),
    air_quality: air.list?.[0]
      ? { aqi: air.list[0].main.aqi, components: air.list[0].components }
      : undefined,
  };
}

export function handleError(err: unknown) {
  if (err instanceof ApiError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  console.error(err);
  return NextResponse.json({ error: 'Unexpected server error.' }, { status: 500 });
}
