"use client";

import { motion } from "framer-motion";
import { Droplets, Gauge, MapPin, Star, Sunrise, Sunset, Thermometer, Wind } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatLocalTime, formatTemp, getCountryFlagEmoji } from "../lib/units";
import type { Location, TempUnit, WeatherData } from "../types/weather";

interface HeroCardProps {
  location: Location;
  weather: WeatherData;
  unit: TempUnit;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="glass-inner flex items-center gap-3 p-3 max-md:glass max-md:rounded-2xl">
      <span className="text-sky-500 dark:text-sky-300">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

export default function HeroCard({ location, weather, unit, isFavorite, onToggleFavorite }: HeroCardProps) {
  const { current, daily } = weather;
  const condition = current.weather[0];
  const today = daily[0];
  const tz = current.timezone;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      // Phones: no card, text sits directly on the weather scene.
      className="glass relative p-6 md:p-8 max-md:border-0 max-md:bg-transparent max-md:p-0 max-md:shadow-none max-md:backdrop-blur-none dark:max-md:bg-transparent"
      aria-label={`Current weather in ${location.name}`}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onToggleFavorite}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        className="absolute right-0 top-0 z-10 h-11 w-11 rounded-full max-md:right-0 md:right-4 md:top-4"
      >
        <Star className={`h-5 w-5 ${isFavorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
      </Button>

      <div className="max-md:px-12 max-md:text-center md:pr-12">
        <h1 className="flex items-center gap-2 text-2xl font-bold max-md:justify-center md:text-3xl">
          <MapPin className="h-6 w-6 shrink-0 text-sky-500 dark:text-sky-300 max-md:hidden" />
          <span className="truncate">{location.name}</span>
          <span aria-hidden>{getCountryFlagEmoji(location.countryCode)}</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {location.country ? `${location.country} · ` : ""}Local time {formatLocalTime(current.dt, tz)}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 max-md:mt-2 max-md:flex-col max-md:justify-center max-md:gap-0 max-md:text-center">
        <div>
          <p className="text-7xl font-bold leading-none tracking-tight max-md:text-[6.5rem] max-md:font-semibold max-md:drop-shadow-sm md:text-8xl">
            {formatTemp(current.temp, unit)}
          </p>
          <p className="mt-3 text-lg font-medium capitalize max-md:mt-2 max-md:text-xl">
            {condition.description}
          </p>
          {today && (
            <p className="mt-1 text-sm text-muted-foreground max-md:text-base">
              H {formatTemp(today.temp.max, unit)} · L {formatTemp(today.temp.min, unit)}
            </p>
          )}
        </div>
        <img
          src={`https://openweathermap.org/img/wn/${condition.icon}@4x.png`}
          alt={condition.description}
          className="h-28 w-28 shrink-0 drop-shadow-lg max-md:order-first max-md:-mb-2 max-md:h-24 max-md:w-24 md:h-36 md:w-36"
        />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat icon={<Thermometer className="h-5 w-5" />} label="Feels like" value={formatTemp(current.feels_like, unit)} />
        <Stat icon={<Droplets className="h-5 w-5" />} label="Humidity" value={`${current.humidity}%`} />
        <Stat icon={<Wind className="h-5 w-5" />} label="Wind" value={`${current.wind_speed} m/s`} />
        <Stat icon={<Gauge className="h-5 w-5" />} label="Pressure" value={`${current.pressure} hPa`} />
        <Stat icon={<Sunrise className="h-5 w-5" />} label="Sunrise" value={formatLocalTime(current.sunrise, tz)} />
        <Stat icon={<Sunset className="h-5 w-5" />} label="Sunset" value={formatLocalTime(current.sunset, tz)} />
      </div>
    </motion.section>
  );
}
