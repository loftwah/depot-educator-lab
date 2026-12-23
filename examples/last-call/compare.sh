#!/bin/sh
set -eu
cd "$(dirname "$0")"
out=$(mktemp -d)
echo "Local reports $out"
python3 run.py "$out/one"
python3 run.py "$out/cold" --shards 2
for n in 2 3 4 7 8; do
  python3 run.py "$out/learned-$n" --shards "$n" --history "$out/cold/receipt.json"
done
python3 run.py "$out/name-change" --shards 2 --rename --history "$out/learned-2/receipt.json"
python3 run.py "$out/name-learned" --shards 2 --rename --history "$out/name-change/receipt.json"
if python3 run.py "$out/broken" --shards 7 --broken --history "$out/cold/receipt.json"; then
  echo "Missing failure" >&2; exit 1
fi
python3 - "$out" <<'PY'
import json, sys
from pathlib import Path
out = Path(sys.argv[1])
data = json.loads((out / "broken/receipt.json").read_text())
if [x for j in data["jobs"] for x in j["failures"]] != ["header"]:
    raise SystemExit("Wrong failure")
PY
python3 run.py "$out/recovery"
python3 report.py "$out"
