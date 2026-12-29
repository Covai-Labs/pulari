import {
  english,
  tamil,
  indexOfMonth,
  tamilDay,
  shift,
  dayMs,
} from "../packages/core/calendar";
import { holidaysOn } from "../packages/core/holidays";
import { Moon } from "./Moon";
import type { Period } from "./printPlan";

type Props = {
  periods: Period[];
  overview: boolean;
  greg: boolean;
  lang: string;
  num: (n: number) => number | string;
  moons: Map<string, number>;
  holidays: boolean;
  mono: boolean;
  binding: boolean;
  portrait: boolean;
  a3: boolean;
};

function Dawn() {
  return (
    <svg className="dawn" viewBox="0 0 600 100" aria-hidden="true">
      <circle cx="400" cy="57" r="43" fill="#ffedc3" />
      <circle cx="400" cy="57" r="32" fill="#f7b553" />
      <path
        fill="#e4ae7e"
        d="M100 96L210 61 250 69 300 47 348 57 407 77 486 38 514 46 600 19V100H100Z"
      />
      <path
        fill="#699897"
        d="M0 100Q120 92 190 74T321 77L392 92 470 66 509 71 600 35V100Z"
      />
      <path
        fill="#266166"
        d="M59 100L205 85 254 79 320 86 389 99 477 79 528 75 600 55V100Z"
      />
      <path fill="#133942" d="M300 100Q507 93 600 71V100Z" />
      <path
        fill="none"
        stroke="#193e45"
        strokeWidth="2"
        strokeLinecap="round"
        d="M261 26q10 0 14 6 3-8 13-10m11 15q6 0 10 4 2-6 9-7m-10-20q7 0 10 4 2-6 10-7"
      />
    </svg>
  );
}

export function CalendarPaper({
  periods,
  overview,
  greg,
  lang,
  num,
  moons,
  holidays,
  mono,
  binding,
  portrait,
  a3,
}: Props) {
  const locale = lang === "en" ? "en-GB" : "ta-IN";
  const label = (ta: string, en: string) =>
    lang === "en" ? en : lang === "ta" ? ta : ta + " · " + en;
  const month = (d: string) => {
    const i = indexOfMonth(d) % 12;
    return label(tamil[i], english[i]);
  };
  const fmt = new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const short = new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  });
  const weekdays = "ஞாயிறு திங்கள் செவ்வாய் புதன் வியாழன் வெள்ளி சனி".split(" ");
  const enDays =
    "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ");
  const top = binding ? 20 : 10;
  const [w, h] = a3 ? [297, 420] : [210, 297];
  function grid({ first, end }: Period) {
    const offset = new Date(first).getUTCDay();
    const count = 1 + (Date.parse(end) - Date.parse(first)) / dayMs;
    const rows = Math.ceil((offset + count) / 7);
    const title =
      month(first) +
      (greg && indexOfMonth(first) !== indexOfMonth(end)
        ? " – " + month(end)
        : "");
    return (
      <section className="paper-month" key={first}>
        <div className="paper-heading">
          <div>
            <strong>{title}</strong>
            <span>{fmt.formatRange(new Date(first), new Date(end))}</span>
          </div>
          {!overview && <Dawn />}
        </div>
        <div className="paper-week">
          {weekdays.map((d, i) => (
            <b key={d}>
              {overview
                ? lang === "en"
                  ? enDays[i].slice(0, 2)
                  : ["ஞா", "தி", "செ", "பு", "வி", "வெ", "ச"][i]
                : label(d, enDays[i])}
            </b>
          ))}
        </div>
        <div
          className="paper-grid"
          style={{ gridTemplateRows: "repeat(" + rows + ",1fr)" }}
        >
          {Array.from({ length: rows * 7 }, (_, i) => {
            if (i < offset || i >= offset + count) return <div key={i} />;
            const iso = shift(first, i - offset);
            const day = tamilDay(iso);
            const numeral = num(day);
            const holiday = holidays
              ? holidaysOn(iso)
                  .map((h) => label(h.names[0], h.names[1]))
                  .join(" · ")
              : "";
            const angle = moons.get(iso);
            return (
              <div
                key={i}
                data-day={iso}
                className={holiday ? "holiday" : undefined}
              >
                <b
                  className={
                    typeof numeral === "string" ? "tamil-number" : undefined
                  }
                >
                  {numeral}
                </b>
                <span>
                  {greg || overview
                    ? Number(iso.slice(-2))
                    : short.format(new Date(iso))}
                </span>
                {angle !== undefined && <Moon angle={angle} />}
                {!overview && greg && day === 1 && (
                  <em>
                    {lang === "en"
                      ? english[indexOfMonth(iso) % 12]
                      : tamil[indexOfMonth(iso) % 12]}
                  </em>
                )}
                {!overview && holiday && <small>{holiday}</small>}
              </div>
            );
          })}
        </div>
      </section>
    );
  }
  return (
    <div
      className={
        "paper " +
        (mono ? "mono " : "") +
        (portrait ? "portrait " : "") +
        (overview ? "overview " : "") +
        (greg ? "greg " : "") +
        lang
      }
    >
      <style>
        {"@page {size: " +
          (a3 ? "A3" : "A4") +
          " " +
          (portrait ? "portrait" : "landscape") +
          "; margin: " +
          top +
          "mm 10mm 10mm;}"}
      </style>
      {(overview ? [periods] : periods.map((p) => [p])).map((group) => (
        <div
          className="sheet"
          key={group[0].first}
          style={{
            width: (portrait ? w : h) - 20 + "mm",
            height: (portrait ? h : w) - top - 11 + "mm",
          }}
        >
          {overview && (
            <div className="paper-heading">
              <div>
                <strong>
                  {greg
                    ? group[0].first.slice(0, 4)
                    : label("சித்திரை – பங்குனி", "Chithirai – Panguni")}
                </strong>
                <span>
                  {fmt.formatRange(
                    new Date(group[0].first),
                    new Date(group.at(-1)!.end),
                  )}
                </span>
              </div>
              <Dawn />
            </div>
          )}
          <div className="paper-body">{group.map(grid)}</div>
          <div className="paper-foot">
            <span>
              {overview
                ? label("தமிழ் நாள்", "Tamil day") +
                  " · " +
                  label("ஆங்கிலத் தேதி", "Gregorian date")
                : label("குறிப்புகள்", "Notes")}
            </span>
            <i /> {label("புலரி", "Pulari")} · pulari.covai.org
          </div>
        </div>
      ))}
    </div>
  );
}
