"use client";

import { useEffect, useRef, useState } from "react";
import { LocateFixed, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { getCountryFlagEmoji } from "../lib/units";
import type { Suggestion } from "../types/weather";

interface SearchBarProps {
  loading: boolean;
  onSubmit: (query: string) => void;
  onSelect: (suggestion: Suggestion) => void;
  onLocate: () => void;
}

export default function SearchBar({ loading, onSubmit, onSelect, onLocate }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const debounced = useDebouncedValue(query, 300);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = debounced.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    // Ignore stale responses instead of aborting. Aborting can surface as an
    // unhandled rejection when a browser extension wraps window.fetch.
    let cancelled = false;
    fetch(`/api/geocode?q=${encodeURIComponent(q)}&limit=5`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Suggestion[]) => {
        if (cancelled) return;
        setSuggestions(Array.isArray(data) ? data : []);
        setActive(-1);
      })
      .catch(() => {
        /* offline: keep the current list */
      });
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const choose = (s: Suggestion) => {
    setQuery(s.name);
    setOpen(false);
    setSuggestions([]);
    onSelect(s);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && active >= 0 && suggestions[active]) {
        choose(suggestions[active]);
      } else if (query.trim()) {
        setOpen(false);
        onSubmit(query);
      }
    }
  };

  const showList = open && suggestions.length > 0;

  return (
    <div ref={containerRef} className="relative flex w-full items-center gap-2">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          role="combobox"
          aria-label="Search for a city"
          aria-expanded={showList}
          aria-controls="city-suggestions"
          aria-autocomplete="list"
          placeholder="Search for a city..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="glass h-11 w-full rounded-full pl-11 pr-11 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-sky-400"
        />
        {loading && (
          <Loader2 className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
        {showList && (
          <ul
            id="city-suggestions"
            role="listbox"
            className="glass absolute left-0 top-full z-50 mt-2 w-full overflow-hidden p-1"
          >
            {suggestions.map((s, i) => (
              <li
                key={`${s.lat}-${s.lon}`}
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(s);
                }}
                className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                  i === active ? "bg-white/50 dark:bg-white/10" : ""
                }`}
              >
                <span aria-hidden>{getCountryFlagEmoji(s.country)}</span>
                <span className="font-medium">{s.name}</span>
                <span className="text-muted-foreground">
                  {s.state ? `${s.state}, ` : ""}
                  {s.country}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onLocate}
        aria-label="Use my location"
        title="Use my location"
        className="glass h-11 w-11 shrink-0 rounded-full"
      >
        <LocateFixed className="h-5 w-5" />
      </Button>
    </div>
  );
}
