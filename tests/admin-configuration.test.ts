import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import cloudflareConfig from "../cloudflare.config.ts";

const workerFor = (mode: string) =>
  (cloudflareConfig as unknown as (ctx: { mode?: string }) => { worker: { env: Record<string, { value?: string }> } })({ mode }).worker;

test("deployed Cloudflare environments never contain placeholder Access settings", () => {
  for (const mode of ["dev", "prod"]) {
    const { env } = workerFor(mode);
    const teamDomain = env.CLOUDFLARE_ACCESS_TEAM_DOMAIN?.value;
    const audience = env.CLOUDFLARE_ACCESS_AUD?.value;
    if (teamDomain !== undefined || audience !== undefined) {
      assert.match(teamDomain ?? "", /^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/);
      assert.match(audience ?? "", /^[a-f0-9]{64}$/);
    }
  }
});

test("deployment docs describe the Cloudflare Access setup for the submissions admin", async () => {
  const docs = await readFile(new URL("../docs/deployment.md", import.meta.url), "utf8");

  for (const token of [
    "/admin",
    "/admin/*",
    "One-Time PIN",
    "exact email",
    "CLOUDFLARE_ACCESS_TEAM_DOMAIN",
    "CLOUDFLARE_ACCESS_AUD",
    "0002",
  ]) {
    assert.ok(docs.includes(token), `expected deployment docs to mention "${token}"`);
  }

  assert.match(docs, /sisters-with-mirrors-submissions-dev[\s\S]*cf d1 migrations apply f73f4f7b-6b95-4ed3-8f2b-bfd990abf8f1/);
  assert.match(docs, /sisters-with-mirrors-submissions-prod[\s\S]*cf d1 migrations apply 47fdbd25-5492-4159-ac6b-983fbdc9f2ac/);
  assert.match(docs, /\/admin\/submissions\//);
  assert.match(docs, /\/admin\/submissions\/.*\//);
});

test(".dev.vars.example documents Access values without a real administrator email", async () => {
  const devVars = await readFile(new URL("../.dev.vars.example", import.meta.url), "utf8");

  assert.match(devVars, /CLOUDFLARE_ACCESS_TEAM_DOMAIN/);
  assert.match(devVars, /CLOUDFLARE_ACCESS_AUD/);
  assert.doesNotMatch(devVars, /@sisterswithmirrors\.com/);
});
