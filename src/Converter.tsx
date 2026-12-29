import { useState } from "react";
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
    setValue(next);
    setIso(next.day > days ? "" : toGregorianDate(next));
  }
  return (
    <div className="converter">
      <label>
        {t("ஆங்கில தேதி", "Gregorian date")}
        <input
          type="date"
          min={minDate}
          max={maxDate}
          value={iso}
          onChange={(e) => {
            const d = e.target.value;
            setIso(d);
            if (isSupportedDate(d)) setValue(toTamilDate(d));
          }}
        />
      </label>
      <label>
        {t("சித்திரை தொடங்கும் ஆண்டு", "Year starting in Chithirai")}
        <select
          value={yearStart}
          onChange={(e) => change({ ...value, yearStart: +e.target.value })}
        >
          {Array.from({ length: 201 }, (_, i) => (
            <option key={i} value={1900 + i}>
              {1900 + i}–{1901 + i}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("தமிழ் மாதம்", "Tamil month")}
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
        {t("தமிழ் நாள்", "Tamil day")}
        <select
          value={day}
          onChange={(e) => change({ ...value, day: +e.target.value })}
        >
          {Array.from({ length: Math.max(day, length) }, (_, i) => (
            <option key={i} disabled={i >= length}>
              {i + 1}
            </option>
          ))}
        </select>
      </label>
      <output>
        {valid
          ? names[english.indexOf(month)] +
            " " +
            day +
            " · " +
            new Date(iso).toLocaleDateString(ta ? "ta-IN" : "en-GB", {
              dateStyle: "long",
              timeZone: "UTC",
            })
          : t("சரியான தேதியைத் தேர்ந்தெடுக்கவும்", "Choose a valid date") +
            " (" +
            minDate +
            " – " +
            maxDate +
            ")"}
      </output>
      <button className="primary" disabled={!valid} onClick={() => show(iso)}>
        {t("நாட்காட்டியில் காண்க", "Show in calendar")}
      </button>
    </div>
  );
}
