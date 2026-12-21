"use client";

import { useEffect, useState } from "react";
import Map, { Marker, NavigationControl, Popup } from "react-map-gl";
import { MapPin } from "lucide-react";
import { useTheme } from "next-themes";
import "mapbox-gl/dist/mapbox-gl.css";
import { formatTemp, getCountryFlagEmoji } from "../lib/units";
import type { TempUnit } from "../types/weather";

interface WeatherMapProps {
  latitude: number;
  longitude: number;
  city?: string;
  countryCode?: string;
  /** Temperature in Celsius. */
  temperature?: number;
  tempUnit: TempUnit;
  weatherIcon?: string;
  onMapClick?: (lat: number, lon: number) => void;
}

export default function WeatherMap({
  latitude,
  longitude,
  city,
  countryCode,
  temperature,
  tempUnit,
  weatherIcon,
  onMapClick,
}: WeatherMapProps) {
  const { resolvedTheme } = useTheme();
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  const [viewState, setViewState] = useState({ latitude, longitude, zoom: 9 });

  useEffect(() => {
    setViewState((prev) => ({ ...prev, latitude, longitude }));
  }, [latitude, longitude]);

  if (!token) {
    return (
      <div className="glass flex h-full min-h-[300px] items-center justify-center p-6 text-center text-sm text-muted-foreground">
        Map unavailable: NEXT_PUBLIC_MAPBOX_TOKEN is not configured.
      </div>
    );
  }

  return (
    <div className="glass h-[360px] overflow-hidden p-0 md:h-[440px]">
      <Map
        {...viewState}
        onMove={(evt) => setViewState(evt.viewState)}
        mapStyle={
          resolvedTheme === "dark"
            ? "mapbox://styles/mapbox/dark-v11"
            : "mapbox://styles/mapbox/streets-v12"
        }
        mapboxAccessToken={token}
        onClick={(e) => onMapClick?.(e.lngLat.lat, e.lngLat.lng)}
      >
        <NavigationControl position="top-right" />
        <Marker latitude={latitude} longitude={longitude} anchor="bottom">
          <MapPin className="h-8 w-8 animate-bounce fill-red-500/30 text-red-500" />
        </Marker>
        {city && (
          <Popup
            latitude={latitude}
            longitude={longitude}
            closeButton={false}
            closeOnClick={false}
            anchor="top"
            offset={8}
          >
            <div className="animate-fade-in min-w-[130px] rounded-xl bg-white px-3 py-2 text-center text-sm text-gray-900 shadow-md dark:bg-slate-800 dark:text-white">
              <div className="font-bold">
                {city} {getCountryFlagEmoji(countryCode)}
              </div>
              {weatherIcon && (
                <div className="flex items-center justify-center gap-1">
                  <img
                    src={`https://openweathermap.org/img/wn/${weatherIcon}.png`}
                    alt=""
                    className="h-8 w-8"
                  />
                  {temperature !== undefined && (
                    <span className="font-semibold">{formatTemp(temperature, tempUnit)}</span>
                  )}
                </div>
              )}
            </div>
          </Popup>
        )}
      </Map>
    </div>
  );
}
