"""Build the Linkarooie Academy's self-contained learner HTML."""

import argparse
import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COURSE = ROOT / "academy/linkarooie"


def export():
    html = (COURSE / "index.html").read_text()
    html = html.replace('href="/depot-academy/">Academy home', 'href="#course-title">Overview')
    html = html.replace('href="/depot-academy/paths">All paths', 'href="#unit-list">All steps')
    css = (COURSE / "course.css").read_text()
    for filename, media_type in (
        ("BarlowCondensed-Bold.ttf", "font/ttf"),
        ("BarlowCondensed-ExtraBold.ttf", "font/ttf"),
        ("SourceSans3-Variable.ttf", "font/ttf"),
        ("IBMPlexMono-Regular.ttf", "font/ttf"),
        ("IBMPlexMono-Medium.ttf", "font/ttf"),
    ):
        encoded = base64.b64encode((COURSE.parent / "site/fonts" / filename).read_bytes()).decode()
        css = css.replace(f"../site/fonts/{filename}", f"data:{media_type};base64,{encoded}")
    html = html.replace('<link rel="stylesheet" href="course.css">', f"<style>\n{css}</style>")
    for name in ("checks.js", "units.js", "course.js"):
        html = html.replace(f'<script defer src="{name}"></script>', "")
    code = "\n".join((COURSE / name).read_text() for name in ("checks.js", "units.js", "course.js"))
    if "</script" in code.lower():
        raise ValueError("Unexpected closing script tag")
    for attribute, filename, media_type in (
        ("src", "three-deliveries.webp", "image/webp"),
        ("src", "linkarooie-flow.svg", "image/svg+xml"),
        ("src", "linkarooie-trays-v1.png", "image/png"),
        ("href", "linkarooie-trays-v1.excalidraw", "application/json"),
        ("src", "dispatch-a-v1.webm", "video/webm"),
        ("src", "dispatch-b-v1.webm", "video/webm"),
        ("href", "dispatch-a-v1.webm", "video/webm"),
        ("href", "dispatch-b-v1.webm", "video/webm"),
        ("src", "dispatch-cta-9x16-v1.webm", "video/webm"),
        ("poster", "dispatch-a-poster.jpg", "image/jpeg"),
        ("poster", "dispatch-b-poster.jpg", "image/jpeg"),
        ("src", "dispatch-a-v1.vtt", "text/vtt"),
        ("src", "dispatch-b-v1.vtt", "text/vtt"),
        ("href", "dispatch-cta-9x16-v1.webm", "video/webm"),
        ("href", "dispatch-cta-9x16-v1.vtt", "text/vtt"),
    ):
        encoded = base64.b64encode((COURSE / filename).read_bytes()).decode()
        html = html.replace(f'{attribute}="{filename}"', f'{attribute}="data:{media_type};base64,{encoded}"')
    for letter in ("A", "B"):
        html = html.replace(f'">Open Opening {letter}</a>', f'" download="dispatch-{letter.lower()}-v1.webm">Download Opening {letter}</a>')
    data = json.dumps(json.loads((COURSE / "release.json").read_text())).replace("<", r"\u003c")
    html = html.replace('id="release-data">{}</script>', f'id="release-data">{data}</script>')
    return html.replace("</body>", f"<script>\n{code}\n</script>\n</body>")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.parse_args().output.write_text(export())
