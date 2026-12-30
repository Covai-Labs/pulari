import { holidays, english, tamil, shift, toTamilDate, events } from "../core";
import { feeds, feedIds, type Feed } from "./catalog";

const compact = (iso: string) => iso.replaceAll("-", "");
const stamp = (time: Date) =>
  time.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
const escapeText = (s: string) =>
  s.replace(/[\\;,]/g, "\\$&").replace(/\r\n?|\n/g, "\\n");

// RFC 5545 counts UTF-8 octets, including the continuation space.
function fold(line: string) {
  let out = "",
    len = 0;
  for (const c of line) {
    const bytes = Buffer.byteLength(c);
    if (len + bytes > 75) {
      out += "\r\n ";
      len = 1;
    }
    out += c;
    len += bytes;
  }
  return out;
}
const skyFeeds = {
  new: ["moon", "புதுநிலா · New moon"],
  full: ["moon", "முழுநிலா · Full moon"],
  solar: ["eclipses", "சூரிய கிரகணம் · Solar eclipse (global peak)"],
  lunar: ["eclipses", "சந்திர கிரகணம் · Lunar eclipse (global peak)"],
  equinox: ["seasons", "சம இரவு நாள் · Equinox"],
  solstice: ["seasons", "கதிர்த்திருப்பம் · Solstice"],
} as const;

export function generateFeeds(now: Date) {
  const year = now.getUTCFullYear();
  const from = year - 1 + "-01-01",
    to = year + 4 + "-01-01";
  const updated = stamp(now);
  const lines = new Map<Feed, string[]>();
  for (const id of feedIds)
    lines.set(id, [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Pulari//Tamil Calendar//EN",
      "CALSCALE:GREGORIAN",
      "X-WR-CALNAME:Pulari · " + escapeText(feeds[id].join(" · ")),
    ]);
  function add(id: Feed, key: string, title: string, dt: string[]) {
    lines
      .get(id)!
      .push(
        "BEGIN:VEVENT",
        // Preserve existing event identities across the domain migration.
        "UID:" + id + "-" + key + "@deadrat-in.github.io",
        "DTSTAMP:" + updated,
        ...dt,
        "SUMMARY:" + escapeText(title),
        "TRANSP:TRANSPARENT",
        "END:VEVENT",
      );
  }
  for (let iso = from; iso < to; iso = shift(iso, 1)) {
    const { month, day } = toTamilDate(iso);
    const title =
      tamil[english.indexOf(month)] + " " + day + " · " + month + " " + day;
    const dt = [
      "DTSTART;VALUE=DATE:" + compact(iso),
      "DTEND;VALUE=DATE:" + compact(shift(iso, 1)),
    ];
    add("dates", iso, title, dt);
    // Daily dates already include day 1, so only add to `months` separately.
    add("all", "dates-" + iso, title, dt);
    if (day === 1) add("months", iso, title, dt);
  }
  for (const h of holidays) {
    if (h.banksOnly) continue;
    const key = h.year + "-" + h.id;
    const title = h.names.join(" · ");
    const dt = [
      "DTSTART;VALUE=DATE:" + compact(h.date),
      "DTEND;VALUE=DATE:" + compact(shift(h.date, 1)),
    ];
    add("holidays", key, title, dt);
    add("all", "holidays-" + key, title, dt);
  }
  for (const e of events(from, to, ["UTC", "", 0, 0, "UTC"], "global")) {
    if (e.type === "first" || e.type === "third") continue;
    const [feed, title] = skyFeeds[e.type];
    const key = e.type + "-" + e.date;
    const dt = ["DTSTART:" + stamp(e.time)];
    add(feed, key, title, dt);
    add("all", feed + "-" + key, title, dt);
  }
  return new Map(
    feedIds.map((id) => [
      id,
      [...lines.get(id)!, "END:VCALENDAR", ""].map(fold).join("\r\n"),
    ]),
  );
}
