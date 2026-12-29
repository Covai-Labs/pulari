import {
  Observer,
  Body,
  SearchAltitude,
  SearchRiseSet,
  Illumination,
  MoonPhase,
  SearchMoonQuarter,
  NextMoonQuarter,
  Seasons,
  SearchLunarEclipse,
  NextLunarEclipse,
  SearchGlobalSolarEclipse,
  NextGlobalSolarEclipse,
  SearchLocalSolarEclipse,
  Equator,
  Horizon,
} from "astronomy-engine";
import { type City, midnight, shift, dateAt, dayMs } from "./calendar";

function altitude(body: Body, time: Date, obs: Observer) {
  const eq = Equator(body, time, obs, true, true);
  return Horizon(time, obs, eq.ra, eq.dec).altitude;
}
export function sunTimes(start: Date, end: Date, obs: Observer) {
  const threshold = -50 / 60;
  const find = (direction: number) =>
    SearchAltitude(
      Body.Sun,
      obs,
      direction,
      start,
      (+end - +start) / dayMs,
      threshold,
    )?.date;
  const up = find(1),
    down = find(-1);
  const rise = up && up < end ? up : null,
    set = down && down < end ? down : null;
  // Integrate intervals above the horizon, including dates with a sunset first.
  let since: Date | null =
    altitude(Body.Sun, start, obs) >= threshold ? start : null;
  let length = 0;
  for (const t of [rise, set]
    .filter((d): d is Date => !!d)
    .sort((a, b) => +a - +b)) {
    if (t === rise) since = t;
    else if (since) {
      length += +t - +since;
      since = null;
    }
  }
  if (since) length += +end - +since;
  return { rise, set, minutes: Math.round(length / 60000) };
}
export function sky(iso: string, [, , lat, lon, zone]: City) {
  const obs = new Observer(lat, lon, 0);
  const start = midnight(iso, zone),
    end = midnight(shift(iso, 1), zone);
  if (+start === +end) return null;
  const mid = new Date((+start + +end) / 2);
  const moon = (direction: number) => {
    const t = SearchRiseSet(
      Body.Moon,
      obs,
      direction,
      start,
      (+end - +start) / dayMs,
    )?.date;
    return t && t < end ? t : null;
  };
  return {
    ...sunTimes(start, end, obs),
    moonrise: moon(1),
    moonset: moon(-1),
    phase: MoonPhase(mid),
    illumination: Math.round(100 * Illumination(Body.Moon, mid).phase_fraction),
  };
}

export type EventType =
  | "new"
  | "first"
  | "full"
  | "third"
  | "solar"
  | "lunar"
  | "equinox"
  | "solstice";
export type SkyEvent = {
  type: EventType;
  time: Date;
  date: string;
  local?: boolean;
};
export function events(
  from: string,
  to: string,
  [, , lat, lon, zone]: City,
  eclipseMode: "local" | "global" = "local",
) {
  const obs = new Observer(lat, lon, 0);
  const start = midnight(from, zone),
    end = midnight(to, zone);
  const result: SkyEvent[] = [];
  function add(type: EventType, time: Date, local?: boolean) {
    if (time >= start && time < end)
      result.push({ type, time, date: dateAt(time, zone), local });
  }
  for (
    let q = SearchMoonQuarter(start);
    q.time.date < end;
    q = NextMoonQuarter(q)
  ) {
    add((["new", "first", "full", "third"] as const)[q.quarter], q.time.date);
  }
  for (let y = start.getUTCFullYear(); y <= end.getUTCFullYear(); y++) {
    const s = Seasons(y);
    add("equinox", s.mar_equinox.date);
    add("solstice", s.jun_solstice.date);
    add("equinox", s.sep_equinox.date);
    add("solstice", s.dec_solstice.date);
  }
  for (
    let e = SearchLunarEclipse(start);
    e.peak.date < end;
    e = NextLunarEclipse(e.peak)
  ) {
    add(
      "lunar",
      e.peak.date,
      eclipseMode === "global"
        ? undefined
        : altitude(Body.Moon, e.peak.date, obs) > 0,
    );
  }
  // Local maximum can fall on a different civil day from the global maximum.
  for (
    let e = SearchGlobalSolarEclipse(new Date(+start - dayMs));
    +e.peak.date < +end + dayMs;
    e = NextGlobalSolarEclipse(e.peak)
  ) {
    if (eclipseMode === "global") {
      add("solar", e.peak.date);
      continue;
    }
    const candidate = SearchLocalSolarEclipse(
      new Date(+e.peak.date - dayMs),
      obs,
    );
    const local =
      Math.abs(+candidate.peak.time.date - +e.peak.date) < dayMs &&
      candidate.peak.altitude > 0;
    add("solar", local ? candidate.peak.time.date : e.peak.date, local);
  }
  return result.sort((a, b) => +a.time - +b.time);
}
