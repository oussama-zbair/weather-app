"use client";

import { motion } from "framer-motion";
import { Leaf } from "lucide-react";
import type { WeatherData } from "../types/weather";

interface AirQualityProps {
  aqi: number;
  components: NonNullable<WeatherData["air_quality"]>["components"];
}

const LEVELS = [
  { label: "Good", bar: "bg-green-500" },
  { label: "Fair", bar: "bg-yellow-500" },
  { label: "Moderate", bar: "bg-orange-500" },
  { label: "Poor", bar: "bg-red-500" },
  { label: "Very poor", bar: "bg-purple-500" },
];

export default function AirQuality({ aqi, components }: AirQualityProps) {
  const level = LEVELS[Math.min(Math.max(aqi, 1), 5) - 1];
  const items = [
    { label: "PM2.5", value: components.pm2_5 },
    { label: "PM10", value: components.pm10 },
    { label: "O₃", value: components.o3 },
    { label: "NO₂", value: components.no2 },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass p-6"
      aria-label="Air quality"
    >
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Leaf className="h-5 w-5 text-green-500" />
          Air quality
        </h2>
        <span className="text-sm font-semibold">{level.label}</span>
      </div>
      <div className="mt-4 flex gap-1" role="img" aria-label={`Air quality index ${aqi} of 5`}>
        {LEVELS.map((l, i) => (
          <span
            key={l.label}
            className={`h-2 flex-1 rounded-full ${i < aqi ? l.bar : "bg-black/10 dark:bg-white/15"}`}
          />
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="glass-inner p-3">
            <dt className="text-xs text-muted-foreground">{item.label}</dt>
            <dd className="text-sm font-semibold">
              {item.value.toFixed(1)} <span className="text-xs font-normal text-muted-foreground">µg/m³</span>
            </dd>
          </div>
        ))}
      </dl>
    </motion.section>
  );
}
