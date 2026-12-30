import assert from "node:assert/strict";
import test from "node:test";
import { generateFeeds } from "../packages/ical";

test("subscriptions cover five civil years with unique IDs and folded Tamil text", () => {
  const data = generateFeeds(new Date("2026-12-29T00:00:00Z"));
  const ids = new Set<string>();
  assert.equal(data.size, 7);
  const counts = new Map<string, number>();
  for (const [name, ics] of data) {
    assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
    for (const line of ics.split("\r\n"))
      assert.ok(Buffer.byteLength(line) <= 75);
    const keys = ics.match(/^UID:.+$/gm) ?? [];
    for (const key of keys) {
      assert.ok(!ids.has(key));
      ids.add(key);
    }
    assert.ok(keys.length > 0);
    counts.set(name, keys.length);
    if (name === "holidays") {
      assert.equal(keys.length, 46);
      assert.equal(ics.match(/DTSTART;VALUE=DATE:20270815/g)?.length, 2);
      assert.doesNotMatch(ics, /DTSTART;VALUE=DATE:202[67]0401/);
    } else if (name === "dates" || name === "months") {
      assert.equal(keys.length, name === "dates" ? 1826 : 60);
      assert.ok(
        ics.includes(
          "DTSTART;VALUE=DATE:20270115\r\nDTEND;VALUE=DATE:20270116\r\nSUMMARY:தை 1 · Thai 1",
        ),
      );
    } else if (name === "all") {
      // Month starts are already included via daily dates (no duplicate Thai 1).
      assert.equal(
        ics.match(/DTSTART;VALUE=DATE:20270115\r\nDTEND;VALUE=DATE:20270116\r\nSUMMARY:தை 1 · Thai 1/g)
          ?.length,
        1,
      );
      assert.match(ics, /^DTSTART:\d{8}T\d{6}Z$/m);
      assert.doesNotMatch(ics, /Annual Closing of Accounts/);
    } else {
      assert.equal(ics.match(/^DTSTART:\d{8}T\d{6}Z$/gm)?.length, keys.length);
    }
  }
  assert.equal(
    counts.get("all"),
    counts.get("dates")! +
      counts.get("holidays")! +
      counts.get("moon")! +
      counts.get("eclipses")! +
      counts.get("seasons")!,
  );
  assert.match(
    data.get("eclipses")!.replaceAll("\r\n ", ""),
    /Solar eclipse \(global peak\)/,
  );
});
