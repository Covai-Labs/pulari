import test from "node:test";
import assert from "node:assert/strict";
import {
  months,
  daysIn,
  last,
  indexOfMonth,
  shift,
  tamilDay,
  tamilNumber,
  clock,
  chennai,
  midnight,
} from "../packages/core/calendar";
import { sky, events } from "../packages/core/sky";

test("all Tamil months are continuous including both endpoints", () => {
  assert.equal(last + 1, 201 * 12);
  for (let i = 0; i <= last; i++) {
    const [date, ingress, set] = months[i];
    assert.ok(daysIn(i) >= 29 && daysIn(i) <= 32);
    assert.equal(
      date,
      shift(
        ingress.slice(0, 10),
        Date.parse(ingress) >= Date.parse(set) ? 1 : 0,
      ),
    );
    assert.equal(indexOfMonth(date), i);
    assert.equal(tamilDay(date), 1);
    assert.equal(tamilDay(shift(months[i + 1][0], -1)), daysIn(i));
  }
});
// IMD English editions, Regional Calendar, Tamil Nadu (Solar) column.
const starts = [
  [
    2022,
    "04-14 05-15 06-15 07-17 08-17 09-17 10-18 11-17 12-16 01-15 02-13 03-15",
  ],
  [
    2023,
    "04-14 05-15 06-15 07-17 08-17 09-17 10-18 11-17 12-16 01-15 02-13 03-14",
  ],
  [
    2024,
    "04-14 05-14 06-15 07-16 08-17 09-17 10-17 11-16 12-16 01-14 02-13 03-15",
  ],
  [
    2025,
    "04-14 05-15 06-15 07-16 08-17 09-17 10-17 11-16 12-16 01-14 02-13 03-15",
  ],
  [
    2026,
    "04-14 05-15 06-15 07-17 08-17 09-17 10-18 11-17 12-16 01-15 02-13 03-15",
  ],
] as const;
for (const [year, dates] of starts) {
  test(`IMD Tamil month starts for Chithirai ${year} through Panguni`, () => {
    const start = (year - 1900) * 12;
    assert.deepEqual(
      months.slice(start, start + 12).map(([date]) => date),
      dates.split(" ").map((date, i) => `${year + Number(i >= 9)}-${date}`),
    );
  });
}
test("Tamil Nadu Gazette sample and documented Aavani discrepancy", () => {
  assert.equal(tamilDay("2009-04-28"), 15);
  assert.equal(tamilDay("2026-08-19"), 3); // Gazette prints 2. IMD implies 3.
});
test("USNO Chennai (UTC+05:30) within one minute", () => {
  for (const [date, rise, set] of [
    ["2026-08-17", "05:57", "18:29"],
    ["2026-10-17", "06:00", "17:49"],
    ["2027-01-01", "06:31", "17:54"],
  ]) {
    const s = sky(date, chennai)!;
    const min = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
    assert.ok(Math.abs(min(clock(s.rise, chennai[4])) - min(rise)) <= 1);
    assert.ok(Math.abs(min(clock(s.set, chennai[4])) - min(set)) <= 1);
  }
});
test("civil days use IANA rules including skipped dates", () => {
  const t = (d: string) => +midnight(d, "America/New_York");
  assert.equal(t("2026-03-09") - t("2026-03-08"), 23 * 3600000);
  assert.equal(t("2026-11-02") - t("2026-11-01"), 25 * 3600000);
  assert.equal(
    sky("2011-12-30", ["Apia", "WS", -13.8, -171.8, "Pacific/Apia"]),
    null,
  );
});
test("midnight sun and polar night", () => {
  for (const [d, expected] of [
    ["2026-06-21", 1440],
    ["2026-12-21", 0],
  ] as const) {
    const s = sky(d, ["Tromso", "NO", 69.65, 18.96, "Europe/Oslo"])!;
    assert.equal(s.rise, null);
    assert.equal(s.set, null);
    assert.equal(s.minutes, expected);
  }
});
test("eclipses, moon quarters, and seasons", () => {
  const april = events("2024-04-01", "2024-05-01", [
    "Dallas",
    "US",
    32.77,
    -96.8,
    "America/Chicago",
  ]);
  assert.ok(
    april.some((e) => e.type === "solar" && e.date === "2024-04-08" && e.local),
  );
  assert.ok(april.some((e) => e.type === "new" && e.date === "2024-04-08"));
  const march = events("2026-03-01", "2026-04-01", chennai);
  assert.ok(march.some((e) => e.type === "lunar" && e.date === "2026-03-03"));
  assert.ok(march.some((e) => e.type === "equinox" && e.date === "2026-03-20"));
});

test("tamilNumber formats positional and traditional place-value numerals", () => {
  assert.equal(tamilNumber(0, "positional"), "௦");
  assert.equal(tamilNumber(1, "positional"), "௧");
  assert.equal(tamilNumber(10, "positional"), "௧௦");
  assert.equal(tamilNumber(14, "positional"), "௧௪");
  assert.equal(tamilNumber(20, "positional"), "௨௦");
  assert.equal(tamilNumber(32, "positional"), "௩௨");
  assert.equal(tamilNumber(2026, "positional"), "௨௦௨௬");

  assert.equal(tamilNumber(0, "traditional"), "௦");
  assert.equal(tamilNumber(1, "traditional"), "௧");
  assert.equal(tamilNumber(10, "traditional"), "௰");
  assert.equal(tamilNumber(14, "traditional"), "௰௪");
  assert.equal(tamilNumber(20, "traditional"), "௨௰");
  assert.equal(tamilNumber(30, "traditional"), "௩௰");
  assert.equal(tamilNumber(32, "traditional"), "௩௰௨");
  assert.equal(tamilNumber(100, "traditional"), "௱");
  assert.equal(tamilNumber(2026, "traditional"), "௨௲௨௰௬");
});
