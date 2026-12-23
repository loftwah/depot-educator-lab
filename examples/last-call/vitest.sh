#!/bin/sh
# Supply an installed Vitest binary. Nothing is downloaded.
set -eu
cd "$(dirname "$0")"
dir=$(mktemp -d)
echo "Vitest local comparison $dir"
cp fixture.cjs splice.js "$dir/"
cd "$dir"
node fixture.cjs --list > checks.json
node - <<'JS'
const names = require('./checks.json')
for (const name of names) {
  require('node:fs').writeFileSync(name + '.test.mjs',
    'import checks from "./fixture.cjs";\n' +
    'test("' + name + '", checks.' + name + ');\n')
}
JS
for i in 1 2; do
  "${VITEST:-vitest}" run --globals --shard="$i/2" --reporter=junit --outputFile="$i.xml"
done
python3 - <<'PY'
import json
import xml.etree.ElementTree as ET
from pathlib import Path
expected = json.loads(Path("checks.json").read_text())
names = []
for f in ("1.xml","2.xml"):
    cases = list(ET.parse(f).iter("testcase"))
    if not cases or any(any(x.tag in ("failure", "skipped", "error") for x in c) for c in cases):
        raise SystemExit("An incomplete shard")
    names.extend(c.attrib["name"] for c in cases)
if sorted(names) != sorted(expected):
    raise SystemExit("Different test set")
print("All checks ran exactly once:", names)
PY
