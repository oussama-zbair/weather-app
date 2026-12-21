"use client";

import { motion } from "framer-motion";
import { CloudSun } from "lucide-react";
import { Footer } from "@/components/footer";
import SceneBackground from "./components/SceneBackground";
import SearchBar from "./components/SearchBar";
import UnitToggle from "./components/UnitToggle";
import HeroCard from "./components/HeroCard";
import HourlyForecast from "./components/HourlyForecast";
import ForecastCard from "./components/ForecastCard";
import AirQuality from "./components/AirQuality";
import WeatherAlerts from "./components/WeatherAlerts";
import WeatherMap from "./components/WeatherMap";
import Sidebar from "./components/Sidebar";
import { useWeather } from "./hooks/useWeather";
import { getScene, isDaytime } from "./lib/scene";

function LoadingSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading weather">
      <div className="glass h-80 animate-pulse" />
      <div className="glass h-64 animate-pulse" />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="glass flex flex-col items-center gap-3 p-12 text-center">
      <CloudSun className="h-12 w-12 text-sky-500 dark:text-sky-300" />
      <h1 className="text-xl font-semibold">Where to?</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        Search for a city, or use the location button to see the weather where you are.
      </p>
    </div>
  );
}

export default function Home() {
  const {
    location,
    weather,
    loading,
    error,
    tempUnit,
    setTempUnit,
    recentSearches,
    favorites,
    toggleFavorite,
    searchByName,
    selectPlace,
    selectCoordinates,
    locateMe,
  } = useWeather();

  const scene = weather
    ? getScene(
        weather.current.weather[0]?.main,
        isDaytime(weather.current.dt, weather.current.sunrise, weather.current.sunset)
      )
    : getScene(undefined, true);

  const isFavorite =
    !!location &&
    favorites.some((f) => f.name === location.name && f.countryCode === location.countryCode);

  return (
    <div className={`min-h-screen text-foreground ${scene.dark ? "dark" : ""}`}>
      <SceneBackground scene={scene} />

      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/5 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2.5 md:gap-3 md:px-4 md:py-3">
          <div className="min-w-0 flex-1">
            <SearchBar
              loading={loading}
              onSubmit={searchByName}
              onSelect={(s) =>
                selectPlace({ name: s.name, lat: s.lat, lon: s.lon, country: s.country })
              }
              onLocate={locateMe}
            />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <UnitToggle value={tempUnit} onChange={setTempUnit} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 max-md:py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="glass mb-6 border-red-400/50 bg-red-500/15 p-4 text-sm"
          >
            {error}
          </motion.div>
        )}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
          <div className="min-w-0 space-y-5 lg:space-y-6">
            {location && weather ? (
              <>
                <HeroCard
                  location={location}
                  weather={weather}
                  unit={tempUnit}
                  isFavorite={isFavorite}
                  onToggleFavorite={() =>
                    toggleFavorite({
                      name: location.name,
                      lat: location.lat,
                      lon: location.lon,
                      country: location.country,
                      countryCode: location.countryCode,
                    })
                  }
                />
                {weather.alerts && weather.alerts.length > 0 && (
                  <WeatherAlerts alerts={weather.alerts} timezone={weather.current.timezone} />
                )}
                {weather.hourly && (
                  <HourlyForecast
                    data={weather.hourly}
                    timezone={weather.current.timezone}
                    tempUnit={tempUnit}
                  />
                )}
                <section aria-label="5-day forecast">
                  <h2 className="mb-3 text-lg font-semibold max-md:px-1 max-md:text-sm max-md:uppercase max-md:tracking-wide max-md:text-muted-foreground">
                    5-day forecast
                  </h2>
                  <ul className="max-md:glass max-md:divide-y max-md:divide-white/20 max-md:py-1 md:grid md:grid-cols-5 md:gap-3">
                    {weather.daily.slice(0, 5).map((day, index) => (
                      <ForecastCard
                        key={day.dt}
                        date={day.dt}
                        timezone={weather.current.timezone}
                        minTemp={day.temp.min}
                        maxTemp={day.temp.max}
                        weekMin={Math.min(...weather.daily.slice(0, 5).map((d) => d.temp.min))}
                        weekMax={Math.max(...weather.daily.slice(0, 5).map((d) => d.temp.max))}
                        icon={day.weather[0].icon}
                        description={day.weather[0].description}
                        unit={tempUnit}
                        index={index}
                      />
                    ))}
                  </ul>
                </section>
                {weather.air_quality && (
                  <AirQuality
                    aqi={weather.air_quality.aqi}
                    components={weather.air_quality.components}
                  />
                )}
                <WeatherMap
                  latitude={location.lat}
                  longitude={location.lon}
                  city={location.name}
                  countryCode={location.countryCode}
                  temperature={weather.current.temp}
                  tempUnit={tempUnit}
                  weatherIcon={weather.current.weather[0].icon}
                  onMapClick={selectCoordinates}
                />
              </>
            ) : loading ? (
              <LoadingSkeleton />
            ) : (
              <EmptyState />
            )}
          </div>

          <div className="min-w-0 max-lg:order-first lg:sticky lg:top-24 lg:self-start">
            <Sidebar
              recent={recentSearches}
              favorites={favorites}
              onSelect={selectPlace}
              onToggleFavorite={toggleFavorite}
            />
          </div>
        </div>

        <Footer />
      </main>
    </div>
  );
}
