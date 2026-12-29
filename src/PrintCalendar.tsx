import { useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { Capacitor, registerPlugin } from "@capacitor/core";
import {
  type City,
  isSupportedDate,
  minDate,
  maxDate,
  shift,
} from "../packages/core/calendar";
import { events } from "../packages/core/sky";
import { Modal } from "./Modal";
import { printPlan, yearOf, type Scope } from "./printPlan";
import { CalendarPaper } from "./CalendarPaper";
import "./print.css";

const printer = registerPlugin<{
  print(options: {
    title: string;
    portrait: boolean;
    a3: boolean;
  }): Promise<void>;
}>("CalendarPrinter");

export function PrintCalendar({
  date,
  ta,
  num,
  city,
  choosing,
  close,
  reopen,
}: {
  date: string;
  ta: boolean;
  num: (n: number) => number | string;
  city: City;
  choosing: boolean;
  close: () => void;
  reopen?: () => void;
}) {
  const t = (a: string, b: string) => (ta ? a : b);
  const [scope, setScope] = useState<Scope>("month");
  const [greg, setGreg] = useState(false);
  const [year, setYear] = useState(yearOf(date, false));
  const [range, setRange] = useState({ first: date, end: date });
  const [language, setLanguage] = useState("auto");
  const [a3, setA3] = useState(false);
  const [style, setStyle] = useState<"classic" | "illustrated" | "minimal">(
    "illustrated",
  );
  const [portrait, setPortrait] = useState(true);
  const [options, setOptions] = useState({
    holidays: true,
    lunar: false,
    mono: false,
    binding: false,
  });
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const periods = useMemo(
    () => printPlan(scope, greg, date, year, range),
    [scope, greg, date, year, range],
  );
  // The browser can print without opening our dialog. Keep one sheet ready
  // without mounting a potentially large custom range while it is edited.
  const submitted = ready && !choosing && periods.length > 0;
  const currentMonth = useMemo(
    () =>
      printPlan("month", false, date, yearOf(date, false), {
        first: date,
        end: date,
      }),
    [date],
  );
  const overview = scope === "overview";
  const annual = overview || scope === "year";
  const pages = overview ? 1 : periods.length;
  const firstYear = greg ? 1901 : 1900;
  const title = t("நாட்காட்டியை அச்சிடு", "Print calendar");
  const lang = language === "auto" ? t("ta", "en") : language;
  const moons = useMemo(() => {
    const map = new Map<string, number>();
    if (submitted && options.lunar) {
      for (const e of events(
        periods[0].first,
        shift(periods.at(-1)!.end, 1),
        city,
      )) {
        const quarter = ["new", "first", "full", "third"].indexOf(e.type);
        if (quarter >= 0) map.set(e.date, quarter * 90);
      }
    }
    return map;
  }, [periods, submitted, options.lunar, city]);
  async function print() {
    flushSync(() => {
      setReady(true);
      setFailed(false);
      close();
    });
    try {
      await Promise.all(
        Array.from(
          document.querySelectorAll<HTMLImageElement>(".paper img"),
          (img) =>
            img.decode().catch(() => {
              img.hidden = true;
            }),
        ),
      );
      await document.fonts.ready;
      if (Capacitor.isNativePlatform())
        await printer.print({
          title: "Pulari – " + periods[0].first + " – " + periods.at(-1)!.end,
          portrait,
          a3,
        });
      else window.print();
    } catch {
      setFailed(true);
      reopen?.();
    }
  }
  const rangeError =
    scope === "range" && !periods.length
      ? !isSupportedDate(range.first) || !isSupportedDate(range.end)
        ? t(
            `ஆதரிக்கப்படும் தேதிகள்: ${minDate} – ${maxDate}`,
            `Supported dates: ${minDate} to ${maxDate}`,
          )
        : range.first > range.end
          ? t(
              "தொடக்கத் தேதி முடிவுத் தேதிக்குப் பின் உள்ளது. தேதிகளை மாற்றவும்.",
              "Start date is after end date. Adjust the date order.",
            )
          : t("தேதிகளைச் சரிபார்க்கவும்", "Check your date range")
      : t("தேதிகளைச் சரிபார்க்கவும்", "Check your date range");
  const toggles = {
    holidays: t("தமிழ்நாடு விடுமுறைகள்", "TN holidays"),
    lunar: t("நிலவின் நிலைகள்", "Moon quarters"),
    mono: t("கருப்பு வெள்ளை", "Black and white"),
    binding: t("மேல் கட்டு இடைவெளி", "Top binding space"),
  };
  return (
    <>
      {choosing && (
        <Modal title={title} close={close} closeLabel={t("மூடு", "Close")}>
          <div className="print-options">
            <label>
              {t("நாட்காட்டி", "Calendar")}
              <select
                value={Number(greg)}
                onChange={(e) => {
                  const useGreg = e.target.value === "1";
                  setGreg(useGreg);
                  setYear(
                    Math.min(
                      2100,
                      Math.max(useGreg ? 1901 : 1900, yearOf(date, useGreg)),
                    ),
                  );
                }}
              >
                <option value="0">{t("தமிழ்", "Tamil")}</option>
                <option value="1">{t("ஆங்கிலம்", "Gregorian")}</option>
              </select>
            </label>
            <label>
              {t("அச்சு வடிவம்", "Print style")}
              <select
                value={style}
                onChange={(e) => {
                  setStyle(e.target.value as typeof style);
                  if (e.target.value === "illustrated") setPortrait(true);
                  if (e.target.value === "classic") setPortrait(false);
                }}
              >
                <option value="classic">{t("வழக்கமான", "Classic")}</option>
                <option value="illustrated">
                  {t("ஓவியங்களுடன்", "Illustrated")}
                </option>
                <option value="minimal">{t("எளிய", "Minimal")}</option>
              </select>
            </label>
            <label>
              {t("காலம்", "Period")}
              <select
                value={scope}
                onChange={(e) => setScope(e.target.value as Scope)}
              >
                <option value="month">
                  {t("தேர்ந்தெடுத்த மாதம்", "Selected month")}
                </option>
                <option value="year">{t("முழு ஆண்டு", "Full year")}</option>
                <option value="overview">
                  {t("ஆண்டு ஒரே பக்கத்தில்", "Year on one page")}
                </option>
                <option value="range">{t("தேதி வரம்பு", "Custom dates")}</option>
              </select>
            </label>
            {annual && (
              <label>
                {t("ஆண்டு", "Year")}
                <select value={year} onChange={(e) => setYear(+e.target.value)}>
                  {Array.from(
                    { length: 2101 - firstYear },
                    (_, i) => firstYear + i,
                  ).map((y) => (
                    <option key={y} value={y}>
                      {greg ? y : y + "–" + (y + 1)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {scope === "range" &&
              (["first", "end"] as const).map((k) => (
                <label key={k}>
                  {k === "first" ? t("முதல்", "From") : t("வரை", "Through")}
                  <input
                    type="date"
                    min={minDate}
                    max={maxDate}
                    value={range[k]}
                    onChange={(e) =>
                      setRange({ ...range, [k]: e.target.value })
                    }
                  />
                </label>
              ))}
            <label>
              {t("மொழி", "Language")}
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="auto">
                  {t("செயலியின் மொழி", "App language")}
                </option>
                <option value="ta">தமிழ்</option>
                <option value="en">English</option>
                <option value="both">தமிழ் + English</option>
              </select>
            </label>
            <div className="print-pair">
              <label>
                {t("தாள்", "Paper")}
                <select
                  value={Number(a3)}
                  onChange={(e) => setA3(e.target.value === "1")}
                >
                  <option value="0">A4</option>
                  <option value="1">A3</option>
                </select>
              </label>
              <select
                aria-label={t("திசை", "Orientation")}
                value={Number(portrait)}
                onChange={(e) => setPortrait(e.target.value === "1")}
              >
                <option value="0">{t("கிடைமட்டம்", "Landscape")}</option>
                <option value="1">{t("செங்குத்து", "Portrait")}</option>
              </select>
            </div>
            {(Object.keys(toggles) as (keyof typeof toggles)[]).map((k) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={options[k]}
                  onChange={() => setOptions({ ...options, [k]: !options[k] })}
                />
                {toggles[k]}
              </label>
            ))}
            {periods.length ? (
              <>
                <small>
                  {periods[0].first} – {periods.at(-1)!.end} · {pages}{" "}
                  {t(
                    pages === 1 ? "பக்கம்" : "பக்கங்கள்",
                    pages === 1 ? "page" : "pages",
                  )}
                </small>
                {options.holidays &&
                  (periods[0].first < "2026" ||
                    periods.at(-1)!.end > "2027-12-31") && (
                    <small>
                      {t(
                        "விடுமுறைகள் 2026, 2027 மட்டும்",
                        "Holiday data covers 2026 and 2027 only",
                      )}
                    </small>
                  )}
              </>
            ) : (
              <small role="alert" className="print-error">
                {rangeError}
              </small>
            )}
            {failed && (
              <small role="alert" className="print-error">
                {t(
                  "அச்சிட முடியவில்லை. அமைப்புகளைச் சரிபார்த்து மீண்டும் முயல்க.",
                  "Printing failed. Review your settings and try again.",
                )}
              </small>
            )}
            <button disabled={!pages} onClick={print}>
              {t("அச்சிடு / PDF", "Print / Save PDF")}
            </button>
          </div>
        </Modal>
      )}
      {failed && !choosing && (
        <p role="alert">{t("அச்சிட முடியவில்லை.", "Printing is unavailable.")}</p>
      )}
      {submitted ? (
        <CalendarPaper
          {...{
            periods,
            overview,
            greg,
            lang,
            num,
            moons,
            portrait,
            a3,
            style,
            ...options,
          }}
        />
      ) : (
        <CalendarPaper
          periods={currentMonth}
          overview={false}
          greg={false}
          lang={t("ta", "en")}
          num={num}
          moons={moons}
          holidays
          mono={false}
          binding={false}
          portrait
          a3={false}
          style="illustrated"
          lazy
        />
      )}
    </>
  );
}
