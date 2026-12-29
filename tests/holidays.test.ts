import assert from "node:assert/strict";
import test from "node:test";
import {
  gazettes,
  holidays,
  holidayYears,
  holidaysOn,
  isSupportedDate,
  nextHolidaysAfter,
} from "../packages/core";

test("annual Gazette lists preserve all entries and their scope", () => {
  for (const year of holidayYears) {
    const rows = holidays.filter((h) => h.year === year);
    assert.match(
      gazettes[year],
      /^https:\/\/www\.stationeryprinting\.tn\.gov\.in\/.+\.pdf$/,
    );
    assert.equal(rows.length, 24);
    assert.equal(new Set(rows.map((h) => h.id)).size, 24);
    assert.deepEqual(
      rows.filter((h) => h.banksOnly).map((h) => h.date),
      [year + "-04-01"],
    );
    for (const h of rows) {
      assert.ok(isSupportedDate(h.date));
      assert.match(h.names[0], /\p{Script=Tamil}/u);
      assert.match(h.names[1], /[a-z]/);
    }
  }
});
test("coincident holidays and official dates independent of astronomy", () => {
  assert.deepEqual(
    holidaysOn("2027-08-15").map((h) => h.id),
    ["independence", "milad"],
  );
  assert.equal(holidaysOn("2026-01-15")[0].id, "pongal");
  assert.equal(holidaysOn("2027-10-28")[0].id, "deepavali");
  assert.deepEqual(holidaysOn("1899-01-01"), []);
});
test("nextHolidaysAfter respects supported years and keeps coincident entries", () => {
  assert.deepEqual(nextHolidaysAfter("2025-01-15"), []);
  assert.deepEqual(nextHolidaysAfter("2028-01-15"), []);
  assert.deepEqual(
    nextHolidaysAfter("2026-12-29").map((h) => h.date),
    ["2027-01-01"],
  );
  assert.deepEqual(
    nextHolidaysAfter("2027-08-14").map((h) => h.id),
    ["independence", "milad"],
  );
  assert.deepEqual(nextHolidaysAfter("2027-12-25"), []);
});
