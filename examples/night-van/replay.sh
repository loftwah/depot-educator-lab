#!/bin/sh
# Run from examples/night-van with an absolute, previously unused output path.
set -eu
case "${1:-}" in /*) ;; *) echo "Supply an absolute directory" >&2; exit 2;; esac
runtime=$(node -p process.execPath)
mkdir "$1"
cp build.mjs van.mjs player.html "$1/"
cd "$1"
if "$runtime" build.mjs jam --jam; then exit 1; else [ "$?" = 1 ]; fi
test -f jam/job.json
echo "Validation held the jammed sheet. Eight cells contain one pose. Retrying the frame selector."
time "$runtime" build.mjs native
cp player.html native/index.html
if [ "${2:-}" = linux ]; then
  mkdir box
  image=node:22.23.4-alpine@sha256:0e1754758c2df4cfa3e68d59e2e1b7374bb7fd9ea6328eaaacf15cc934af8202
  time docker run --rm --pull=never --network none --read-only \
    --user "$(id -u):$(id -g)" -v "$PWD:/job:ro" -v "$PWD/box:/output" \
    -w /job "$image" node build.mjs /output/linux
  cmp native/van.png box/linux/van.png
fi
