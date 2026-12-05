"""Export the Academy workbench as one offline HTML document."""

from argparse import ArgumentParser
from base64 import b64encode
from io import BytesIO
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


def export():
    root = Path(__file__).resolve().parents[1] / "academy" / "workbench"

    def data_url(path, media_type):
        encoded = b64encode((root / path).read_bytes()).decode("ascii")
        return f"data:{media_type};base64,{encoded}"

    html = (root / "index.html").read_text()
    receipt = json.loads((root.parents[1] / "evidence/parallel-steps-20261205.json").read_text())
    phases = {}
    for phase, windows in receipt["hosted"]["stepWindows"].items():
        origin = min(row["startMs"] for row in windows)
        phases[phase] = [
            [row["task"], (row["startMs"] - origin) / 1000, (row["endMs"] - origin) / 1000]
            for row in windows
        ]
    html = html.replace('data-steps="{}"', f"data-steps='{json.dumps(phases, separators=(',', ':'))}'")
    starter = "https://github.com/loftwah/depot-educator-lab/archive/c37a570fda9bb975ddb90f034a0480dc666bdfbb.zip"
    archive = build_starter(root.parents[1])
    html = html.replace(
        f'href="{starter}"',
        f'href="data:application/zip;base64,{b64encode(archive).decode()}" download="depot-academy-starter.zip"',
    )
    css = (root / "style.css").read_text().replace(
        "fonts/Barlow-SemiBold.ttf", data_url("fonts/Barlow-SemiBold.ttf", "font/ttf")
    )
    html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{css}</style>")
    for path in ("art/course-portrait.webp", "art/course-wide.webp"):
        html = html.replace(path, data_url(path, "image/webp"))

    files = ("lessons.js", "model.js", "app.js")
    for filename in files:
        html = html.replace(f'<script defer src="{filename}"></script>', "")
    script = "\n".join((root / filename).read_text() for filename in files)
    if "</script" in script.lower():
        raise ValueError("A script contains a closing script tag")
    license_text = (root / "fonts" / "OFL.txt").read_text()
    license_comment = license_text.replace("--", "—")
    return html.replace(
        "</body>",
        f"<!-- Barlow font license\n{license_comment}-->\n<script>\n{script}</script>\n</body>",
    )


def build_starter(repo):
    output = BytesIO()
    paths = [
        ".depot/workflows/parallel-steps.yml",
        "examples/parallel-steps/fixture.mjs",
        "examples/parallel-steps/package.json",
        "examples/parallel-steps/package-lock.json",
        "examples/parallel-steps/replay.sh",
        "examples/ci-decisions/replay.py",
        "evidence/parallel-steps-20261205.json",
        "evidence/ci-decisions-20261205.txt",
    ]
    with ZipFile(output, "w", compression=ZIP_DEFLATED, compresslevel=6) as bundle:
        for relative in paths:
            entry = ZipInfo(relative, date_time=(2026, 12, 5, 0, 0, 0))
            bundle.writestr(entry, (repo / relative).read_bytes(), compress_type=ZIP_DEFLATED)
        guide = ZipInfo("README.md", date_time=(2026, 12, 5, 0, 0, 0))
        bundle.writestr(guide, """# Depot Academy starter

Extract the ZIP and open a terminal in the extracted directory.

- Bash, Node 22 and npm: `bash examples/parallel-steps/replay.sh`.
- Python 3.11 or newer: `python3 examples/ci-decisions/replay.py all`.
- The JSON receipt records the hosted workflow and the reviewed local wrapper. The SHA-256 for this bundled replay script is under local_reviewed_replay.
- The workflow is manual. For hosted replay, use an authorised Git checkout and a compute budget. The extracted files work for local replay.
""", compress_type=ZIP_DEFLATED)
    return output.getvalue()


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.write_text(export())
