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
