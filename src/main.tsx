import { artwork, seasonInk } from "./artwork";
import { seasonForMonth } from "../packages/core/seasons";

import { Capacitor } from "@capacitor/core";
import { useState, useMemo, useEffect, useRef, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import {
  Check,
  Flag,
  Share2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  LocateFixed,
  Info,
  Sunrise,
  Sunset,
  Sun,
  MoonStar,
  ArrowUpFromLine as Moonrise,
  ArrowDownToLine as Moonset,
  CalendarDays,
  Printer,
  Search,
  Settings,
  Orbit,
  Eclipse,
  Globe2,
} from "lucide-react";
import {
  isSupportedDate,
  minDate,
  maxDate,
  type City,
  type NumeralStyle,
  chennai,
  clock,
  dateAt,
  months,
  indexOfMonth,
  shift,
  daysIn,
  last,
  tamilDay,
  tamilNumber,
  tamil,
  english,
} from "../packages/core/calendar";
import {
  events,
  sky,
  type EventType,
  type SkyEvent,
} from "../packages/core/sky";
import { feeds, feedIds } from "../packages/ical/catalog";
import {
  gazettes,
  holidayYears,
  holidays,
  holidaysOn,
  nextHolidaysAfter,
  type HolidayYear,
} from "../packages/core/holidays";
import { CopyButton } from "./CopyButton";
import { PrintCalendar } from "./PrintCalendar";
import { Modal } from "./Modal";
import { Converter } from "./Converter";
import { docBySlug, docPages, type DocSlug } from "./docs";
import { cityForTimezone, nearestCity } from "./location";
import { Moon } from "./Moon";
import "@fontsource-variable/noto-sans-tamil";
import "@fontsource-variable/noto-serif-tamil";
import "./style.css";

type ThemePref = "system" | "light" | "dark";
const isNative = Capacitor.isNativePlatform();
const publicBase = isNative ? "https://pulari.covai.org/" : undefined;
const localNames: Record<string, string> = {
  Chennai: "சென்னை",
  Coimbatore: "கோயம்புத்தூர்",
  Madurai: "மதுரை",
  London: "லண்டன்",
  Singapore: "சிங்கப்பூர்",
  Bengaluru: "பெங்களூரு",
  Jaffna: "யாழ்ப்பாணம்",
  Colombo: "கொழும்பு",
};
const quarters: Partial<Record<EventType, number>> = {
  new: 0,
  first: 90,
  full: 180,
  third: 270,
};
const repo = "https://github.com/Covai-Labs/pulari";
function saved<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Preferences are optional. */
  }
}
function linkedDate() {
  const iso = new URLSearchParams(location.search).get("date");
  return iso && isSupportedDate(iso) ? iso : null;
}
const compact = matchMedia("(max-width: 855px)");
function watchLayout(update: () => void) {
  compact.addEventListener("change", update);
  return () => compact.removeEventListener("change", update);
}

function App() {
  const narrow = useSyncExternalStore(watchLayout, () => compact.matches);
  const [paintings, setPaintings] = useState(() => saved("paintings", true));
  const [theme, setTheme] = useState<ThemePref>(() => {
    const v = saved<string>("theme", "system");
    return v === "light" || v === "dark" ? v : "system";
  });
  const [ta, language] = useState(() => saved("ta", true));
  const [trad, setTrad] = useState(() => saved("trad", false));
  const [numeralStyle, setNumeralStyle] = useState<NumeralStyle>(() =>
    saved<string>("numeralStyle", "positional") === "traditional"
      ? "traditional"
      : "positional",
  );
  const [weekStart, setWeekStart] = useState(() => {
    const v = saved<number>("weekStart", 1);
    return Number.isInteger(v) && v >= 0 && v <= 6 ? v : 1;
  });
  const showTrad = ta && trad;
  const num = (n: number) => (showTrad ? tamilNumber(n, numeralStyle) : n);
  const sym = (char: string, title: string) =>
    showTrad ? (
      <span className="sym" aria-hidden="true" title={title}>
        {char}
      </span>
    ) : null;
  const t = (a: string, b: string) => (ta ? a : b);
  const names = ta ? tamil : english;
  const [city, setCity] = useState<City>(
    () => saved<City | null>("city", null) ?? cityForTimezone(),
  );
  const zone = city[4];
  const [now, tick] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => tick(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  const today = dateAt(now, zone);
  const [picked, setPicked] = useState(linkedDate);
  useEffect(() => {
    const restore = () => setPicked(linkedDate());
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function pick(iso: string | null) {
    const url = new URL(location.href);
    if (iso) url.searchParams.set("date", iso);
    else url.searchParams.delete("date");
    if (url.href !== location.href) history.pushState(null, "", url);
    setPicked(iso);
  }
  const date = picked ?? today;
  const m = indexOfMonth(date),
    first = months[m][0],
    after = months[m + 1][0],
    end = shift(after, -1);
  const season = seasonForMonth(m);
  const art = paintings ? artwork(m) : undefined;
  const painting = art && (
    <img
      className="month-painting"
      alt=""
      src={art.mobile}
      srcSet={art.mobile + " 648w, " + art.desktop + " 1080w"}
      sizes="(max-width: 855px) 95vw, 400px"
      decoding="async"
      key={m}
      style={{ objectPosition: art.position }}
    />
  );
  const [panel, open] = useState<
    | "city"
    | "custom"
    | "info"
    | "lang"
    | "holidays"
    | "feeds"
    | "print"
    | "share"
    | "convert"
    | "jump"
    | "year"
    | null
  >(null);
  const [docSlug, setDocSlug] = useState<DocSlug>("methods");
  const openDoc = (slug: DocSlug) => {
    setDocSlug(slug);
    open("info");
  };
  const close = () => open(null);
  const closeLabel = t("மூடு", "Close");
  const [query, search] = useState("");
  const [cities, load] = useState<City[]>([]);
  const [failed, fail] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");
  const locRequestRef = useRef(0);
  const [offline, ready] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const nextHolidayRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (isNative) {
      ready(true);
    } else if ("serviceWorker" in navigator && import.meta.env.PROD) {
      navigator.serviceWorker
        .register("./sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then(() => ready(true))
        .catch(() => {});
    }
  }, []);
  function loadCities(): Promise<City[]> {
    fail(false);
    return fetch("./cities.json")
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load cities");
        return r.json() as Promise<City[]>;
      })
      .then((data) => {
        load(data);
        fail(false);
        return data;
      })
      .catch(() => {
        fail(true);
        return [];
      });
  }
  async function detectLocation() {
    if (!("geolocation" in navigator)) {
      setLocError(
        t(
          "இந்தச் சாதனத்தில் இருப்பிட வசதி இல்லை",
          "Location is unavailable on this device",
        ),
      );
      return;
    }
    const requestId = ++locRequestRef.current;
    setLocating(true);
    setLocError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (locRequestRef.current !== requestId) return;
        const list = cities.length ? cities : await loadCities();
        if (locRequestRef.current !== requestId) return;
        setLocating(false);
        if (!list.length) {
          setLocError(
            t("நகரப் பட்டியல் கிடைக்கவில்லை", "City index unavailable"),
          );
          return;
        }
        choose(nearestCity(pos.coords.latitude, pos.coords.longitude, list));
      },
      (err) => {
        if (locRequestRef.current !== requestId) return;
        setLocating(false);
        setLocError(
          err.code === err.PERMISSION_DENIED
            ? t(
                "இருப்பிட அனுமதி மறுக்கப்பட்டது",
                "Location permission was denied",
              )
            : t(
                "தற்போதைய இருப்பிடத்தைக் கண்டறிய முடியவில்லை",
                "Could not determine your location",
              ),
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }
  useEffect(() => {
    if (panel === "city") {
      setLocError("");
      if (!cities.length) void loadCities();
    } else {
      locRequestRef.current++;
      setLocating(false);
    }
  }, [panel]);
  useEffect(() => {
    document.documentElement.lang = t("ta", "en");
    save("ta", ta);
  }, [ta]);
  useEffect(() => {
    save("trad", trad);
  }, [trad]);
  useEffect(() => {
    save("numeralStyle", numeralStyle);
  }, [numeralStyle]);
  useEffect(() => {
    save("weekStart", weekStart);
  }, [weekStart]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    save("theme", theme);
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const syncMeta = () => {
      const dark = theme === "dark" || (theme === "system" && mq.matches);
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", dark ? "#101620" : "#15294a");
    };
    syncMeta();
    mq.addEventListener("change", syncMeta);
    return () => mq.removeEventListener("change", syncMeta);
  }, [theme]);
  function choose(c: City) {
    locRequestRef.current++;
    setLocating(false);
    setCity(c);
    save("city", c);
    close();
  }
  const display = (c: City) =>
    ta && ["IN", "LK", "GB", "SG"].includes(c[1])
      ? (localNames[c[0]] ?? c[0])
      : c[0];
  const locale = t("ta-IN", "en-GB");
  const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
    new Date(iso).toLocaleDateString(locale, { ...opts, timeZone: "UTC" });
  const short = (iso: string) => fmt(iso, { day: "numeric", month: "short" });
  const range =
    short(first) +
    (first.slice(0, 4) === end.slice(0, 4) ? "" : " " + first.slice(0, 4)) +
    " – " +
    short(end) +
    " " +
    end.slice(0, 4);
  const prev = t("முந்தைய மாதம்", "Previous month"),
    next = t("அடுத்த மாதம்", "Next month");
  const go = (n: number) => {
    pick(shift(months[n][0], Math.min(daysIn(n), tamilDay(date)) - 1));
    close();
  };
  const [jumpYear, setYear] = useState(2026);
  const day = useMemo(() => sky(date, city), [date, city]);
  const list = useMemo(() => events(first, after, city), [first, after, city]);
  const year = date.slice(0, 4);
  const annual = useMemo(
    () =>
      panel === "year"
        ? events(year + "-01-01", +year + 1 + "-01-01", city).filter(
            (e) => quarters[e.type] === undefined,
          )
        : [],
    [panel, year, city],
  );
  const labels: Record<EventType, string> = {
    new: t("புதுநிலா", "New moon"),
    first: t("முதல் கால் நிலா", "First quarter"),
    full: t("முழுநிலா", "Full moon"),
    third: t("கடைசி கால் நிலா", "Last quarter"),
    solar: t("சூரிய கிரகணம்", "Solar eclipse"),
    lunar: t("சந்திர கிரகணம்", "Lunar eclipse"),
    equinox: t("சம இரவு நாள்", "Equinox"),
    solstice: t("கதிர்த்திருப்பம்", "Solstice"),
  };
  const phaseNames = [
    labels.new,
    t("வளர்பிறை", "Waxing crescent"),
    labels.first,
    t("வளர்நிலா", "Waxing gibbous"),
    labels.full,
    t("தேய்நிலா", "Waning gibbous"),
    labels.third,
    t("தேய்பிறை", "Waning crescent"),
  ];
  const phase = list.find(
    (e) => e.date === date && quarters[e.type] !== undefined,
  );
  const time = (d: Date | null) => clock(d, zone);
  const startOffset = (new Date(first).getUTCDay() - weekStart + 7) % 7,
    count = daysIn(m);
  const holidayLabel = t("தமிழ்நாடு விடுமுறைகள்", "TN holidays");
  const [holidayYear, setHolidayYear] = useState<HolidayYear>(holidayYears[0]);
  const selectedHolidays = holidaysOn(date);
  const selectedHoliday = selectedHolidays
    .map((h) => h.names[ta ? 0 : 1])
    .join(" · ");
  const selectedBankOnly =
    selectedHolidays.length > 0 && selectedHolidays.every((h) => h.banksOnly);
  const nextHolidays = useMemo(() => nextHolidaysAfter(date), [date]);
  const nextHoliday = nextHolidays[0] ?? null;
  const nextHolidayLabel = nextHolidays
    .map((h) => h.names[ta ? 0 : 1])
    .join(" · ");
  const yearHasHolidayData = holidayYears.includes(year as HolidayYear);
  const openHolidays = () => {
    const targetYear =
      nextHoliday?.year ??
      (yearHasHolidayData
        ? (year as HolidayYear)
        : holidayYears[holidayYears.length - 1]);
    setHolidayYear(targetYear);
    open("holidays");
  };
  useEffect(() => {
    if (panel === "holidays") {
      requestAnimationFrame(() =>
        nextHolidayRef.current?.scrollIntoView({ block: "center" }),
      );
    }
  }, [panel, holidayYear]);
  const shortTamilDate = (iso: string) =>
    names[indexOfMonth(iso) % 12] + " " + num(tamilDay(iso));
  const moveGridFocus = (target: string) => {
    const clamped =
      target < minDate ? minDate : target > maxDate ? maxDate : target;
    pick(clamped);
    requestAnimationFrame(() => {
      gridRef.current
        ?.querySelector<HTMLButtonElement>(`button[data-cell="${clamped}"]`)
        ?.focus();
    });
  };
  const [shareCopied, setShareCopied] = useState(false);
  const shareTimerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (shareTimerRef.current !== null) clearTimeout(shareTimerRef.current);
    };
  }, []);
  const feedLabel = t("நாட்காட்டியில் சேர்", "Subscribe");
  const shareLabel = t("பகிர்", "Share date");
  const dateLink = new URL("?date=" + date, publicBase ?? location.href).href;
  const dateText =
    names[m % 12] +
    " " +
    num(tamilDay(date)) +
    " · " +
    fmt(date, { dateStyle: "full" });
  async function shareDate() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: dateText, text: dateText, url: dateLink });
        return;
      } catch (err) {
        if ((err as DOMException)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(dateLink);
      setShareCopied(true);
      if (shareTimerRef.current !== null) clearTimeout(shareTimerRef.current);
      shareTimerRef.current = window.setTimeout(
        () => setShareCopied(false),
        2000,
      );
    } catch {
      open("share");
    }
  }
  const convertLabel = t("தேதி மாற்றி", "Convert date");
  const todayLabel = t("இன்று", "Today");
  const hit = query.trim().toLowerCase();
  const results = useMemo(() => {
    const q =
      new Map([
        ["madras", "chennai"],
        ["kovai", "coimbatore"],
        ["trichy", "tiruchirappalli"],
        ["bangalore", "bengaluru"],
      ]).get(hit) ?? hit;
    const base = [
      chennai,
      ...cities.filter((c) => !(c[0] === "Chennai" && c[1] === "IN")),
    ];
    const key = (c: City) => c[0].toLowerCase();
    if (!q)
      return base
        .filter((c) =>
          [
            "Chennai",
            "Coimbatore",
            "Madurai",
            "Singapore",
            "London",
            "Toronto",
            "Sydney",
            "New York City",
            "Jaffna",
          ].includes(c[0]),
        )
        .slice(0, 12);
    return base
      .filter((c) => key(c).includes(q) || localNames[c[0]]?.includes(q))
      .sort(
        (a, b) =>
          Number(key(b) === q) - Number(key(a) === q) ||
          Number(key(b).startsWith(q)) - Number(key(a).startsWith(q)),
      )
      .slice(0, 40);
  }, [cities, hit]);
  function eventCard(e: SkyEvent) {
    const angle = quarters[e.type];
    return (
      <button
        key={e.type + e.date}
        className={"event" + (date === e.date ? " active" : "")}
        onClick={() => {
          pick(e.date);
          close();
        }}
        disabled={e.date < months[0][0] || e.date >= months[last + 1][0]}
      >
        {angle !== undefined ? (
          <Moon angle={angle} size={30} />
        ) : e.local !== undefined ? (
          <Eclipse />
        ) : (
          <Sun />
        )}
        <span>
          <b>{labels[e.type]}</b>
          <small>
            {short(e.date)} · {time(e.time)}
          </small>
          {e.local !== undefined && (
            <small>
              {e.local
                ? t("உள்ளூர் உச்சம்", "Peak above horizon")
                : t("உலக உச்சம்", "Global peak")}
            </small>
          )}
        </span>
      </button>
    );
  }
  return (
    <>
      <header>
        <div className="wrap row">
          <div className="brand">
            <img src="./sun.svg" alt="" width="41" />
            {t("புலரி", "Pulari")}
          </div>
          <nav>
            <button
              className="lang"
              onClick={() => language(!ta)}
              aria-label={t("Switch to English", "தமிழிற்கு மாற்று")}
            >
              <Globe2 />
              {t("English", "தமிழ்")}
            </button>
            <button
              className="num-pref"
              aria-label={t("அமைப்புகள்", "Settings")}
              title={t("அமைப்புகள்", "Settings")}
              onClick={() => open("lang")}
            >
              <Settings />
            </button>
          </nav>
        </div>
      </header>
      <main className="wrap">
        <div
          className="columns"
          style={{ "--season": seasonInk(m) } as React.CSSProperties}
        >
          <section className="calendar card">
            {narrow && painting}
            {narrow && (
              <div className="season-line">{t(season.ta, season.en)}</div>
            )}
            <div className="row toolbar">
              <div>
                <button
                  className="title"
                  onClick={() => {
                    setYear(1900 + Math.floor(m / 12));
                    open("jump");
                  }}
                >
                  <h1>{names[m % 12]}</h1>
                  <ChevronDown />
                </button>
                <div className="range">{range}</div>
              </div>
              <div className="actions">
                <button onClick={() => pick(null)}>{todayLabel}</button>
                <button
                  disabled={m === 0}
                  aria-label={prev}
                  onClick={() => go(m - 1)}
                >
                  <ChevronLeft />
                </button>
                <button
                  disabled={m === last}
                  aria-label={next}
                  onClick={() => go(m + 1)}
                >
                  <ChevronRight />
                </button>
              </div>
            </div>
            <div className="week">
              {(() => {
                const days = t(
                  "ஞாயி திங் செவ் புத வியா வெள் சனி",
                  "Sun Mon Tue Wed Thu Fri Sat",
                ).split(" ");
                return Array.from({ length: 7 }, (_, i) => {
                  const d = (weekStart + i) % 7;
                  return (
                    <span key={d} className={d === 0 ? "sun" : undefined}>
                      {days[d]}
                    </span>
                  );
                });
              })()}
            </div>
            <div
              className="grid"
              ref={gridRef}
              style={{
                gridTemplateRows:
                  "repeat(" + Math.ceil((startOffset + count) / 7) + ",1fr)",
              }}
            >
              {Array.from(
                { length: Math.ceil((startOffset + count) / 7) * 7 },
                (_, i) => {
                  const n = i - startOffset + 1,
                    iso = shift(first, n - 1),
                    outside = n < 1 || n > count;
                  if (outside) return <div key={i} className="empty" />;
                  const hs = holidaysOn(iso);
                  const hasPublic = hs.some((h) => !h.banksOnly);
                  const bankOnly = hs.length > 0 && !hasPublic;
                  const holiday = hs
                    .map((h) => h.names[ta ? 0 : 1])
                    .join(" · ");
                  const markers = list.filter((e) => e.date === iso);
                  return (
                    <button
                      key={iso}
                      data-cell={iso}
                      tabIndex={date === iso ? 0 : -1}
                      aria-label={
                        names[m % 12] +
                        " " +
                        n +
                        ", " +
                        iso +
                        (holiday ? ", " + holiday : "")
                      }
                      title={holiday || undefined}
                      aria-pressed={date === iso}
                      aria-current={today === iso ? "date" : undefined}
                      className={
                        "cell" + (new Date(iso).getUTCDay() === 0 ? " sun" : "")
                      }
                      onClick={() => pick(iso)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowLeft") {
                          e.preventDefault();
                          moveGridFocus(shift(iso, -1));
                        } else if (e.key === "ArrowRight") {
                          e.preventDefault();
                          moveGridFocus(shift(iso, 1));
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          moveGridFocus(shift(iso, -7));
                        } else if (e.key === "ArrowDown") {
                          e.preventDefault();
                          moveGridFocus(shift(iso, 7));
                        } else if (e.key === "Home") {
                          e.preventDefault();
                          moveGridFocus(first);
                        } else if (e.key === "End") {
                          e.preventDefault();
                          moveGridFocus(end);
                        }
                      }}
                    >
                      {hs.length > 0 && (
                        <i
                          className={
                            bankOnly ? "holiday-mark bank-only" : "holiday-mark"
                          }
                          aria-hidden="true"
                        />
                      )}
                      <b>{num(n)}</b>
                      <small>
                        {iso.endsWith("01")
                          ? short(iso)
                          : Number(iso.slice(-2))}
                      </small>
                      <span className="markers">
                        {markers.map((e) =>
                          quarters[e.type] !== undefined ? (
                            <Moon
                              key={e.type}
                              size={16}
                              angle={quarters[e.type]!}
                            />
                          ) : (
                            <Orbit key={e.type} size={15} />
                          ),
                        )}
                      </span>
                    </button>
                  );
                },
              )}
            </div>
            {selectedHoliday && (
              <div
                className={
                  "holiday-detail" + (selectedBankOnly ? " bank-only" : "")
                }
              >
                <Flag size={16} />
                <span>
                  {t("தமிழ்நாடு", "Tamil Nadu")} · {selectedHoliday}
                </span>
              </div>
            )}
            <div className="legend">
              <b>{num(1)}</b>
              {sym("௳", "நாள் (௳)")}
              {t("தமிழ் தேதி", "Tamil date")}
              <span>{Number(first.slice(-2))}</span>
              {t("ஆங்கில தேதி", "Gregorian date")}
              <i className="legend-dot" aria-hidden="true" />
              {todayLabel}
              <i className="legend-corner" aria-hidden="true" />
              {t("விடுமுறை", "Holiday")}
              <i className="legend-corner bank-only" aria-hidden="true" />
              {t("வங்கி மட்டும்", "Banks only")}
              <button onClick={() => openDoc("methods")}>
                <Info />
                {t("கணக்கீடு", "Method")}
              </button>
            </div>
            <div className="tools">
              <button onClick={openHolidays}>
                <Flag />
                {holidayLabel}
              </button>
              <button onClick={() => open("convert")}>
                <CalendarDays />
                {convertLabel}
              </button>
              <button onClick={() => open("print")}>
                <Printer />
                {t("அச்சிடு", "Print")}
              </button>
              <button onClick={() => open("feeds")}>
                <Globe2 />
                {feedLabel}
              </button>
            </div>
          </section>
          <aside className="card" aria-live="polite">
            {!narrow && painting}
            <div className={art || !paintings ? "art caption" : "art"}>
              <div className="art-top">
                <b
                  className="season-name"
                  title={t(season.description.ta, season.description.en)}
                >
                  {t(season.ta, season.en)}
                </b>
                <button
                  type="button"
                  className="art-share"
                  onClick={shareDate}
                  title={
                    shareCopied
                      ? t("இணைப்பு நகலெடுக்கப்பட்டது", "Link copied")
                      : shareLabel
                  }
                  aria-label={
                    shareCopied
                      ? t("இணைப்பு நகலெடுக்கப்பட்டது", "Link copied")
                      : shareLabel
                  }
                >
                  {shareCopied ? <Check size={16} /> : <Share2 size={16} />}
                </button>
              </div>
              <span>{fmt(date, { weekday: "long" })}</span>
              <h2 aria-label={names[m % 12] + " " + tamilDay(date)}>
                {sym("௴", "மாதம் (௴)")}
                {names[m % 12]} {sym("௳", "நாள் (௳)")}
                {num(tamilDay(date))}
              </h2>
              <span>
                {fmt(date, { day: "numeric", month: "long", year: "numeric" })}
              </span>
            </div>
            {nextHoliday && (
              <button
                className="next-holiday"
                onClick={() => pick(nextHoliday.date)}
              >
                <Flag size={16} />
                <div>
                  <small>{t("அடுத்த விடுமுறை", "Next holiday")}</small>
                  <b>{nextHolidayLabel}</b>
                  <span>
                    {shortTamilDate(nextHoliday.date)} ·{" "}
                    {fmt(nextHoliday.date, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <ChevronRight size={16} />
              </button>
            )}
            <div className="details">
              <div className="row place">
                <b>
                  <MapPin />
                  {display(city)}
                </b>
                <small>{zone.replaceAll("_", " ")}</small>
              </div>
              {day ? (
                <>
                  <div className="stats">
                    <div>
                      <span>
                        <Sunrise />
                        {t("சூரிய உதயம்", "Sunrise")}
                      </span>
                      <strong
                        title={
                          day.rise
                            ? undefined
                            : t("இந்நாளில் உதயம் இல்லை", "No sunrise on this date")
                        }
                      >
                        {time(day.rise)}
                      </strong>
                      {!day.rise && (
                        <small className="no-event">
                          {t("இந்நாளில் இல்லை", "None on this date")}
                        </small>
                      )}
                    </div>
                    <div>
                      <span>
                        <Sunset />
                        {t("சூரிய மறைவு", "Sunset")}
                      </span>
                      <strong
                        title={
                          day.set
                            ? undefined
                            : t("இந்நாளில் மறைவு இல்லை", "No sunset on this date")
                        }
                      >
                        {time(day.set)}
                      </strong>
                      {!day.set && (
                        <small className="no-event">
                          {t("இந்நாளில் இல்லை", "None on this date")}
                        </small>
                      )}
                    </div>
                  </div>
                  <div className="strip">
                    <Sun />
                    {t("பகல் நேரம்", "Daylight")}{" "}
                    <b>
                      {Math.floor(day.minutes / 60)} {t("மணி", "h")}{" "}
                      {day.minutes % 60} {t("நிமி", "min")}
                    </b>
                  </div>
                  <div className="lunar">
                    <Moon angle={day.phase} size={41} />
                    <div>
                      <b>
                        {phase
                          ? labels[phase.type]
                          : phaseNames[Math.floor(day.phase / 90) * 2 + 1]}
                      </b>
                      <small>
                        {day.illumination}% {t("ஒளிர்வு", "illuminated")}
                      </small>
                    </div>
                  </div>
                  <div className="stats night">
                    <div>
                      <span>
                        <Moonrise />
                        {t("நிலவு உதயம்", "Moonrise")}
                      </span>
                      <strong
                        title={
                          day.moonrise
                            ? undefined
                            : t(
                                "சந்திர நாள் ~24 மணி 50 நிமிடம் என்பதால் இந்நாளில் நிலவு உதயம் இல்லை",
                                "No moonrise on this local date (a lunar day is ~24h 50m)",
                              )
                        }
                      >
                        {time(day.moonrise)}
                      </strong>
                      {!day.moonrise && (
                        <small className="no-event">
                          {t("இந்நாளில் இல்லை", "None on this date")}
                        </small>
                      )}
                    </div>
                    <div>
                      <span>
                        <Moonset />
                        {t("நிலவு மறைவு", "Moonset")}
                      </span>
                      <strong
                        title={
                          day.moonset
                            ? undefined
                            : t(
                                "சந்திர நாள் ~24 மணி 50 நிமிடம் என்பதால் இந்நாளில் நிலவு மறைவு இல்லை",
                                "No moonset on this local date (a lunar day is ~24h 50m)",
                              )
                        }
                      >
                        {time(day.moonset)}
                      </strong>
                      {!day.moonset && (
                        <small className="no-event">
                          {t("இந்நாளில் இல்லை", "None on this date")}
                        </small>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <p>
                  {t("இந்த இடத்தில் இத்தேதி இல்லை", "This date was skipped here.")}
                </p>
              )}
            </div>
          </aside>
        </div>
        <section className="horizon">
          <div className="row">
            <h2>
              <MoonStar />
              {t("இந்த மாத வானியல் நிகழ்வுகள்", "Sky events this month")}
            </h2>
            <button onClick={() => open("year")}>
              {year} <ChevronRight />
            </button>
          </div>
          <div className="events">{list.map(eventCard)}</div>
        </section>
        <footer className="row">
          <span className="footer-meta">
            {offline && t("இணையமின்றி இயங்கும் · ", "Offline ready · ")}
            <a href={repo} target={isNative ? undefined : "_blank"} rel="noreferrer">
              {t("மூலக்குறியீடு", "Source")} (GitHub)
            </a>{" "}
            ·{" "}
            <a href={`${repo}/blob/main/LICENSE`} target={isNative ? undefined : "_blank"} rel="noreferrer">
              AGPL-3.0
            </a>{" "}
            ·{" "}
            <a href="https://www.geonames.org/" target={isNative ? undefined : "_blank"} rel="noreferrer">
              GeoNames · CC BY
            </a>
          </span>
          <span className="footer-links">
            {docPages.map((p) => (
              <button
                key={p.slug}
                type="button"
                className="link-btn"
                onClick={() => openDoc(p.slug)}
              >
                {p.navLabel}
              </button>
            ))}
          </span>
        </footer>
      </main>
      <PrintCalendar
        city={city}
        key={date}
        date={date}
        ta={ta}
        num={num}
        weekStart={weekStart}
        choosing={panel === "print"}
        close={close}
        reopen={() => open("print")}
      />
      {panel === "city" && (
        <Modal
          title={t("நகரத்தைத் தேர்வு செய்க", "Select a city")}
          close={close}
          closeLabel={closeLabel}
        >
          <div className="search">
            <Search />
            <input
              autoFocus
              placeholder={t("நகரத்தின் பெயர்", "Find a city")}
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          <div className="city-actions">
            <button
              className="manual"
              type="button"
              disabled={locating}
              onClick={detectLocation}
            >
              <LocateFixed />
              {locating
                ? t("கண்டறிகிறது…", "Locating…")
                : t("தற்போதைய இருப்பிடம்", "Use current location")}
            </button>
            <button
              className="manual"
              type="button"
              onClick={() => open("custom")}
            >
              <MapPin />
              {t("அட்சரேகை, தீர்க்கரேகை", "Enter coordinates")}
            </button>
          </div>
          {locError && (
            <p className="loc-error" role="status">
              {locError}
            </p>
          )}
          <div className="options">
            {results.map((c, i) => (
              <button key={i} onClick={() => choose(c)}>
                {display(c)} · {c[1]}
                <small>
                  {c[2].toFixed(2)}, {c[3].toFixed(2)}
                </small>
              </button>
            ))}
            {failed ? (
              <div className="city-error">
                <p>{t("நகரப் பட்டியல் கிடைக்கவில்லை", "City index unavailable")}</p>
                <button className="retry-btn" onClick={loadCities}>
                  {t("மீண்டும் முயல்க", "Retry")}
                </button>
              </div>
            ) : !cities.length ? (
              "…"
            ) : !results.length ? (
              <div className="city-error">
                <p>
                  {t(
                    "பொருத்தம் இல்லை. ஆங்கிலத்தில் தேடவும் அல்லது கீழ்க்கண்ட நகரத்தைத் தேர்வு செய்க.",
                    "No matches. Try a nearby city or select one below.",
                  )}
                </p>
                <div className="city-suggestions">
                  {[
                    "Chennai",
                    "Coimbatore",
                    "Madurai",
                    "Singapore",
                    "London",
                    "Jaffna",
                  ].map((name) => {
                    const label = ta ? (localNames[name] ?? name) : name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => search(label)}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </Modal>
      )}
      {panel === "lang" && (
        <Modal
          title={t("அமைப்புகள்", "Settings")}
          close={close}
          closeLabel={closeLabel}
        >
          <div className="prefs">
            <div className="pref-row pref-action">
              <span>{t("நகரம்", "City")}</span>
              <button
                type="button"
                onClick={() => {
                  search("");
                  open("city");
                }}
              >
                <MapPin size={15} />
                {display(city)}
                <ChevronRight size={15} />
              </button>
            </div>
            <label className="pref-row">
              {t("மொழி", "Language")}
              <select
                value={ta ? "ta" : "en"}
                onChange={(e) => language(e.target.value === "ta")}
              >
                <option value="ta">தமிழ்</option>
                <option value="en">English</option>
              </select>
            </label>
            <label className="pref-row">
              {t("தோற்றம்", "Theme")}
              <select
                value={theme}
                onChange={(e) => {
                  const v = e.target.value;
                  setTheme(v === "light" || v === "dark" ? v : "system");
                }}
              >
                <option value="system">{t("சாதன அமைப்பு", "System")}</option>
                <option value="light">{t("வெளிர்", "Light")}</option>
                <option value="dark">{t("இருண்ட", "Dark")}</option>
              </select>
            </label>
            <label className="pref-row">
              {t("வாரம் தொடங்கும் நாள்", "Week starts on")}
              <select
                value={weekStart}
                onChange={(e) => setWeekStart(Number(e.target.value))}
              >
                {t(
                  "ஞாயிறு திங்கள் செவ்வாய் புதன் வியாழன் வெள்ளி சனி",
                  "Sunday Monday Tuesday Wednesday Thursday Friday Saturday",
                )
                  .split(" ")
                  .map((label, i) => (
                    <option key={i} value={i}>
                      {label}
                    </option>
                  ))}
              </select>
            </label>
            <label className="toggle">
              <input
                type="checkbox"
                checked={paintings}
                onChange={(e) => {
                  setPaintings(e.target.checked);
                  save("paintings", e.target.checked);
                }}
              />
              {t("மாத ஓவியங்களைக் காட்டு", "Show monthly paintings")}
            </label>
            <div className="num-sample">
              <small>{t("மாதிரித் தேதி", "Sample date")}</small>
              <strong>
                {sym("௴", "மாதம் (௴)")}
                {names[m % 12]} {sym("௳", "நாள் (௳)")}
                {num(tamilDay(date))}
              </strong>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={trad}
                onChange={(e) => setTrad(e.target.checked)}
              />
              {t(
                "பாரம்பரிய வடிவம் (௳ ௴ ௵ · தமிழ் எண்கள்)",
                "Traditional format (Tamil mode: symbols & numerals)",
              )}
            </label>
            {trad && (
              <label className="pref-row">
                {t("எண் வடிவம்", "Numeral style")}
                <select
                  value={numeralStyle}
                  onChange={(e) =>
                    setNumeralStyle(
                      e.target.value === "traditional"
                        ? "traditional"
                        : "positional",
                    )
                  }
                >
                  <option value="positional">
                    {t("நவீன தமிழ் எண்கள் (௧௪)", "Positional Tamil digits (௧௪)")}
                  </option>
                  <option value="traditional">
                    {t("மரபு தமிழ் எண்கள் (௰௪)", "Traditional place-value (௰௪)")}
                  </option>
                </select>
              </label>
            )}
          </div>
          <div className="settings-docs">
            <small>{t("ஆவணங்கள்", "Docs & legal")}</small>
            <div className="doc-links-row">
              {docPages.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => openDoc(p.slug)}
                >
                  {p.navLabel}
                </button>
              ))}
            </div>
          </div>
        </Modal>
      )}
      {panel === "custom" && (
        <Modal
          title={t("இடம்", "Custom location")}
          close={close}
          closeLabel={closeLabel}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              choose([
                String(data.get("place")).trim() || t("என் இடம்", "My location"),
                "",
                Number(data.get("lat")),
                Number(data.get("lon")),
                String(data.get("zone")),
              ]);
            }}
          >
            <label>
              {t("பெயர்", "Name")}
              <input
                name="place"
                maxLength={30}
                placeholder={t("என் இடம்", "My location")}
              />
            </label>
            <label>
              {t("அட்சரேகை", "Latitude")}
              <input
                name="lat"
                required
                type="number"
                min={-90}
                max={90}
                step="any"
                defaultValue={city[2]}
              />
            </label>
            <label>
              {t("தீர்க்கரேகை", "Longitude")}
              <input
                name="lon"
                required
                type="number"
                min={-180}
                max={180}
                step="any"
                defaultValue={city[3]}
              />
            </label>
            <label>
              {t("நேர மண்டலம்", "Time zone")}
              <select name="zone" defaultValue={zone}>
                {Array.from(
                  new Set([zone, "UTC", ...Intl.supportedValuesOf("timeZone")]),
                ).map((z) => (
                  <option key={z}>{z}</option>
                ))}
              </select>
            </label>
            <button type="submit">{t("சேமி", "Save")}</button>
          </form>
        </Modal>
      )}
      {panel === "holidays" && (
        <Modal title={holidayLabel} close={close} closeLabel={closeLabel}>
          <label>
            {t("ஆண்டு", "Year")}
            <select
              value={holidayYear}
              onChange={(e) => setHolidayYear(e.target.value as HolidayYear)}
            >
              {holidayYears.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </label>
          <p>
            {t(
              "ஆண்டு அரசிதழில் உள்ள நாட்கள் மட்டும். உள்ளூர் விடுமுறைகளும் பின்னர் வரும் மாற்றங்களும் இதில் இல்லாமல் இருக்கலாம்.",
              "Annual orders only. Local holidays and later changes may be missing.",
            )}{" "}
            <a
              href={gazettes[holidayYear]}
              target={isNative ? undefined : "_blank"}
              rel="noreferrer"
            >
              {t("அரசிதழ்", "Gazette")} (PDF)
            </a>
          </p>
          <div className="holiday-list">
            {holidays
              .filter((h) => h.year === holidayYear)
              .map((h) => {
                const isNextDate = nextHoliday?.date === h.date;
                const isFirstNext = isNextDate && nextHoliday?.id === h.id;
                return (
                  <button
                    key={h.id}
                    ref={isFirstNext ? nextHolidayRef : undefined}
                    className={
                      (isNextDate ? "next " : "") +
                      (h.banksOnly ? "bank-only" : "")
                    }
                    onClick={() => {
                      pick(h.date);
                      close();
                    }}
                  >
                    <time dateTime={h.date}>
                      {fmt(h.date, {
                        day: "numeric",
                        month: "short",
                        weekday: "short",
                      })}
                    </time>
                    <span>
                      {h.names[ta ? 0 : 1]}
                      {isNextDate && (
                        <em className="badge">{t("அடுத்தது", "Next")}</em>
                      )}
                    </span>
                  </button>
                );
              })}
          </div>
        </Modal>
      )}
      {panel === "feeds" && (
        <Modal title={feedLabel} close={close} closeLabel={closeLabel}>
          <p>
            {t(
              "தானாகப் புதுப்பிக்க, இணைப்பை நகலெடுத்து உங்கள் நாட்காட்டியில் இணைக்கவும். பதிவிறக்கிய கோப்பு தானாகப் புதுப்பிக்கப்படாது.",
              "Copy a URL and subscribe in your calendar app for updates. Download an ICS file for a one-time import.",
            )}
          </p>
          <p>
            {t(
              "கிரகணங்கள் உலக உச்ச நேரத்தில் காட்டப்படும். உங்கள் பகுதியில் தெரியாமல் இருக்கலாம்.",
              "Eclipses use global peak times and may not be visible locally.",
            )}
          </p>
          {(() => {
            const renderFeed = (id: (typeof feedIds)[number]) => {
              const link = new URL(
                "./feeds/" + id + ".ics",
                publicBase ?? location.href,
              ).href;
              const name = feeds[id][ta ? 0 : 1];
              return (
                <div
                  className={id === "all" ? "feed feed-all" : "feed"}
                  key={id}
                >
                  <b>{name}</b>
                  {id === "all" && (
                    <small>
                      {t(
                        "தினசரி தேதிகள், விடுமுறைகள், முழுநிலா/புதுநிலா, கிரகணங்கள், சம இரவு/கதிர்த்திருப்ப நாட்கள் (இரட்டிப்பு இன்றி).",
                        "Daily Tamil dates, TN holidays, full & new moons, eclipses, and seasons (no duplicates).",
                      )}
                    </small>
                  )}
                  {id === "holidays" && (
                    <small>
                      {holidayYears.join(", ")} ·{" "}
                      {t(
                        "வங்கிகளுக்கு மட்டும் உள்ள நாட்கள் நீங்கலாக",
                        "Excludes bank-only dates",
                      )}
                    </small>
                  )}
                  <CopyButton
                    label={t("இணைப்பை நகலெடு", "Copy URL")}
                    text={link}
                    ta={ta}
                  />
                  <a href={link} download={isNative ? undefined : id + ".ics"}>
                    {t("பதிவிறக்கு", "Download")} .ics
                  </a>
                </div>
              );
            };
            return (
              <>
                {renderFeed("all")}
                <h4 className="feed-group-title">
                  {t("தனித் தனி இணைப்புகள்", "Individual feeds")}
                </h4>
                {feedIds.filter((id) => id !== "all").map(renderFeed)}
              </>
            );
          })()}
        </Modal>
      )}
      {panel === "share" && (
        <Modal title={shareLabel} close={close} closeLabel={closeLabel}>
          <p>{dateText}</p>
          <textarea
            aria-label={t("தேர்ந்தெடுத்து நகலெடுக்கவும்", "Select and copy")}
            readOnly
            autoFocus
            rows={2}
            onFocus={(e) => e.currentTarget.select()}
            value={dateLink}
          />
        </Modal>
      )}
      {panel === "convert" && (
        <Modal title={convertLabel} close={close} closeLabel={closeLabel}>
          <Converter
            initial={date}
            ta={ta}
            show={(iso) => {
              pick(iso);
              close();
            }}
          />
        </Modal>
      )}
      {panel === "jump" && (
        <Modal
          title={t("மாதத்தைத் தேர்வு செய்க", "Select a month")}
          close={close}
          closeLabel={closeLabel}
        >
          <label>
            <CalendarDays />
            {sym("௵", "வருடம் (௵)")}
            {t("சித்திரை தொடங்கும் ஆண்டு", "Year starting in Chithirai")}
            <select value={jumpYear} onChange={(e) => setYear(+e.target.value)}>
              {Array.from({ length: 201 }, (_, i) => (
                <option key={i}>{1900 + i}</option>
              ))}
            </select>
          </label>
          <div className="jump">
            {names.map((name, i) => {
              const k = (jumpYear - 1900) * 12 + i;
              return (
                <button key={i} onClick={() => go(k)}>
                  {name}
                  <small>
                    {fmt(months[k][0], { month: "short", year: "numeric" })}
                  </small>
                </button>
              );
            })}
          </div>
        </Modal>
      )}
      {panel === "year" && (
        <Modal
          close={close}
          closeLabel={closeLabel}
          title={year + " · " + t("வானியல் நிகழ்வுகள்", "Sky events")}
        >
          <p>
            {t(
              "கிரகண உச்சம் அடிவானத்திற்கு மேல் இருந்தால் உள்ளூர் நேரம் காட்டப்படும். இல்லையெனில் உலக உச்சம் காட்டப்படும்.",
              "Eclipses show the peak above the horizon when available. Global peaks do not imply local visibility. All times use the selected city.",
            )}
          </p>
          <div className="annual">{annual.map(eventCard)}</div>
        </Modal>
      )}
      {panel === "info" && (() => {
        const doc = docBySlug[docSlug];
        const standaloneUrl = (publicBase ?? "./") + doc.slug + "/";
        return (
          <Modal
            title={t("ஆவணங்கள் & விதிமுறைகள்", "Docs & Legal")}
            close={close}
            closeLabel={closeLabel}
          >
            <div className="doc-tabs" role="group" aria-label="Documentation">
              {docPages.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  aria-pressed={p.slug === docSlug}
                  onClick={() => setDocSlug(p.slug)}
                >
                  {p.navLabel}
                </button>
              ))}
            </div>
            <div className="doc-body" lang="en">
              <h3>{doc.title}</h3>
              <p className="doc-summary">{doc.summary}</p>
              {doc.slug === "methods" && (
                <div className="doc-live">
                  <b>
                    {names[m % 12]} 1 · {first}
                  </b>
                  <p>
                    {months[m][1].slice(0, 10)} · IST
                    <br />
                    Solar crossing {months[m][1].slice(11, 19)}
                    <br />
                    Sunset {months[m][2].slice(11, 19)}
                    {Math.abs(
                      Date.parse(months[m][1]) - Date.parse(months[m][2]),
                    ) < 300000 && (
                      <>
                        <br />
                        Crossing within five minutes of sunset. A different
                        sunset rule could change this date.
                      </>
                    )}
                  </p>
                </div>
              )}
              {doc.sections.map((s) => (
                <div key={s.heading} className="doc-section">
                  <h4>{s.heading}</h4>
                  {s.paragraphs?.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                  {s.list && (
                    <ul>
                      {s.list.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {s.links && (
                    <ul className="doc-links">
                      {s.links.map((link) => (
                        <li key={link.href}>
                          <a
                            href={link.href}
                            target={isNative ? undefined : "_blank"}
                            rel="noreferrer"
                          >
                            {link.label}
                          </a>
                          {link.note && <span> — {link.note}</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
              <p className="doc-meta">
                Updated {doc.updated} ·{" "}
                <a
                  href={standaloneUrl}
                  target={isNative ? undefined : "_blank"}
                  rel="noreferrer"
                >
                  Open standalone page
                </a>
              </p>
            </div>
          </Modal>
        );
      })()}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
