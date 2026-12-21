"use client";

import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { formatLocalDate, formatLocalTime } from "../lib/units";
import type { WeatherData } from "../types/weather";

interface WeatherAlertsProps {
  alerts: NonNullable<WeatherData["alerts"]>;
  timezone: number;
}

export default function WeatherAlerts({ alerts, timezone }: WeatherAlertsProps) {
  if (!alerts.length) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass border-red-400/50 bg-red-500/15 p-6"
      role="alert"
    >
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <AlertTriangle className="h-5 w-5 text-red-500" />
        Weather alerts
      </h2>
      <ul className="mt-4 space-y-3">
        {alerts.map((alert, i) => (
          <li key={i} className="glass-inner p-4">
            <h3 className="font-semibold text-red-600 dark:text-red-300">{alert.event}</h3>
            <p className="mt-1 text-sm">{alert.description}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {formatLocalDate(alert.start, timezone)} {formatLocalTime(alert.start, timezone)} to{" "}
              {formatLocalDate(alert.end, timezone)} {formatLocalTime(alert.end, timezone)}
            </p>
          </li>
        ))}
      </ul>
    </motion.section>
  );
}
