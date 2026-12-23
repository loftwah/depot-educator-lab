"""Generate a private, offline workshop. No network access beyond loopback."""
from pathlib import Path
import json
from time import perf_counter
from mirror import replay as mirror
from pilot import replay as pilot

started = perf_counter()
folder, source = mirror()
records = dict(source=source, access=pilot(), elapsed=perf_counter()-started)
(folder/"shift.json").write_text(json.dumps(records, indent=2))
# Data comes entirely from the local exercise. Keep JSON inert in the document.
data = json.dumps(records).replace("<", r"\u003c")
page = Path(__file__).with_name("shift.html").read_text().replace("{{RECEIPT}}", data)
(folder/"index.html").write_text(page)
print("Workshop", folder/"index.html")
