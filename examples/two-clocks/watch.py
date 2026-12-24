"""A paced terminal walkthrough. Standard output contains no absolute paths."""
import argparse
import json
from pathlib import Path
import textwrap
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[2]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="a new folder for the proof")
    parser.add_argument("--quick", action="store_true", help="skip reading pauses")
    args = parser.parse_args()
    output = args.directory.resolve()
    if output.exists():
        parser.error("Choose a new folder. The earlier receipt stays intact.")
    start = time.monotonic()

    def frame(second, name, body, caption):
        if not args.quick:
            time.sleep(max(0, start + second - time.monotonic()))
        print("\x1b[2J\x1b[H\x1b[1;36m  MAESTRO    /    TWO CLOCKS    /    " + name +
              "\x1b[0m\n\n" + body + "\n\n\x1b[1;33m  " + caption + "\x1b[0m", flush=True)

    frame(0, "01", "  RELEASE feaf5747\n\n  120.000 s   target\n  119.730 s   first edit to live\n"
          "    0.270 s   left", "Which seconds could a faster builder save?")
    frame(9, "02", "  0          8                20\n  |----------|-----------------|\n"
          "  queued     started           finished\n\n  Synthetic job. Seconds.", "Predict the wait before the test runs.")
    frame(18, "03", "  REPLAY    python3 scripts/proof.py run --output run\n\n"
          "  Three local checks in one checkout.\n  One test file. One deliberate edit.",
          "Watch the actual exits.")
    run = subprocess.run([sys.executable, "scripts/proof.py", "run", "--output", str(output)],
                         cwd=ROOT, capture_output=True, text=True, check=True)
    receipt = output / "receipt.json"
    proof = json.loads(receipt.read_text())
    phases = proof["phases"]
    lines = [line for line in run.stdout.splitlines() if line.startswith("[")]
    frame(24, "04", "\n".join("  " + line for line in lines),
          "The job failed on purpose. Did the right test catch it?")
    failure = (output / phases[1]["log"]).read_text()
    lines = [line for line in failure.splitlines() if line.startswith(("FAIL:", "AssertionError:", "FAILED"))]
    lines = [line.split(" (")[0] for line in lines]
    frame(32, "05", "\n".join("  " + line for line in lines),
          "Eight queued. Twelve running. Twenty seconds in total.")
    names = [p["fixture_head"] for p in phases]
    hashes = {a["path"]: a["sha256"] for a in proof["artifacts"]}
    frame(42, "06", "  phase          Git HEAD        app.py SHA-256\n" +
          "\n".join(f"  {p['name']:14}{head[:12]}    {hashes[p['app']][:12]}"
                    for head, p in zip(names, phases)),
          "The commit never changed. The tested bytes did.")
    frame(52, "07", "  ELAPSED TIME\n\n" + "\n".join(
        "  " + p["name"].ljust(12) + next(line.strip().split("#")[0].strip()
                                           for line in (output / p["app"]).read_text().splitlines()
                                           if line.strip().startswith("return finished_at")) for p in phases),
          "Start the clock when the work enters the queue.")
    check = subprocess.run([sys.executable, "scripts/proof.py", "verify", str(receipt)],
                           cwd=ROOT, capture_output=True, text=True, check=True)
    frame(63, "08", "  REPLAY    python3 scripts/proof.py verify run/receipt.json\n\n  " +
          textwrap.fill(check.stdout.strip(), 51, subsequent_indent="  "), "The receipt checks local files. It cannot prove a release.")
    frame(73, "09", "  BACK TO MAESTRO    /    feaf5747\n\n"
          "   48.295 s    before the release check\n   44.758 s    Worker upload\n"
          "   26.677 s    everything else\n  ---------\n  119.730 s    first edit to live",
          "Even the remaining time includes more than building.")
    frame(84, "10", "  NEXT RUN\n\n  Keep the clock at first edit.\n  Split out build and upload.\n"
          "  Verify the served revision.\n\n  Evidence: App Composer issue 11, feaf5747",
          "Measure the stage you intend to move.")
    if not args.quick:
        time.sleep(max(0, start + 94 - time.monotonic()))


if __name__ == "__main__":
    main()
