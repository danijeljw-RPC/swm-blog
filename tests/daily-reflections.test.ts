import assert from "node:assert/strict";
import test from "node:test";

import { getCurrentZodiacSign } from "../src/config/zodiac.ts";
import colourCollection from "../src/data/colours/colour-collection.json" with { type: "json" };
import {
  getColourIndex,
  getColourOfTheDay,
  getDateInTimeZone,
  getNumberOfTheDay,
} from "../src/utils/daily-reflections.ts";

test("current zodiac sign observes tropical date boundaries", () => {
  assert.equal(getCurrentZodiacSign("2026-08-22")?.slug, "leo");
  assert.equal(getCurrentZodiacSign("2026-08-23")?.slug, "virgo");
  assert.equal(getCurrentZodiacSign("2026-09-22")?.slug, "virgo");
  assert.equal(getCurrentZodiacSign("2026-09-23")?.slug, "libra");
  assert.equal(getCurrentZodiacSign("2026-12-22")?.slug, "capricorn");
  assert.equal(getCurrentZodiacSign("2027-01-19")?.slug, "capricorn");
  assert.equal(getCurrentZodiacSign("2027-01-20")?.slug, "aquarius");
});

test("date derivation uses the configured timezone calendar day", () => {
  const instant = new Date("2026-09-10T14:45:00.000Z");

  assert.equal(getDateInTimeZone(instant, "Australia/Adelaide"), "2026-09-11");
  assert.equal(getDateInTimeZone(instant, "America/Los_Angeles"), "2026-09-10");
});

test("number of the day is the specified SHA-256 result for a known date", async () => {
  assert.equal(await getNumberOfTheDay(new Date("2026-09-11T12:00:00.000Z"), "Australia/Adelaide"), 78);
});

test("number of the day is repeatable, bounded, and changes independently across dates", async () => {
  const first = await getNumberOfTheDay(new Date("2026-09-11T12:00:00.000Z"));
  const second = await getNumberOfTheDay(new Date("2026-09-11T13:00:00.000Z"));
  const nextDay = await getNumberOfTheDay(new Date("2026-09-12T12:00:00.000Z"));

  assert.equal(first, second);
  assert.equal(first, 78);
  assert.equal(nextDay, 100);
  assert.ok(first >= 1 && first <= 100);
  assert.ok(nextDay >= 1 && nextDay <= 100);
});

test("colour of the day comes from the colour collection and is stable all day in Adelaide", () => {
  const morning = getColourOfTheDay(new Date("2026-09-10T15:00:00.000Z"), "Australia/Adelaide");
  const evening = getColourOfTheDay(new Date("2026-09-11T13:00:00.000Z"), "Australia/Adelaide");
  const nextDay = getColourOfTheDay(new Date("2026-09-11T15:00:00.000Z"), "Australia/Adelaide");

  assert.equal(morning.date, "2026-09-11");
  assert.deepEqual(morning, evening);
  assert.notEqual(nextDay.hex, morning.hex);
  assert.ok(colourCollection.some((colour) => colour.name === morning.name && colour.hex.toUpperCase() === morning.hex));
  assert.match(morning.hex, /^#[0-9A-F]{6}$/);
  assert.ok(morning.family.length > 0);
});

test("no colour repeats until every colour in the collection has been shown", () => {
  const count = colourCollection.length;
  const seen = new Set<number>();
  const start = Date.UTC(2026, 11, 21);
  for (let day = 0; day < count; day += 1) {
    const date = new Date(start + day * 86_400_000).toISOString().slice(0, 10);
    seen.add(getColourIndex(date, count));
  }
  assert.equal(seen.size, count);
});

test("the colour picker works for any collection size", () => {
  for (const count of [1, 2, 7, 10, 4999]) {
    const seen = new Set<number>();
    for (let day = 0; day < count; day += 1) seen.add(getColourIndex(new Date(Date.UTC(2027, 0, 1) + day * 86_400_000).toISOString().slice(0, 10), count));
    assert.equal(seen.size, count, `count=${count}`);
  }
});

test("the colour collection file is valid", async () => {
  const { validateColourCollection } = await import("../scripts/lib/content-validation.mjs");
  assert.deepEqual(validateColourCollection("colour-collection.json", colourCollection), []);
  assert.equal(colourCollection.length, 5000);
  assert.deepEqual(
    validateColourCollection("x.json", [{ name: "A", hex: "#ABCDEF", family: "Blue" }, { name: "a", hex: "#abcdef", family: "" }, { name: "", hex: "red", family: "Red" }]),
    [
      "x.json[1]: family is required",
      'x.json[1]: duplicate name "a"',
      "x.json[1]: duplicate hex #ABCDEF",
      "x.json[2]: name is required",
      "x.json[2]: hex must look like #RRGGBB",
    ],
  );
});
