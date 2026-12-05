"""Build the Linkarooie Academy's self-contained learner HTML."""

import argparse
import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COURSE = ROOT / "academy/linkarooie"


def export():
    html = (COURSE / "index.html").read_text()
    css = (COURSE / "course.css").read_text()
    html = html.replace('<link rel="stylesheet" href="course.css">', f"<style>\n{css}</style>")
    for name in ("checks.js", "units.js", "course.js"):
        html = html.replace(f'<script defer src="{name}"></script>', "")
    code = "\n".join((COURSE / name).read_text() for name in ("checks.js", "units.js", "course.js"))
    if "</script" in code.lower():
        raise ValueError("Unexpected closing script tag")
    artwork = base64.b64encode((COURSE / "three-deliveries.webp").read_bytes()).decode()
    html = html.replace('src="three-deliveries.webp"', f'src="data:image/webp;base64,{artwork}"')
    data = json.dumps(json.loads((COURSE / "release.json").read_text())).replace("<", r"\u003c")
    html = html.replace('id="release-data">{}</script>', f'id="release-data">{data}</script>')
    return html.replace("</body>", f"<script>\n{code}\n</script>\n</body>")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.parse_args().output.write_text(export())
