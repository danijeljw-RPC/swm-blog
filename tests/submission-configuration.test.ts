import assert from "node:assert/strict";
import test from "node:test";

import cloudflareConfig from "../cloudflare.config.ts";

type Binding = { type: string; [key: string]: unknown };
const workerFor = (mode: string | undefined) =>
  (cloudflareConfig as unknown as (ctx: { mode?: string }) => { worker: Record<string, any> })({ mode }).worker;
const text = (env: Record<string, Binding>, key: string) => (env[key] as { value?: string } | undefined)?.value;

test("deployed environments isolate D1, sessions, routes, and hostname configuration", () => {
  const dev = workerFor("dev");
  const prod = workerFor("prod");

  assert.equal(dev.name, "swm-blog-dev");
  assert.equal(prod.name, "swm-blog-prod");
  assert.deepEqual(dev.env.SUBMISSIONS_DB, {
    type: "d1",
    name: "sisters-with-mirrors-submissions-dev",
    id: "f73f4f7b-6b95-4ed3-8f2b-bfd990abf8f1",
  });
  assert.deepEqual(prod.env.SUBMISSIONS_DB, {
    type: "d1",
    name: "sisters-with-mirrors-submissions-prod",
    id: "47fdbd25-5492-4159-ac6b-983fbdc9f2ac",
  });
  assert.equal(dev.env.SESSION.type, "kv");
  assert.equal(prod.env.SESSION.type, "kv");
  assert.match(dev.env.SESSION.id, /^[a-f0-9]{32}$/);
  assert.match(prod.env.SESSION.id, /^[a-f0-9]{32}$/);
  assert.notEqual(dev.env.SESSION.id, prod.env.SESSION.id);
  assert.deepEqual(dev.domains, ["dev.sisterswithmirrors.com"]);
  assert.deepEqual(prod.domains, ["sisterswithmirrors.com"]);
  assert.equal(text(dev.env, "PUBLIC_SITE_URL"), "https://dev.sisterswithmirrors.com");
  assert.equal(text(prod.env, "PUBLIC_SITE_URL"), "https://sisterswithmirrors.com");
  assert.equal(text(dev.env, "SUBMISSIONS_ALLOWED_HOSTNAMES"), "dev.sisterswithmirrors.com");
  assert.equal(text(prod.env, "SUBMISSIONS_ALLOWED_HOSTNAMES"), "sisterswithmirrors.com");
  assert.equal("TURNSTILE_TEST_MODE" in dev.env, false);
  assert.equal("TURNSTILE_TEST_MODE" in prod.env, false);
});

test("builds without a known mode never target a deployed Worker or its resources", () => {
  for (const mode of [undefined, "production", "development"]) {
    const local = workerFor(mode);
    assert.equal(local.name, "swm-blog-local");
    assert.equal(local.domains, undefined);
    assert.notEqual(local.env.SUBMISSIONS_DB.id, "47fdbd25-5492-4159-ac6b-983fbdc9f2ac");
    assert.notEqual(local.env.SESSION.id, "cb5f9a0f24c04863a87ca076854aa2c5");
  }
});
