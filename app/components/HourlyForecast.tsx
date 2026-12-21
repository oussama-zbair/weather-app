"use client";

import { motion } from "framer-motion";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatLocalTime, formatTemp, toUnit } from "../lib/units";
import type { TempUnit, WeatherData } from "../types/weather";

interface HourlyForecastProps {
  data: NonNullable<WeatherData["hourly"]>;
  timezone: number;
  tempUnit: TempUnit;
}

export default function HourlyForecast({ data, timezone, tempUnit }: HourlyForecastProps) {
  const chartData = data.map((hour) => ({
    time: formatLocalTime(hour.dt, timezone),
    temp: Math.round(toUnit(hour.temp, tempUnit)),
    icon: hour.weather[0].icon,
    description: hour.weather[0].description,
  }));

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="glass p-6 max-md:p-4"
      aria-label="Next 24 hours"
    >
      <h2 className="text-lg font-semibold max-md:text-sm max-md:uppercase max-md:tracking-wide max-md:text-muted-foreground">
        Next 24 hours
      </h2>

      {/* Phones: swipeable strip, like the native weather app */}
      <ul className="-mx-1 mt-3 flex snap-x gap-2 overflow-x-auto px-1 pb-1 md:hidden">
        {data.map((hour, i) => (
          <li
            key={hour.dt}
            className="flex w-16 shrink-0 snap-start flex-col items-center gap-1 rounded-2xl py-2"
          >
            <span className="text-xs font-medium text-muted-foreground">
              {i === 0 ? "Now" : formatLocalTime(hour.dt, timezone)}
            </span>
            <img
              src={`https://openweathermap.org/img/wn/${hour.weather[0].icon}.png`}
              alt={hour.weather[0].description}
              className="h-10 w-10"
            />
            <span className="text-base font-semibold">{formatTemp(hour.temp, tempUnit)}</span>
          </li>
        ))}
      </ul>

      {/* Tablet and desktop: chart */}
      <div className="mt-4 hidden h-[220px] text-muted-foreground md:block">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 12, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "currentColor", fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={44}
              unit="°"
              domain={["dataMin - 2", "dataMax + 2"]}
              tick={{ fill: "currentColor", fontSize: 12 }}
            />
            <Tooltip
              cursor={{ stroke: "currentColor", strokeOpacity: 0.3 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div className="glass flex items-center gap-2 px-3 py-2 text-foreground">
                    <img src={`https://openweathermap.org/img/wn/${d.icon}.png`} alt="" className="h-8 w-8" />
                    <div>
                      <p className="text-sm font-semibold">
                        {d.temp}°{tempUnit}
                      </p>
                      <p className="text-xs capitalize text-muted-foreground">
                        {d.time} · {d.description}
                      </p>
                    </div>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="temp"
              stroke="#38bdf8"
              strokeWidth={3}
              fill="url(#tempFill)"
              dot={{ r: 3, fill: "#38bdf8", strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.section>
  );
}
