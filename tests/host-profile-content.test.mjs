import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = process.cwd();

test("DJ's host page publishes the supplied biography instead of placeholder copy", async () => {
  const page = await readFile(path.join(root, "src/pages/hosts/dj.astro"), "utf8");

  assert.doesNotMatch(page, /Profile placeholder|Biography, portrait and profile links have not yet been supplied/);
  assert.match(page, /About DJ/);
  assert.match(page, /Memories of the future/);
  assert.match(page, /Dreams, aliens and energy/);
  assert.match(page, /In DJ[’']s experience/);
  assert.match(page, /President of the Intergalactic Consortium of Laughing at Oneself/);
});

test("DJ's short host bio includes the newly supplied interests", async () => {
  const hosts = JSON.parse(await readFile(path.join(root, "src/data/hosts.json"), "utf8"));
  const dj = hosts.find(({ id }) => id === "dj");

  assert.match(dj.shortBio, /aliens/);
  assert.match(dj.shortBio, /mysticism/);
});

test("Warren's host page publishes the supplied biography instead of placeholder copy", async () => {
  const page = await readFile(path.join(root, "src/pages/hosts/warren.astro"), "utf8");

  assert.doesNotMatch(page, /Profile placeholder|Biography, portrait and profile links have not yet been supplied/);
  assert.match(page, /About Warren/);
  assert.match(page, /The wake-up call/);
  assert.match(page, /Anything that is NOT normal/);
  assert.match(page, /Dropping the weights/);
  assert.match(page, /Connection, Care and Creativity/);
  assert.match(page, /A Pleiadian!/);
  assert.match(page, /reincarnated Labrador/);
  assert.match(page, /SLAY!/);
  assert.match(page, /The mothership is calling me/);
  assert.match(page, /Plan to improvise/);
  assert.match(page, /Elephants and birds!/);
});

test("Warren's short host bio includes the newly supplied interests", async () => {
  const hosts = JSON.parse(await readFile(path.join(root, "src/data/hosts.json"), "utf8"));
  const warren = hosts.find(({ id }) => id === "warren");

  assert.match(warren.shortBio, /spirit guides/);
  assert.match(warren.shortBio, /galactic families/);
});
