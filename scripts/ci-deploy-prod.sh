#!/usr/bin/env bash
set -euo pipefail

BRANCH="${WORKERS_CI_BRANCH:-}"

if [ -n "$BRANCH" ] && [ "$BRANCH" != "main" ]; then
  echo "PROD deploy refused for branch '$BRANCH'"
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
  if (output.buildContext?.mode !== "prod" || worker.name !== "swm-blog-prod" || d1?.type !== "d1" || d1.id !== "47fdbd25-5492-4159-ac6b-983fbdc9f2ac" || session?.type !== "kv" || session.id !== "cb5f9a0f24c04863a87ca076854aa2c5") {
    throw new Error("PROD build output does not match the PROD deployment contract");
  }
' "$OUTPUT"

echo "Deploying Sisters with Mirrors PROD"
npx cf deploy --prebuilt --mode prod
