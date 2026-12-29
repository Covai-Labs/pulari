// Run with tsx and two saved USNO annual tables, 2026 then 2027.
import { readFileSync } from "node:fs";
import { sky } from "../packages/core/sky";
import { chennai, shift, clock } from "../packages/core/calendar";
const years = process.argv
  .slice(2)
  .map((path) => readFileSync(path, "utf8").split("\n"));
let matches = 0,
  total = 0;
for (let d = "2026-04-14"; d < "2027-04-14"; d = shift(d, 1)) {
  const [year, month, day] = d.split("-").map(Number);
  const row = years[year - 2026].find((r) =>
    r.startsWith(String(day).padStart(2, "0") + "  "),
  )!;
  const i = 4 + (month - 1) * 11;
  const s = sky(d, chennai)!;
  for (const [j, t] of [s.rise, s.set].entries()) {
    const minutes = (x: string) =>
      Number(x.slice(0, 2)) * 60 + Number(x.slice(2));
    const expected = row.slice(i + 5 * j, i + 5 * j + 4);
    const diff = Math.abs(
      minutes(expected) - minutes(clock(t, chennai[4]).replace(":", "")),
    );
    if (!/^\d{4}$/.test(expected) || !(diff <= 1))
      throw Error(d + " " + expected);
    total++;
    if (!diff) matches++;
  }
}
console.log({ total, matches });
