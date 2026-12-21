#!/usr/bin/env bash
set -euo pipefail

BRANCH="${WORKERS_CI_BRANCH:-}"

if [ -n "$BRANCH" ] && [ "$BRANCH" != "dev" ]; then
  echo "DEV deploy refused for branch '$BRANCH'"
  exit 0
fi

OUTPUT=".cloudflare/output/v1"
node -e '
  const fs = require("node:fs");
  const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
  const output = read(process.argv[1] + "/config.json");
  const worker = read(process.argv[1] + "/workers/default/worker.config.json");
  const d1 = worker.env?.SUBMISSIONS_DB;
  const session = worker.env?.SESSION;
  if (output.buildContext?.mode !== "dev" || worker.name !== "swm-blog-dev" || d1?.type !== "d1" || d1.id !== "f73f4f7b-6b95-4ed3-8f2b-bfd990abf8f1" || session?.type !== "kv" || session.id !== "f4302848b90b4fdf8d6ba56853dfc59e") {
    throw new Error("DEV build output does not match the DEV deployment contract");
  }
' "$OUTPUT"

echo "Deploying Sisters with Mirrors DEV"
npx cf deploy --prebuilt --mode dev
