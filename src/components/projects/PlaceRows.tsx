"use client";

import { Input } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import type { DayPlaces } from "@/lib/types/database.types";

export type PlaceFields = { place: string; date: string };

export const EMPTY_PLACE: PlaceFields = { place: "", date: "" };

/** Vrstice iz shranjenih krajev, urejene po datumu (vsaj ena prazna). */
export function placeRowsFrom(places: DayPlaces | undefined): PlaceFields[] {
  const rows = Object.entries(places ?? {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, place]) => ({ place, date }));
  return rows.length > 0 ? rows : [EMPTY_PLACE];
}

/** Vrstice -> { datum: kraj }; vrstice brez datuma ali kraja se izpustijo. */
export function toDayPlaces(rows: PlaceFields[]): DayPlaces {
  const result: DayPlaces = {};
  for (const row of rows) {
    const place = row.place.trim();
    if (row.date && place) result[row.date] = place;
  }
  return result;
}

type PlaceRowsProps = {
  rows: PlaceFields[];
  onChange: (rows: PlaceFields[]) => void;
  /** Klic ob kliku na "+" s trenutnimi vrsticami (pred dodano prazno vrstico). */
  onAdd?: (rows: PlaceFields[]) => void;
};

/** Seznam kraj dela + datum z gumboma za dodajanje/odstranjevanje (kot malica). */
export default function PlaceRows({ rows, onChange, onAdd }: PlaceRowsProps) {
  function update(index: number, patch: Partial<PlaceFields>) {
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  return (
    <>
      {rows.map((row, index) => (
        <div key={index} className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <Input
              id={`place-text-${index}`}
              placeholder="Kraj"
              aria-label="Kraj dela"
              maxLength={100}
              value={row.place}
              onChange={(e) => update(index, { place: e.target.value })}
            />
          </div>
          <div className="min-w-0 flex-1">
            <Input
              id={`place-date-${index}`}
              type="date"
              aria-label="Datum kraja dela"
              value={row.date}
              onChange={(e) => update(index, { date: e.target.value })}
            />
          </div>
          {index === rows.length - 1 ? (
            <Button
              type="button"
              variant="secondary"
              className="h-9 w-9 flex-shrink-0 px-0"
              onClick={() => {
                onAdd?.(rows);
                onChange([...rows, EMPTY_PLACE]);
              }}
              aria-label="Dodaj kraj dela"
            >
              +
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="h-9 w-9 flex-shrink-0 px-0"
              onClick={() => onChange(rows.filter((_, i) => i !== index))}
              aria-label="Odstrani kraj dela"
            >
              ×
            </Button>
          )}
        </div>
      ))}
    </>
  );
}
