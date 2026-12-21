"use client";

import { motion } from "framer-motion";
import { formatLocalDate, formatLocalWeekday, formatTemp } from "../lib/units";
import type { TempUnit } from "../types/weather";

interface ForecastCardProps {
  date: number;
  timezone: number;
  minTemp: number;
  maxTemp: number;
  /** Lowest and highest temperature across the whole forecast (Celsius), for the range bar. */
  weekMin: number;
  weekMax: number;
  icon: string;
  description: string;
  unit: TempUnit;
  index: number;
}

export default function ForecastCard({
  date,
  timezone,
  minTemp,
  maxTemp,
  weekMin,
  weekMax,
  icon,
  description,
  unit,
  index,
}: ForecastCardProps) {
  const span = Math.max(weekMax - weekMin, 1);
  const left = ((minTemp - weekMin) / span) * 100;
  const width = Math.max(((maxTemp - minTemp) / span) * 100, 8);

  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 + index * 0.07 }}
      className="md:glass md:p-4 md:text-center md:transition-transform md:hover:-translate-y-1"
    >
      {/* Phones: one row per day */}
      <div className="flex items-center gap-3 px-4 py-2 md:hidden">
        <span className="w-12 text-base font-semibold">{formatLocalWeekday(date, timezone)}</span>
        <img
          src={`https://openweathermap.org/img/wn/${icon}.png`}
          alt={description}
          className="h-10 w-10 shrink-0"
        />
        <span className="w-9 text-right text-sm font-medium text-muted-foreground">
          {formatTemp(minTemp, unit)}
        </span>
        <div className="relative h-1.5 flex-1 rounded-full bg-black/10 dark:bg-white/15" aria-hidden>
          <span
            className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-400 to-orange-400"
            style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }}
          />
        </div>
        <span className="w-9 text-sm font-semibold">{formatTemp(maxTemp, unit)}</span>
      </div>

      {/* Tablet and desktop: card */}
      <div className="hidden md:block">
        <p className="font-semibold">{formatLocalWeekday(date, timezone)}</p>
        <p className="text-xs text-muted-foreground">{formatLocalDate(date, timezone)}</p>
        <img
          src={`https://openweathermap.org/img/wn/${icon}@2x.png`}
          alt={description}
          className="mx-auto my-1 h-14 w-14"
        />
        <p className="mb-2 min-h-[2rem] text-xs capitalize text-muted-foreground">{description}</p>
        <div className="flex items-center justify-center gap-2 text-sm font-semibold">
          <span className="text-sky-500 dark:text-sky-300" aria-label="Low">{formatTemp(minTemp, unit)}</span>
          <span className="text-muted-foreground">/</span>
          <span className="text-orange-500 dark:text-orange-300" aria-label="High">{formatTemp(maxTemp, unit)}</span>
        </div>
      </div>
    </motion.li>
  );
}
