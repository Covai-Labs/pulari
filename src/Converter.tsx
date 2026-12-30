import { useState } from "react";
import { ArrowUpDown } from "lucide-react";
import {
  english,
  tamil,
  getTamilMonth,
  isSupportedDate,
  minDate,
  maxDate,
  toGregorianDate,
  toTamilDate,
  type TamilDate,
} from "../packages/core/calendar";

export function Converter({
  initial,
  ta,
  show,
}: {
  initial: string;
  ta: boolean;
  show: (iso: string) => void;
}) {
  const t = (a: string, b: string) => (ta ? a : b);
  const [iso, setIso] = useState(initial);
  const [value, setValue] = useState(() => toTamilDate(initial));
  const { yearStart, month, day } = value;
  const names = ta ? tamil : english;
  const valid = isSupportedDate(iso);
  const length = getTamilMonth(yearStart, month).days;
  function change(next: TamilDate) {
    const { days } = getTamilMonth(next.yearStart, next.month);
    const clamped: TamilDate = { ...next, day: Math.min(next.day, days) };
    setValue(clamped);
    setIso(toGregorianDate(clamped));
  }
  return (
    <div className="converter">
      <div className="converter-group">
        <span className="converter-heading">
          {t("ஆங்கில தேதி", "Gregorian date")}
        </span>
        <input
          type="date"
          aria-label={t("ஆங்கில தேதி", "Gregorian date")}
          min={minDate}
          max={maxDate}
          value={iso}
          onChange={(e) => {
            const d = e.target.value;
            setIso(d);
            if (isSupportedDate(d)) setValue(toTamilDate(d));
          }}
        />
      </div>
      <div className="converter-swap" aria-hidden="true">
        <ArrowUpDown size={15} />
        <span>{t("இருவழி மாற்றம்", "Edit either side")}</span>
      </div>
      <div className="converter-group">
        <span className="converter-heading">
          {t("தமிழ் தேதி", "Tamil date")}
        </span>
        <div className="converter-tamil-grid">
          <label>
            {t("மாதம்", "Month")}
            <select
              value={month}
              onChange={(e) => change({ ...value, month: e.target.value })}
            >
              {english.map((id, i) => (
                <option key={id} value={id}>
                  {names[i]}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("நாள்", "Day")}
            <select
              value={day}
              onChange={(e) => change({ ...value, day: +e.target.value })}
            >
              {Array.from({ length }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("ஆண்டு", "Year")}
            <select
              value={yearStart}
              title={t(
                "சித்திரை தொடங்கும் ஆண்டு",
                "Year starting in Chithirai",
              )}
              onChange={(e) => change({ ...value, yearStart: +e.target.value })}
            >
              {Array.from({ length: 201 }, (_, i) => (
                <option key={i} value={1900 + i}>
                  {1900 + i}–{String(1901 + i).slice(-2)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <output className="converter-result">
        {valid ? (
          <>
            <b>
              {names[english.indexOf(month)]} {day}
            </b>
            <span>
              {new Date(iso).toLocaleDateString(ta ? "ta-IN" : "en-GB", {
                dateStyle: "long",
                timeZone: "UTC",
              })}
            </span>
          </>
        ) : (
          t("சரியான தேதியைத் தேர்ந்தெடுக்கவும்", "Choose a valid date") +
          " (" +
          minDate +
          " – " +
          maxDate +
          ")"
        )}
      </output>
      <button className="primary" disabled={!valid} onClick={() => show(iso)}>
        {t("நாட்காட்டியில் காண்க", "Show in calendar")}
      </button>
    </div>
  );
}
