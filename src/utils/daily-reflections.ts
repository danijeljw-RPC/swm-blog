import colourCollection from "../data/colours/colour-collection.json";

export interface Colour {
  name: string;
  hex: string;
  family: string;
}

export interface ColourOfTheDay extends Colour {
  date: string;
}

const COLOUR_OFFSET = 1_234;
const MS_PER_DAY = 86_400_000;

const DEFAULT_TIME_ZONE = "Australia/Adelaide";

export function getDateInTimeZone(date = new Date(), timeZone = DEFAULT_TIME_ZONE): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const valueFor = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
  const year = valueFor("year");
  const month = valueFor("month");
  const day = valueFor("day");

  if (!year || !month || !day) throw new Error("Unable to derive a calendar date for the configured timezone.");
  return `${year}-${month}-${day}`;
}

export async function getNumberOfTheDay(date = new Date(), timeZone = DEFAULT_TIME_ZONE): Promise<number> {
  const dateString = getDateInTimeZone(date, timeZone);
  const digest = await sha256(`sisters-with-mirrors:number-of-the-day:${dateString}`);
  const value = digest.slice(0, 8).reduce((total, byte) => (total << 8n) | BigInt(byte), 0n);

  return Number(value % 100n) + 1;
}

/**
 * Picks one colour per calendar day (in the site's timezone) from the colour collection.
 * Days step through the list by a stride that shares no factor with its length, so no
 * colour repeats until every colour has been shown (5,000 days for the current file).
 */
export function getColourOfTheDay(
  date = new Date(),
  timeZone = DEFAULT_TIME_ZONE,
  colours: readonly Colour[] = colourCollection,
): ColourOfTheDay {
  if (colours.length === 0) throw new Error("The colour collection is empty.");
  const dateString = getDateInTimeZone(date, timeZone);
  const colour = colours[getColourIndex(dateString, colours.length)];
  return { date: dateString, name: colour.name, hex: colour.hex.toUpperCase(), family: colour.family };
}

export function getColourIndex(dateString: string, count: number): number {
  const [year, month, day] = dateString.split("-").map(Number);
  const dayNumber = Math.floor(Date.UTC(year, month - 1, day) / MS_PER_DAY);
  const stride = coprimeStride(count);
  return (((dayNumber * stride + COLOUR_OFFSET) % count) + count) % count;
}

function coprimeStride(count: number): number {
  let stride = Math.max(1, Math.floor(count * 0.618));
  while (gcd(stride, count) !== 1) stride += 1;
  return stride;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

async function sha256(value: string): Promise<Uint8Array> {
  const data = new TextEncoder().encode(value);
  return new Uint8Array(await crypto.subtle.digest("SHA-256", data));
}
