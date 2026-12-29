import {
  indexOfMonth,
  isSupportedDate,
  months,
  shift,
  toTamilDate,
  minDate,
  maxDate,
} from "../packages/core/calendar";

export type Scope = "month" | "year" | "overview" | "range";
export type Period = { first: string; end: string };

export function yearOf(date: string, greg: boolean) {
  return greg ? Number(date.slice(0, 4)) : toTamilDate(date).yearStart;
}

function monthStart(date: string, greg: boolean, next = 0) {
  if (!greg) return months[indexOfMonth(date) + next][0];
  return new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1 + next, 1))
    .toISOString()
    .slice(0, 10);
}

// Clamp incomplete Gregorian months at the boundaries of the Tamil tables.
export function printPlan(
  scope: Scope,
  greg: boolean,
  date: string,
  year: number,
  range: Period,
) {
  let { first, end } = range;
  if (scope === "month") {
    first = monthStart(date, greg);
    end = shift(monthStart(date, greg, 1), -1);
  } else if (scope !== "range") {
    if (year < 1900 || year > 2100 || (greg && year === 1900)) return [];
    first = greg ? year + "-01-01" : months[(year - 1900) * 12][0];
    end = greg ? year + "-12-31" : shift(months[(year + 1 - 1900) * 12][0], -1);
  } else if (!isSupportedDate(first) || !isSupportedDate(end)) return [];
  if (first < minDate) first = minDate;
  if (end > maxDate) end = maxDate;
  const pages: Period[] = [];
  while (first <= end) {
    const next = monthStart(first, greg, 1);
    pages.push({ first, end: next > end ? end : shift(next, -1) });
    first = next;
  }
  return pages;
}
