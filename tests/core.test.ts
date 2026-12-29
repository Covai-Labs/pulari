import test from "node:test";
import assert from "node:assert/strict";
import {
  getDayDetails,
  getNextOccurrence,
  getTamilMonth,
  getTamilYear,
  minDate,
  maxDate,
  shift,
  toTamilDate,
  toGregorianDate,
} from "../packages/core";

test("round trip every supported civil date", () => {
  for (let d = minDate; d <= maxDate; d = shift(d, 1))
    assert.equal(toGregorianDate(toTamilDate(d)), d);
});
test("Chithirai year and Thai rollover", () => {
  assert.deepEqual(getDayDetails("2027-01-15").tamilDate, {
    yearStart: 2026,
    month: "Thai",
    day: 1,
  });
  assert.equal(getTamilYear(2026).length, 12);
  assert.equal(getNextOccurrence("Thai", 1, "2026-01-14"), "2026-01-14");
  assert.equal(getNextOccurrence("Thai", 1, "2026-01-15"), "2027-01-15");
  assert.equal(getNextOccurrence("Thai", 1, maxDate), null);
});
test("invalid dates never roll into the next month", () => {
  for (const d of [
    "2025-02-29",
    "2026-13-01",
    "2026-1-1",
    shift(minDate, -1),
    shift(maxDate, 1),
  ])
    assert.throws(() => toTamilDate(d), RangeError);
  assert.throws(() => getTamilMonth(2026, "Unknown"), RangeError);
  const m = getTamilMonth(2026, "Thai");
  for (const day of [0, 1.5, m.days + 1])
    assert.throws(() => toGregorianDate({ ...m, day }), RangeError);
});
