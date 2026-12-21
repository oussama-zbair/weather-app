"use client";

import { motion } from "framer-motion";
import { formatLocalDate, formatLocalWeekday, formatTemp } from "../lib/units";
import type { TempUnit } from "../types/weather";

interface ForecastCardProps {
  date: number;
  timezone: number;
  minTemp: number;
  maxTemp: number;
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
  icon,
  description,
  unit,
  index,
}: ForecastCardProps) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 + index * 0.07 }}
      className="glass p-4 text-center transition-transform hover:-translate-y-1"
    >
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
    </motion.li>
  );
}
