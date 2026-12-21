'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  FavoriteLocation,
  Location,
  RecentSearch,
  TempUnit,
  WeatherData,
} from '../types/weather';

const MAX_RECENT_SEARCHES = 5;

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (body as { error?: string }).error ?? 'Request failed.';
    throw new Error(message);
  }
  return body as T;
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function useWeather() {
  const [location, setLocation] = useState<Location | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tempUnit, setTempUnit] = useState<TempUnit>('C');
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const [favorites, setFavorites] = useState<FavoriteLocation[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const requestId = useRef(0);

  const loadLocation = useCallback(
    async (loc: Location, options: { remember?: boolean } = {}) => {
      const id = ++requestId.current;
      setLoading(true);
      setError(null);
      try {
        const data = await getJson<WeatherData>(`/api/weather?lat=${loc.lat}&lon=${loc.lon}`);
        if (id !== requestId.current) return;
        setLocation(loc);
        setWeather(data);
        if (options.remember) {
          const entry: RecentSearch = {
            name: loc.name,
            lat: loc.lat,
            lon: loc.lon,
            country: loc.country,
            countryCode: loc.countryCode,
            timestamp: Date.now(),
          };
          setRecentSearches((prev) =>
            [
              entry,
              ...prev.filter(
                (s) => !(s.name === entry.name && s.countryCode === entry.countryCode)
              ),
            ].slice(0, MAX_RECENT_SEARCHES)
          );
        }
      } catch (err) {
        if (id !== requestId.current) return;
        setError(err instanceof Error ? err.message : 'Failed to fetch weather data.');
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    []
  );

  const selectPlace = useCallback(
    (place: { name: string; lat: number; lon: number; country?: string }) =>
      loadLocation(
        {
          lat: place.lat,
          lon: place.lon,
          name: place.name,
          country: place.country,
          countryCode: place.country,
        },
        { remember: true }
      ),
    [loadLocation]
  );

  const searchByName = useCallback(
    async (query: string) => {
      const q = query.trim();
      if (q.length < 2) return;
      setLoading(true);
      setError(null);
      try {
        const places = await getJson<
          Array<{ name: string; country: string; lat: number; lon: number }>
        >(`/api/geocode?q=${encodeURIComponent(q)}&limit=1`);
        if (!places.length) {
          setLoading(false);
          setError('Location not found. Please try a different search term.');
          return;
        }
        await selectPlace(places[0]);
      } catch (err) {
        setLoading(false);
        setError(err instanceof Error ? err.message : 'Location not found.');
      }
    },
    [selectPlace]
  );

  const selectCoordinates = useCallback(
    async (lat: number, lon: number) => {
      setLoading(true);
      setError(null);
      try {
        const place = await getJson<{ name: string; country: string }>(
          `/api/reverse?lat=${lat}&lon=${lon}`
        );
        await selectPlace({ name: place.name, country: place.country, lat, lon });
      } catch (err) {
        setLoading(false);
        setError(err instanceof Error ? err.message : 'Failed to get weather for this location.');
      }
    },
    [selectPlace]
  );

  const locateMe = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not supported by this browser. Please search for a city.');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        let place: Location = { lat, lon, name: 'Current Location' };
        try {
          const found = await getJson<{ name: string; country: string }>(
            `/api/reverse?lat=${lat}&lon=${lon}`
          );
          place = { lat, lon, name: found.name, country: found.country, countryCode: found.country };
        } catch {
          /* keep the generic name */
        }
        loadLocation(place);
      },
      () => {
        setLoading(false);
        setError('Unable to get your location. Please allow access or search for a city.');
      },
      { timeout: 10000 }
    );
  }, [loadLocation]);

  const toggleFavorite = useCallback((fav: FavoriteLocation) => {
    setFavorites((prev) => {
      const same = (f: FavoriteLocation) =>
        f.name === fav.name && f.countryCode === fav.countryCode;
      return prev.some(same) ? prev.filter((f) => !same(f)) : [...prev, fav];
    });
  }, []);

  // Read persisted state once, then try the browser location.
  useEffect(() => {
    setTempUnit(readStorage<TempUnit>('tempUnit', 'C'));
    setFavorites(readStorage<FavoriteLocation[]>('favorites', []));
    setRecentSearches(readStorage<RecentSearch[]>('recentSearches', []));
    setHydrated(true);
    locateMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('tempUnit', tempUnit);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
  }, [hydrated, tempUnit, favorites, recentSearches]);

  return {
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
  };
}
