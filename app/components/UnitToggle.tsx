"use client";

import type { TempUnit } from "../types/weather";

interface UnitToggleProps {
  value: TempUnit;
  onChange: (unit: TempUnit) => void;
}

export default function UnitToggle({ value, onChange }: UnitToggleProps) {
  return (
    <div role="radiogroup" aria-label="Temperature unit" className="glass flex h-11 shrink-0 items-center rounded-full p-1">
      {(["C", "F"] as const).map((unit) => (
        <button
          key={unit}
          type="button"
          role="radio"
          aria-checked={value === unit}
          onClick={() => onChange(unit)}
          className={`h-9 w-9 rounded-full md:w-10 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            value === unit
              ? "bg-sky-500 text-white shadow"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          °{unit}
        </button>
      ))}
    </div>
  );
}
