import type { TempUnit } from '../types/weather';

export function toUnit(celsius: number, unit: TempUnit): number {
  return unit === 'C' ? celsius : (celsius * 9) / 5 + 32;
}

export function formatTemp(celsius: number, unit: TempUnit): string {
  return `${Math.round(toUnit(celsius, unit))}°`;
}

export function getCountryFlagEmoji(code: string = ''): string {
  if (code.length !== 2) return '';
  return code
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(char.charCodeAt(0) + 127397));
}

/** Shifts a unix timestamp (seconds) by the location's UTC offset so UTC getters read as local time. */
function shifted(ts: number, tzOffsetSeconds: number): Date {
  return new Date((ts + tzOffsetSeconds) * 1000);
}

export function formatLocalTime(ts: number, tzOffsetSeconds: number): string {
  return shifted(ts, tzOffsetSeconds).toISOString().slice(11, 16);
}

export function formatLocalWeekday(ts: number, tzOffsetSeconds: number): string {
  return shifted(ts, tzOffsetSeconds).toLocaleDateString('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  });
}

export function formatLocalDate(ts: number, tzOffsetSeconds: number): string {
  return shifted(ts, tzOffsetSeconds).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
