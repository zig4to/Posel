"use client";

import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { Field, Input } from "@/components/ui/Input";
import MonthYearPicker from "@/components/calendar/MonthYearPicker";
import { formatHours } from "@/lib/utils/projectCosts";
import { monthKeyOf, projectMonthRevenue } from "@/lib/utils/projectMonths";
import { formatEUR } from "@/lib/utils/currency";
import { formatDateKey, formatShortDate } from "@/lib/utils/date";
import clsx from "@/lib/utils/clsx";
import type { DayHours } from "@/lib/types/database.types";

const SELECT_CLASS =
  "w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:[color-scheme:dark]";

/** Vrednost v izbiri partnerja za seštevek vseh partnerjev. */
const ALL_CLIENTS = "__all__";

export type SumHoursProject = {
  id: string;
  name: string;
  client_id: string;
  work_dates: string[];
  day_hours: DayHours;
  revenue: number;
};

type SumHoursButtonProps = {
  clients: { id: string; company_name: string }[];
  projects: SumHoursProject[];
};

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export default function SumHoursButton({ clients, projects }: SumHoursButtonProps) {
  const now = new Date();
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-11
  const [clientId, setClientId] = useState(clients[0]?.id ?? "");
  // Način seštevka: cel mesec ali poljubno časovno obdobje (od–do).
  const [mode, setMode] = useState<"month" | "range">("month");
  const [rangeFrom, setRangeFrom] = useState(() =>
    formatDateKey(new Date(now.getFullYear(), now.getMonth(), 1))
  );
  const [rangeTo, setRangeTo] = useState(() => formatDateKey(now));

  const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;
  const rangeInvalid = mode === "range" && (!rangeFrom || !rangeTo || rangeTo < rangeFrom);

  const allClients = clientId === ALL_CLIENTS;

  // Ure stranke (ali vseh strank) po dnevih dela v izbranem mesecu/obdobju
  // (ne glede na mesec obračuna).
  const result = useMemo(() => {
    const inPeriod = (d: string) =>
      mode === "month"
        ? monthKeyOf(d) === monthKey
        : !rangeInvalid && d >= rangeFrom && d <= rangeTo;
    const uniqueDays = new Set<string>();
    const projectRows = projects
      .filter((p) => allClients || p.client_id === clientId)
      .map((p) => {
        const dates = p.work_dates.filter(inPeriod);
        dates.forEach((d) => uniqueDays.add(d));
        const hours = dates.reduce((sum, d) => sum + (p.day_hours?.[d] ?? 0), 0);
        // Znesek le pri mesečnem seštevku: delež priliva po delu v tem mesecu.
        const amount = mode === "month" ? projectMonthRevenue(p, monthKey) : 0;
        return { id: p.id, clientId: p.client_id, name: p.name, days: dates.length, hours, amount };
      })
      .filter((r) => r.days > 0);

    // Pri vseh partnerjih prikažemo vrstico na partnerja, sicer na projekt.
    const rows = allClients
      ? clients
          .map((c) => ({
            id: c.id,
            name: c.company_name,
            hours: projectRows
              .filter((r) => r.clientId === c.id)
              .reduce((sum, r) => sum + r.hours, 0),
            amount: projectRows
              .filter((r) => r.clientId === c.id)
              .reduce((sum, r) => sum + r.amount, 0),
            days: projectRows.filter((r) => r.clientId === c.id).length,
          }))
          .filter((r) => r.days > 0)
          .sort((a, b) => b.hours - a.hours)
      : projectRows;

    return {
      rows,
      hours: projectRows.reduce((sum, r) => sum + r.hours, 0),
      amount: projectRows.reduce((sum, r) => sum + r.amount, 0),
      days: uniqueDays.size,
    };
  }, [projects, clients, clientId, allClients, mode, monthKey, rangeFrom, rangeTo, rangeInvalid]);

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        className="h-8"
        onClick={() => setOpen(true)}
        aria-label="Seštej ure"
        title="Seštej ure"
      >
        <ClockIcon />
        <span className="hidden sm:inline">Seštej ure</span>
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title="Seštej ure">
        <div className="space-y-4">
          <div
            role="tablist"
            aria-label="Način seštevka"
            className="grid grid-cols-2 gap-1 rounded-md bg-gray-100 p-1 dark:bg-gray-800"
          >
            {(
              [
                ["month", "Mesec"],
                ["range", "Obdobje"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={mode === value}
                onClick={() => setMode(value)}
                className={clsx(
                  "rounded px-3 py-1.5 text-sm font-medium transition-colors",
                  mode === value
                    ? "bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-gray-100"
                    : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === "month" ? (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Mesec
              </label>
              <MonthYearPicker
                year={year}
                month={month}
                onChange={(y, m) => {
                  setYear(y);
                  setMonth(m);
                }}
              />
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Od" htmlFor="sum-hours-from">
                  <Input
                    id="sum-hours-from"
                    type="date"
                    value={rangeFrom}
                    max={rangeTo || undefined}
                    onChange={(e) => setRangeFrom(e.target.value)}
                  />
                </Field>
                <Field label="Do" htmlFor="sum-hours-to">
                  <Input
                    id="sum-hours-to"
                    type="date"
                    value={rangeTo}
                    min={rangeFrom || undefined}
                    onChange={(e) => setRangeTo(e.target.value)}
                  />
                </Field>
              </div>
              {rangeInvalid && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  Datum „do“ mora biti enak ali za datumom „od“.
                </p>
              )}
            </div>
          )}

          <Field label="Partner" htmlFor="sum-hours-client">
            <select
              id="sum-hours-client"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value={ALL_CLIENTS}>Vsi partnerji</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company_name}
                </option>
              ))}
            </select>
          </Field>

          <div className="rounded-md border border-gray-200 border-l-4 border-l-blue-500 bg-white p-3 dark:border-gray-800 dark:border-l-blue-500 dark:bg-gray-900">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {mode === "month"
                ? "Skupaj ur v mesecu"
                : rangeInvalid
                  ? "Skupaj ur v obdobju"
                  : `Skupaj ur ${formatShortDate(rangeFrom)} – ${formatShortDate(rangeTo)}`}
            </p>
            <p className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {formatHours(result.hours)}
            </p>
            {mode === "month" && (
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {formatEUR(result.amount)}
              </p>
            )}
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {result.days} {result.days === 1 ? "dan" : result.days === 2 ? "dneva" : result.days <= 4 ? "dnevi" : "dni"} dela
            </p>

            {result.rows.length > 0 ? (
              <ul className="mt-2 space-y-0.5 border-t border-gray-100 pt-2 dark:border-gray-800">
                {result.rows.map((r) => (
                  <li
                    key={r.id}
                    className="flex justify-between gap-2 text-sm text-gray-700 dark:text-gray-300"
                  >
                    <span className="min-w-0 truncate">{r.name || "Brez imena"}</span>
                    <span className="flex-shrink-0 font-medium">
                      {formatHours(r.hours)}
                      {mode === "month" && (
                        <span className="ml-2 font-normal text-gray-500 dark:text-gray-400">
                          {formatEUR(r.amount)}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-gray-400 dark:text-gray-500">
                {mode === "month" ? "Ta mesec ni dela" : "V tem obdobju ni dela"}
                {allClients ? "." : " za tega partnerja."}
              </p>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
