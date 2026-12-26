"""Export the current public Academy. Historical lessons are separate sources."""

import argparse
import json
import zipfile
from pathlib import Path

SHELL = Path(__file__).resolve().parents[1] / "academy" / "maestro"
MANIFEST = {
    "name": "Maestro Academy",
    "path": "/maestro-academy/",
    "items": [],
    "files": ["academy.css", "index.html", "material.js", "publication.json"],
}


def export(destination: Path) -> None:
    files = {name: (SHELL / name).read_bytes() for name in MANIFEST["files"] if name != "publication.json"}
    files["publication.json"] = (json.dumps(MANIFEST, indent=2) + "\n").encode()
    with zipfile.ZipFile(destination, "w") as package:
        for name in sorted(files):
            info = zipfile.ZipInfo(name)
            info.external_attr = 0o644 << 16
            package.writestr(info, files[name], compress_type=zipfile.ZIP_DEFLATED)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    export(parser.parse_args().destination)
