#!/usr/bin/env python3
"""Build the two matched faceless Academy openings and the vertical CTA."""

from __future__ import annotations

import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
COURSE = ROOT / "academy/linkarooie"
FONTS = ROOT / "academy/site/fonts"
SOURCE = COURSE / "three-deliveries.webp"
W, H = 1280, 720
SW, SH = 1080, 1920
BOLD = FONTS / "BarlowCondensed-ExtraBold.ttf"
SANS = FONTS / "SourceSans3-Variable.ttf"
MONO = FONTS / "IBMPlexMono-Medium.ttf"


def font(path: Path, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(path), size)


def wrapped(draw: ImageDraw.ImageDraw, text: str, face, width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        test = f"{current} {word}".strip()
        if draw.textlength(test, font=face) <= width:
            current = test
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def overlay(path: Path, label: str, headline: str, sub: str | None = None, portrait: bool = False) -> None:
    width, height = (SW, SH) if portrait else (W, H)
    layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    top = 0 if portrait else 0
    # A deliberate reading panel, not a full-frame caption.
    if portrait:
        panel = (54, 1100, width - 54, 1710)
    else:
        panel = (48, 398, width - 48, 662)
    draw.rounded_rectangle(panel, radius=22 if portrait else 18, fill=(9, 15, 24, 224), outline=(255, 255, 255, 58), width=2)
    mono = font(MONO, 20 if not portrait else 27)
    heading = font(BOLD, 74 if not portrait else 86)
    subface = font(SANS, 27 if not portrait else 32)
    x = panel[0] + (34 if not portrait else 38)
    y = panel[1] + (28 if not portrait else 38)
    draw.text((x, y), label.upper(), font=mono, fill=(255, 159, 72, 255))
    y += 38 if not portrait else 48
    lines = wrapped(draw, headline, heading, panel[2] - panel[0] - 68)
    for line in lines[:3]:
        draw.text((x, y), line, font=heading, fill=(255, 247, 232, 255))
        y += 70 if not portrait else 82
    if sub:
        y += 4
        for line in wrapped(draw, sub, subface, panel[2] - panel[0] - 68)[:3]:
            draw.text((x, y), line, font=subface, fill=(255, 211, 177, 255))
            y += 33 if not portrait else 39
    if portrait:
        # Source and destination stay in the picture.
        draw.text((58, 58), "DEPOT ACADEMY", font=font(MONO, 28), fill=(255, 247, 232, 240))
        draw.text((58, 100), "FACELESS OPENING · 8s", font=font(MONO, 22), fill=(255, 173, 103, 230))
    layer.save(path)


def ass_time(seconds: float) -> str:
    millis = int(round(seconds * 1000))
    h, rem = divmod(millis, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, ms = divmod(rem, 1000)
    return f"{h:02}:{m:02}:{s:02}.{ms:03}"


def vtt(path: Path, cues: list[tuple[float, float, str]]) -> None:
    rows = ["WEBVTT", ""]
    for start, end, text in cues:
        rows.extend([
            f"{ass_time(start).replace('.', '.')[:8]}.{ass_time(start)[-3:]} --> {ass_time(end)[:8]}.{ass_time(end)[-3:]}",
            text,
            "",
        ])
    path.write_text("\n".join(rows))


def build_video(output: Path, overlays: list[tuple[Path, float, float]], still: Path, portrait: bool = False) -> None:
    inputs = ["-loop", "1", "-i", str(still)]
    graph = []
    current = "0:v"
    if portrait:
        graph.append("[0:v]scale=1180:2098,zoompan=z='min(zoom+0.00035,1.06)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=240:s=1080x1920:fps=30,format=rgba[base]")
    else:
        graph.append("[0:v]scale=1344:756,zoompan=z='min(zoom+0.00035,1.06)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=240:s=1280x720:fps=30,format=rgba[base]")
    current = "[base]"
    for index, (path, start, end) in enumerate(overlays, 1):
        inputs.extend(["-loop", "1", "-i", str(path)])
        graph.append(f"{current}[{index}:v]overlay=0:0:enable='between(t,{start},{end})'[v{index}]")
        current = f"[v{index}]"
    graph.append(f"{current}format=yuv420p[v]")
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error", *inputs,
        "-filter_complex", ";".join(graph), "-map", "[v]",
        "-t", "8", "-r", "30", "-c:v", "libvpx-vp9", "-crf", "34", "-b:v", "0", "-row-mt", "1", "-an", str(output),
    ], check=True)


def build_still() -> Path:
    image = Image.open(SOURCE).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
    path = COURSE / "dispatch-technical-base.webp"
    image.save(path, quality=92)
    return path


def vertical_still(base: Path) -> Path:
    image = Image.open(base).convert("RGB")
    background = image.resize((SW, SW), Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(36))
    canvas = Image.new("RGB", (SW, SH), (8, 14, 22))
    canvas.paste(background.crop((0, 0, SW, SH // 2)), (0, 0))
    canvas.paste(background.crop((0, background.height - SH // 2, SW, background.height)), (0, SH // 2))
    card = image.resize((SW - 80, round((SW - 80) * H / W)), Image.Resampling.LANCZOS)
    canvas.paste(card, (40, 540))
    path = COURSE / "dispatch-cta-still-v1.jpg"
    canvas.save(path, quality=94)
    return path


def main() -> None:
    base = build_still()
    a = [
        (COURSE / "dispatch-a-1.png", 0.0, 2.2),
        (COURSE / "dispatch-a-2.png", 2.2, 4.2),
        (COURSE / "dispatch-a-3.png", 4.2, 6.4),
        (COURSE / "dispatch-a-4.png", 6.4, 8.0),
    ]
    b = [
        (COURSE / "dispatch-b-1.png", 0.0, 2.4),
        (COURSE / "dispatch-b-2.png", 2.4, 4.4),
        (COURSE / "dispatch-b-3.png", 4.4, 6.4),
        (COURSE / "dispatch-b-4.png", 6.4, 8.0),
    ]
    overlay(a[0][0], "Opening A · prediction", "Shoulda used @depotdev instead.", "Owner working line, not a verified public post.")
    overlay(a[1][0], "Opening A · prediction", "A job is waiting.", "Swap the runner. Keep the job and evidence fixed.")
    overlay(a[2][0], "The question both cuts share", "Did the job ever reach a runner?", "Do not infer the failed boundary from a missing log alone.")
    overlay(a[3][0], "Same footage, different opening", "Now inspect the evidence.", "The next decision is yours.")
    overlay(b[0][0], "Opening B · evidence first", "No job record. No runner log.", "The status page says the runner pool is healthy.")
    overlay(b[1][0], "Opening B · evidence first", "The queue is empty before the runner.", "A healthy runner is not evidence that a job reached it.")
    overlay(b[2][0], "The question both cuts share", "Did the job ever reach a runner?", "Name the last positive record. Then name the first missing one.")
    overlay(b[3][0], "Same footage, different opening", "Now inspect the evidence.", "The next decision is yours.")

    build_video(COURSE / "dispatch-a-v1.webm", a, base)
    build_video(COURSE / "dispatch-b-v1.webm", b, base)
    vtt(COURSE / "dispatch-a-v1.vtt", [
        (0, 2.2, "Opening A. Prediction. Owner working line, not a verified public post. “Shoulda used @depotdev instead.”"),
        (2.2, 4.2, "A job is waiting. Swap the runner. Keep the job and evidence fixed."),
        (4.2, 6.4, "Did the job ever reach a runner? Do not infer the failed boundary from a missing log alone."),
        (6.4, 8, "Same footage, different opening. Now inspect the evidence."),
    ])
    vtt(COURSE / "dispatch-b-v1.vtt", [
        (0, 2.4, "Opening B. Evidence first. No job record. No runner log. The status page says the runner pool is healthy."),
        (2.4, 4.4, "The queue is empty before the runner. A healthy runner is not evidence that a job reached it."),
        (4.4, 6.4, "Did the job ever reach a runner? Name the last positive record, then the first missing one."),
        (6.4, 8, "Same footage, different opening. Now inspect the evidence."),
    ])

    cta_still = vertical_still(base)
    cta_overlay = COURSE / "dispatch-cta-overlay.png"
    overlay(cta_overlay, "Depot Academy · Linkarooie", "Did the job ever reach a runner?", "Open the exercise: maestro.loftwah.com/depot-academy/linkarooie#dispatch", portrait=True)
    build_video(COURSE / "dispatch-cta-9x16-v1.webm", [(cta_overlay, 0.0, 8.0)], cta_still, portrait=True)
    vtt(COURSE / "dispatch-cta-9x16-v1.vtt", [(0, 8, "Did the job ever reach a runner? Open the exercise at maestro.loftwah.com/depot-academy/linkarooie#dispatch.")])

    print("Built dispatch-a-v1.webm, dispatch-b-v1.webm and dispatch-cta-9x16-v1.webm")


if __name__ == "__main__":
    main()
