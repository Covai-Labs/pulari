import { useState } from "react";
import { flushSync } from "react-dom";
import { Capacitor, registerPlugin } from "@capacitor/core";
import {
  tamilDay,
  daysIn,
  english,
  indexOfMonth,
  isSupportedDate,
  months,
  shift,
  tamil,
} from "../packages/core/calendar";
import { holidaysOn } from "../packages/core/holidays";
import { Modal } from "./Modal";
import "./print.css";

const printer = registerPlugin<{
  print(options: { title: string }): Promise<void>;
}>("CalendarPrinter");

export function PrintMonth({
  date,
  ta,
  num,
  choosing,
  close,
}: {
  date: string;
  ta: boolean;
  num: (day: number) => number | string;
  choosing: boolean;
  close: () => void;
}) {
  const [greg, setGreg] = useState(false);
  const [failed, setFailed] = useState(false);
  const m = indexOfMonth(date);
  const names = ta ? tamil : english;
  const locale = ta ? "ta-IN" : "en-GB";
  const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
    new Date(iso).toLocaleDateString(locale, { timeZone: "UTC", ...opts });
  const gregStart = date.slice(0, 7) + "-01";
  const gregTitle = fmt(date, { month: "long", year: "numeric" });
  const tamilStart = months[m][0];
  const tamilEnd = shift(tamilStart, daysIn(m) - 1);
  const range = [tamilStart, tamilEnd]
    .map((d) => fmt(d, { day: "numeric", month: "short", year: "numeric" }))
    .join(" – ");
  const first = greg ? gregStart : tamilStart;
  const count = greg
    ? new Date(Date.UTC(+first.slice(0, 4), +first.slice(5, 7), 0)).getUTCDate()
    : daysIn(m);
  const offset = new Date(first).getUTCDay();
  const rows = Math.ceil((offset + count) / 7);
  const title = greg ? gregTitle : names[m % 12];
  const weekdays = ta
    ? "ஞாயிறு திங்கள் செவ்வாய் புதன் வியாழன் வெள்ளி சனி"
    : "Sunday Monday Tuesday Wednesday Thursday Friday Saturday";
  const dates = Array.from({ length: count }, (_, i) => shift(first, i));
  const monthNames = [
    ...new Set(
      dates.filter(isSupportedDate).map((d) => names[indexOfMonth(d) % 12]),
    ),
  ];
  const shortDate = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  async function print(useGregorian: boolean) {
    flushSync(() => {
      setGreg(useGregorian);
      setFailed(false);
      close();
    });
    try {
      await document.fonts.ready;
      if (Capacitor.isNativePlatform())
        await printer.print({
          title:
            "Pulari – " +
            (useGregorian ? gregTitle : names[m % 12] + " " + tamilStart),
        });
      else window.print();
    } catch {
      setFailed(true);
    }
  }
  return (
    <>
      {choosing && (
        <Modal title={ta ? "மாதத்தை அச்சிடு" : "Print month"} close={close}>
          <div className="print-options">
            <p>
              {ta
                ? "ஒரு மாதத்தைத் தேர்ந்தெடுத்து அச்சிடவும் அல்லது PDF ஆகச் சேமிக்கவும்."
                : "Choose a month to print or save as PDF."}
            </p>
            <button onClick={() => print(false)}>
              <b>{names[m % 12]}</b>
              <small>{range}</small>
            </button>
            <button onClick={() => print(true)}>
              <b>{gregTitle}</b>
              <small>{ta ? "ஆங்கில மாதம்" : "Gregorian month"}</small>
            </button>
          </div>
        </Modal>
      )}
      {failed && (
        <p role="alert">
          {ta ? "அச்சிட முடியவில்லை." : "Printing is unavailable."}
        </p>
      )}
      <section className="paper-month">
        <div className="paper-heading">
          <div>
            <strong>{title}</strong>
            <span>{greg ? monthNames.join(" · ") : range}</span>
          </div>
          <div className="paper-logo">
            <img src="./sun.svg" width="38" height="38" alt="" />
            <b>{ta ? "புலரி" : "Pulari"}</b>
          </div>
        </div>
        <div className="paper-week">
          {weekdays.split(" ").map((d) => (
            <b key={d}>{d}</b>
          ))}
        </div>
        <div
          className="paper-grid"
          style={{ gridTemplateRows: "repeat(" + rows + ",1fr)" }}
        >
          {Array.from({ length: 7 * rows }, (_, i) => {
            const iso = dates[i - offset];
            if (!iso) return <div key={i} />;
            const mi = isSupportedDate(iso) ? indexOfMonth(iso) : null;
            const day = mi === null ? null : tamilDay(iso);
            const tamilLabel =
              day !== null && mi !== null
                ? (day === 1 || iso === first ? names[mi % 12] + " " : "") +
                  num(day)
                : "";
            const holiday = holidaysOn(iso)
              .map((h) => h.names[ta ? 0 : 1])
              .join(" · ");
            return (
              <div key={i} data-day={iso}>
                <div className="paper-pair">
                  <b>{greg ? i - offset + 1 : num(i - offset + 1)}</b>
                  <span>
                    {greg ? tamilLabel : shortDate.format(new Date(iso))}
                  </span>
                </div>
                {holiday && <small>{holiday}</small>}
              </div>
            );
          })}
        </div>
        <div className="paper-foot">
          <span>{ta ? "குறிப்புகள்" : "Notes"}</span>
          <i />
          pulari.covai.org
        </div>
      </section>
    </>
  );
}
