import test from "node:test";
import assert from "node:assert/strict";
import { maxDate, minDate, shift } from "../packages/core/calendar";
import { printPlan } from "../src/printPlan";

const date = "2027-05-15";
const range = { first: "2027-04-13", end: "2027-04-15" };
test("Tamil year pages cover Chithirai through Panguni without gaps", () => {
  const pages = printPlan("year", false, date, 2027, range);
  assert.equal(pages.length, 12);
  assert.equal(pages[0].first, "2027-04-14");
  assert.equal(pages[11].end, "2028-04-13");
  pages
    .slice(1)
    .forEach((p, i) => assert.equal(p.first, shift(pages[i].end, 1)));
  assert.deepEqual(printPlan("overview", false, date, 2027, range), pages);
});
test("custom dates split only at boundaries of the chosen calendar", () => {
  assert.deepEqual(printPlan("range", false, date, 2027, range), [
    { first: range.first, end: range.first },
    { first: "2027-04-14", end: range.end },
  ]);
  assert.deepEqual(printPlan("range", true, date, 2027, range), [range]);
  assert.deepEqual(
    printPlan("range", false, date, 2027, {
      first: range.end,
      end: range.first,
    }),
    [],
  );
});
test("Gregorian leap years and partial months stay within the date tables", () => {
  assert.equal(printPlan("year", true, date, 2028, range)[1].end, "2028-02-29");
  assert.equal(
    printPlan("month", true, minDate, 1900, range)[0].first,
    minDate,
  );
  assert.equal(printPlan("month", true, maxDate, 2101, range)[0].end, maxDate);
});
