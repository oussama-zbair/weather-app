"use client";

import { motion } from "framer-motion";
import { History, Star } from "lucide-react";
import { getCountryFlagEmoji } from "../lib/units";
import type { FavoriteLocation, RecentSearch } from "../types/weather";

interface Place {
  name: string;
  lat: number;
  lon: number;
  country?: string;
}

interface SidebarProps {
  recent: RecentSearch[];
  favorites: FavoriteLocation[];
  onSelect: (place: Place) => void;
  onToggleFavorite: (fav: FavoriteLocation) => void;
}

function Row({
  place,
  countryCode,
  starred,
  onSelect,
  onToggle,
}: {
  place: Place;
  countryCode?: string;
  starred: boolean;
  onSelect: () => void;
  onToggle: () => void;
}) {
  return (
    <li className="glass-inner flex shrink-0 items-center justify-between gap-1 pl-3 pr-1 max-lg:glass max-lg:rounded-full">
      <button
        type="button"
        onClick={onSelect}
        className="flex min-w-0 flex-1 items-center gap-2 py-2.5 text-left text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
      >
        <span aria-hidden>{getCountryFlagEmoji(countryCode)}</span>
        <span className="truncate">{place.name}</span>
      </button>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={starred}
        aria-label={starred ? `Remove ${place.name} from favorites` : `Add ${place.name} to favorites`}
        className="rounded-full p-2 hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:hover:bg-white/10"
      >
        <Star
          className={`h-4 w-4 ${starred ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
        />
      </button>
    </li>
  );
}

export default function Sidebar({ recent, favorites, onSelect, onToggleFavorite }: SidebarProps) {
  const isFav = (name: string, code?: string) =>
    favorites.some((f) => f.name === name && f.countryCode === code);

  return (
    <motion.aside
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-3 lg:space-y-4"
      aria-label="Saved places"
    >
      <section className={`glass p-5 max-lg:border-0 max-lg:bg-transparent max-lg:p-0 max-lg:shadow-none max-lg:backdrop-blur-none ${favorites.length === 0 ? "max-lg:hidden" : ""}`}>
        <h2 className="flex items-center gap-2 text-sm font-semibold max-lg:sr-only">
          <Star className="h-4 w-4 text-yellow-400" />
          Favorites
        </h2>
        {favorites.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground max-lg:hidden">Tap the star on a city to save it here.</p>
        ) : (
          <ul className="mt-3 space-y-2 max-lg:mt-0 max-lg:flex max-lg:gap-2 max-lg:space-y-0 max-lg:overflow-x-auto max-lg:pb-1">
            {favorites.map((f) => (
              <Row
                key={`${f.name}-${f.countryCode}`}
                place={f}
                countryCode={f.countryCode}
                starred
                onSelect={() => onSelect(f)}
                onToggle={() => onToggleFavorite(f)}
              />
            ))}
          </ul>
        )}
      </section>

      <section className={`glass p-5 max-lg:border-0 max-lg:bg-transparent max-lg:p-0 max-lg:shadow-none max-lg:backdrop-blur-none ${recent.length === 0 ? "max-lg:hidden" : ""}`}>
        <h2 className="flex items-center gap-2 text-sm font-semibold max-lg:sr-only">
          <History className="h-4 w-4 text-sky-500 dark:text-sky-300" />
          Recent searches
        </h2>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground max-lg:hidden">Your searches will show up here.</p>
        ) : (
          <ul className="mt-3 space-y-2 max-lg:mt-0 max-lg:flex max-lg:gap-2 max-lg:space-y-0 max-lg:overflow-x-auto max-lg:pb-1">
            {recent.map((s) => (
              <Row
                key={`${s.name}-${s.timestamp}`}
                place={s}
                countryCode={s.countryCode}
                starred={isFav(s.name, s.countryCode)}
                onSelect={() => onSelect(s)}
                onToggle={() =>
                  onToggleFavorite({
                    name: s.name,
                    lat: s.lat,
                    lon: s.lon,
                    country: s.country,
                    countryCode: s.countryCode,
                  })
                }
              />
            ))}
          </ul>
        )}
      </section>
    </motion.aside>
  );
}
