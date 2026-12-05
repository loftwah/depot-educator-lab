#!/usr/bin/env bash
set -euo pipefail

# Called from any directory. All generated files belong to this replay.
example_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
PARALLEL_LAB_DIR=$(mktemp -d "${TMPDIR:-/tmp}/depot-parallel.XXXXXXXX")
export PARALLEL_LAB_DIR
export npm_config_cache="$PARALLEL_LAB_DIR/npm-cache"
trap 'rm -rf -- "$PARALLEL_LAB_DIR"' EXIT
cp -- "$example_dir"/{package.json,package-lock.json,fixture.mjs} "$PARALLEL_LAB_DIR/"
cd -- "$PARALLEL_LAB_DIR"
npm ci --offline --ignore-scripts --no-audit --fund=false --silent

# Wait for all children even when one fails, so cleanup cannot race a writer.
wait_all() {
  local status=0
  local pid
  for pid in "$@"; do
    wait "$pid" || status=$?
  done
  return "$status"
}

export PHASE=serial
npm run --silent lint
npm test --silent
npm run --silent build

export PHASE=parallel
npm run --silent lint & lint_pid=$!
npm test --silent & test_pid=$!
npm run --silent build & build_pid=$!
wait_all "$lint_pid" "$test_pid" "$build_pid"

if PHASE=negative npm run --silent test:dist >early-test.log 2>&1; then
  printf '%s\n' 'Expected the artifact test to fail before build' >&2
  exit 1
fi
if ! grep -q "ENOENT.*result.txt" early-test.log; then
  cat early-test.log >&2
  exit 1
fi
printf '%s\n' 'test:dist before build: ENOENT (expected)' >&2

export PHASE=mixed
npm run --silent lint & lint_pid=$!
(npm run --silent build && npm run --silent test:dist) & ordered_pid=$!
wait_all "$lint_pid" "$ordered_pid"

node fixture.mjs report
