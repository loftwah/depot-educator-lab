#!/usr/bin/env bash
# Run one local App Composer build from the fixed public source revision.
set -euo pipefail

revision=f59f89b0f442184ad00fb5dc2ae99e48fa4ccf1a
if [ "$#" -ne 3 ]; then
  echo "Usage: bash $0 /path/to/public/composer-clone /absolute/pnpm-store /absolute/new-receipt-dir" >&2
  exit 2
fi

source_repo=$1
store=$2
receipt=$3
case "$store" in /*) ;; *) echo "Use an absolute store path." >&2; exit 2 ;; esac
case "$receipt" in /*) ;; *) echo "Use an absolute receipt path." >&2; exit 2 ;; esac
git -C "$source_repo" cat-file -e "$revision^{commit}"
mkdir "$receipt"
scratch=$(mktemp -d "${TMPDIR:-/tmp}/depot-composer-build.XXXXXXXX")
trap 'rm -rf "$scratch"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

export LC_ALL=C TZ=UTC CI=1 ASTRO_TELEMETRY_DISABLED=1 WRANGLER_SEND_METRICS=false
unset CLOUDFLARE_ENV APP_COMPOSER_PRINTS_PLUGIN
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
export npm_config_userconfig=/dev/null npm_config_registry=https://registry.npmjs.org

stage() {
  local name=$1
  local result=0
  shift
  printf '%s\n' "$name"
  { time -p "$@" > "$receipt/$name.log" 2>&1; } 2> "$receipt/$name.time"
  result=$?
  printf '%s\t%s\n' "$name" "$result" >> "$receipt/exits.tsv"
  return "$result"
}

checkout() {
  git -c core.hooksPath=/dev/null clone --shared --no-checkout "$source_repo" "$scratch/source" &&
    git -C "$scratch/source" -c core.hooksPath=/dev/null checkout --detach "$revision"
}

verify_artifact() {
  test -s dist/server/entry.mjs &&
    test -d dist/client &&
    test ! -e dist/server/.dev.vars &&
    pnpm check:publication &&
    shasum -a 256 dist/server/entry.mjs
}

main() {
  stage checkout checkout || return "$?"
  cd "$scratch/source"
  test "$(git rev-parse HEAD)" = "$revision" || return 2
  test -z "$(git status --porcelain)" || return 2
  test "$(node -v)" = "v26.14.0" && test "$(pnpm -v)" = "12.25.1" || {
    echo "Select Node 26.14.0 and pnpm 12.25.1." >&2
    return 2
  }

  {
    date -u '+utc=%Y/%m/%d %H:%M:%S UTC'
    TZ=Australia/Melbourne date '+melbourne=%Y/%m/%d %H:%M:%S %Z'
    uname -smr
    git --version
    node --version
    pnpm --version
    git rev-parse HEAD 'HEAD^{tree}'
    git diff --binary HEAD | shasum -a 256
    shasum -a 256 .node-version package.json pnpm-lock.yaml pnpm-workspace.yaml astro.config.mjs wrangler.jsonc
    if [ -d "$store" ] && [ -n "$(find "$store" -mindepth 1 -maxdepth 1 -print -quit)" ]; then
      echo "pnpm store at start=non-empty"
    else
      echo "pnpm store at start=empty or absent"
    fi
  } > "$receipt/inputs.txt"

  stage install pnpm install --frozen-lockfile --store-dir "$store" || return "$?"
  stage build pnpm build || return "$?"
  stage verify verify_artifact
}

result=0
{ time -p main; } 2> "$receipt/elapsed.time" || result=$?
exit "$result"
