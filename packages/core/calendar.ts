import { Temporal } from "@js-temporal/polyfill";
import boundaries from "./data/months.json";

export type City = [
  name: string,
  country: string,
  lat: number,
  lon: number,
  zone: string,
];
export const chennai: City = [
  "Chennai",
  "IN",
  13.0827,
  80.2707,
  "Asia/Kolkata",
];
export const months = boundaries;
export const last = months.length - 2;
export const dayMs = 86400000;
export function shift(iso: string, n: number) {
  return new Date(Date.parse(iso) + dayMs * n).toISOString().slice(0, 10);
}
export function indexOfMonth(iso: string) {
  let lo = 0,
    hi = months.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (months[mid][0] <= iso) lo = mid;
    else hi = mid;
  }
  return lo;
}
export function daysIn(i: number) {
  return (Date.parse(months[i + 1][0]) - Date.parse(months[i][0])) / dayMs;
}
export function tamilDay(iso: string) {
  return (
    1 + (Date.parse(iso) - Date.parse(months[indexOfMonth(iso)][0])) / dayMs
  );
}
export function dateAt(d: Date, zone: string) {
  return Temporal.Instant.fromEpochMilliseconds(d.getTime())
    .toZonedDateTimeISO(zone)
    .toPlainDate()
    .toString();
}
export function midnight(iso: string, zone: string) {
  return new Date(
    Temporal.PlainDate.from(iso).toZonedDateTime(zone).epochMilliseconds,
  );
}
export type NumeralStyle = "positional" | "traditional";
const digits = "௦௧௨௩௪௫௬௭௮௯";
export function tamilNumber(n: number, style: NumeralStyle = "positional") {
  if (!Number.isInteger(n) || n < 0 || n > 9999) return String(n);
  if (style === "positional" || n < 10)
    return String(n).replace(/\d/g, (d) => digits[+d]);
  const places: [number, string][] = [
    [1000, "௲"],
    [100, "௱"],
    [10, "௰"],
  ];
  let rem = n;
  let out = "";
  for (const [unit, sign] of places) {
    const q = Math.floor(rem / unit);
    if (q) {
      out += (q > 1 ? digits[q] : "") + sign;
      rem %= unit;
    }
  }
  return out + (rem ? digits[rem] : "");
}
export function clock(d: Date | null, zone: string) {
  if (!d) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: zone,
  }).format(new Date(+d + 30000));
}

export const tamil =
  "சித்திரை வைகாசி ஆனி ஆடி ஆவணி புரட்டாசி ஐப்பசி கார்த்திகை மார்கழி தை மாசி பங்குனி".split(
    " ",
  );
export const english =
  "Chithirai Vaikasi Aani Aadi Aavani Purattasi Aippasi Karthigai Margazhi Thai Maasi Panguni".split(
    " ",
  );

export const minDate = months[0][0];
export const maxDate = shift(months[last + 1][0], -1);
export type TamilDate = { yearStart: number; month: string; day: number };

export function isSupportedDate(iso: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(iso) &&
    iso >= minDate &&
    iso <= maxDate &&
    Number.isFinite(Date.parse(iso)) &&
    shift(iso, 0) === iso
  );
}

export function toTamilDate(iso: string): TamilDate {
  if (!isSupportedDate(iso)) throw new RangeError("Unsupported Gregorian date");
  const i = indexOfMonth(iso);
  return {
    yearStart: 1900 + Math.floor(i / 12),
    month: english[i % 12],
    day: tamilDay(iso),
  };
}

export function getTamilMonth(yearStart: number, month: string) {
  const n = english.indexOf(month);
  const i = (yearStart - 1900) * 12 + n;
  if (!Number.isInteger(yearStart) || n < 0 || i < 0 || i > last)
    throw new RangeError("Unsupported Tamil month");
  return { yearStart, month, start: months[i][0], days: daysIn(i) };
}

export function getTamilYear(yearStart: number) {
  return english.map((month) => getTamilMonth(yearStart, month));
}

export function toGregorianDate({ yearStart, month, day }: TamilDate) {
  const { start, days } = getTamilMonth(yearStart, month);
  if (!Number.isInteger(day) || day < 1 || day > days)
    throw new RangeError("Invalid Tamil day");
  return shift(start, day - 1);
}

// Inclusive. Skip years where the day does not occur.
export function getNextOccurrence(month: string, day: number, from: string) {
  if (!Number.isInteger(day) || day < 1 || day > 32)
    throw new RangeError("Invalid Tamil day");
  for (
    let y = toTamilDate(from).yearStart;
    y <= 1900 + Math.floor(last / 12);
    y++
  ) {
    const { start, days } = getTamilMonth(y, month);
    if (day > days) continue;
    const date = shift(start, day - 1);
    if (date >= from) return date;
  }
  return null;
}
