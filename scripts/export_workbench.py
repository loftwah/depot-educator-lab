"""Export the Academy workbench as one offline HTML document."""

from argparse import ArgumentParser
from base64 import b64encode
from pathlib import Path


def export():
    root = Path(__file__).resolve().parents[1] / "academy" / "workbench"

    def data_url(path, media_type):
        encoded = b64encode((root / path).read_bytes()).decode("ascii")
        return f"data:{media_type};base64,{encoded}"

    html = (root / "index.html").read_text()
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


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.write_text(export())
