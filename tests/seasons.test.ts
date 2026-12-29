import test from "node:test";
import assert from "node:assert/strict";
import {
  months,
  last,
  shift,
  seasonForMonth,
  seasonOn,
} from "../packages/core";

const expected =
  "இளவேனில் இளவேனில் முதுவேனில் முதுவேனில் கார் கார் கூதிர் கூதிர் முன்பனி முன்பனி பின்பனி பின்பனி".split(
    " ",
  );
test("season at both ends of every Tamil month, including year boundaries", () => {
  for (let i = 0; i <= last; i++) {
    const season = seasonForMonth(i);
    assert.equal(season.ta, expected[i % 12]);
    assert.equal(seasonOn(months[i][0]), season);
    assert.equal(seasonOn(shift(months[i + 1][0], -1)), season);
  }
});
test("reject dates and month indices outside the calendar", () => {
  for (const i of [-1, 1.5, last + 1])
    assert.throws(() => seasonForMonth(i), RangeError);
  for (const iso of [
    shift(months[0][0], -1),
    months[last + 1][0],
    "2027-02-29",
  ])
    assert.throws(() => seasonOn(iso), RangeError);
});
