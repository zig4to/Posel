// Postavke malice v stroških projekta (cost_items).
// Postavka ima datum dneva (`date`) in opombo "Malica D. M." (s krajem dela:
// "Malica D. M. – Kraj"). Starejše postavke datuma nimajo - razberemo ga iz opombe.

import type { CostItem } from "@/lib/types/database.types";

const MEAL_NOTE_RE = /^Malica (\d{1,2})\. (\d{1,2})\.(?: – (.*))?$/;

/** Opomba postavke malice za dan, npr. "Malica 9. 12." */
export function mealNoteFor(dateKey: string, place?: string): string {
  const [, m, d] = dateKey.split("-");
  const base = `Malica ${Number(d)}. ${Number(m)}.`;
  const trimmed = (place ?? "").trim();
  return trimmed ? `${base} – ${trimmed}` : base;
}

/** Kraj dela iz opombe malice ("" če ga ni); druga opomba se vrne cela. */
export function mealPlace(note: string | null): string {
  if (!note) return "";
  const match = MEAL_NOTE_RE.exec(note);
  return match ? (match[3] ?? "") : note;
}

/**
 * Datum postavke: shranjen `date` ali, pri starejših postavkah, razbran iz
 * opombe "Malica D. M." in poiskan med dnevi dela projekta.
 */
export function mealItemDate(item: CostItem, workDates: string[]): string {
  if (item.date) return item.date;
  const match = MEAL_NOTE_RE.exec(item.note ?? "");
  if (!match) return "";
  const suffix = `-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  return workDates.find((d) => d.endsWith(suffix)) ?? "";
}

/** Ali je postavka malica za dan (po datumu ali po opombi starejše postavke). */
export function isMealItemFor(item: CostItem, dateKey: string): boolean {
  if (item.date) return item.date === dateKey;
  const base = mealNoteFor(dateKey);
  return item.note === base || (item.note ?? "").startsWith(`${base} – `);
}
