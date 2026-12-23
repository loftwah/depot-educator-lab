"""Build an offline inspection page from the completed local comparison."""
from html import escape
import json
from pathlib import Path
import sys

ROOT = Path(sys.argv[1])
TABLE = [
    ("one", "One job", None),
    ("cold", "Two · equal counts", None),
    *[(f"learned-{n}", f"{n} · by time", "cold") for n in (2,3,4,7,8)],
    ("name-change", "Renamed · fallback", "learned-2"),
    ("name-learned", "Renamed · by time", "name-change"),
    ("broken", "Short header", "cold"),
    ("recovery", "Repaired · one job", None),
]
data = {name:json.loads((ROOT/name/"receipt.json").read_text()) for name,_,_ in TABLE}
if any(r["ok"] != (k != "broken") for k,r in data.items()):
    raise ValueError("Recheck the failures before building this exercise")
ms = lambda n: round(n * 1000)
longest = max(j["elapsed"] for r in data.values() for j in r["jobs"])
target = ms(data["learned-4"]["wall"]) + 20
valid = [k for k,_,_ in TABLE[:7] if ms(data[k]["wall"]) <= target]
best = min(len(data[k]["jobs"]) for k in valid)
blocks, buttons = [], []
for idx,(name,title,prior) in enumerate(TABLE):
    receipt = data[name]
    jobs = receipt["jobs"]
    rows = []
    for i,j in enumerate(jobs):
        slow = " · last" if i == receipt["slowest"] else ""
        status = "FAIL" if j["code"] or j["failures"] else "PASS"
        rows.append(f"""<p><a href="{name}/reports/{i}.xml">Job {i} · {status}{slow}</a> · {escape(', '.join(j['timings']))}</p>
        <div class="bar"><span style="width:{j['elapsed']/longest*100:.2f}%"></span></div>
        <small>Queue {ms(j['queue'])} · setup {ms(j['setup'])} · run {ms(j['runtime'])} · report {ms(j['transfer'])} ms</small>""")
    blocks.append(f"""<article><h3>{title}</h3><b>{ms(receipt['wall'])} ms wall · {ms(receipt['compute'])} ms summed</b>
    <p>Timing input · {prior or 'none'} / Plan · {receipt['policy']} / <a href="{name}/receipt.json">Receipt</a></p>{''.join(rows)}</article>""")
    if idx < 7:
        win = ms(receipt['wall']) <= target and len(jobs) == best
        answer = "Yes. Check the summed time before you promise a saving." if win else (
            "This run misses the deadline." if ms(receipt['wall']) > target else "That works. Fewer jobs also made it.")
        buttons.append(f"""<button data-reply="{answer}">{title} · {ms(receipt['wall'])} ms</button>""")
page = Path(__file__).with_name("report.html").read_text().replace("{{TARGET}}", str(target)).replace("{{BUTTONS}}", "".join(buttons)).replace("{{BLOCKS}}", "".join(blocks))
(ROOT/"index.html").write_text(page)
