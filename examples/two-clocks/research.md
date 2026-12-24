# Should we keep a research notebook for this lesson?

**Revise the workflow.** Keep the eleven references beside the [article](README.md). Build the decision locally. Defer Notebook ingestion until a reader can test whether its answers actually improve on following the citations.

## The comparison, 24 December 2026 UTC

One operator used direct terminal lookups, then a script. This compares collection methods, with a head start for the second pass. We have no independent human timing baseline. The question, response anchors and source URLs are in [research.py](research.py). The [snapshot](manifest.json) records the time, revision or response hash, source type and reuse boundary. The evidence includes a vendor guide, a public release report, five source files and four Notebook references.

| Route | Observed work | What survived review |
| --- | --- | --- |
| Direct lookup | About 34 seconds wall time from first fetch to the last, including a gap between batches. Fetch windows were about 7 and 1 seconds plus a subsecond revision check. | The first unauthenticated probe used v1alpha and gave 404. The [current list reference](https://developers.google.com/notebook/reference/rest/v1/notebooks/list) gives v1. Correcting the address exposed the real consent boundary. |
| Scripted collection and [Notebook plan](notebook-plan.json) | 6.172 seconds for eleven public responses on the first run. 6.440 seconds on repeat with drift checks. Writing the second plan took 0.189 ms. | Eleven anchors passed. Four page hashes changed, including the vendor guide. Hash drift warrants a review even if a phrase still matches. Only ten links are candidates for ingestion. The eleventh reference is a POST response. |
| [Composer decision](decision.json) | Same collection, then 0.126 ms to write the second packet. The local Composer newDecision schema accepted it. | Five decision links drawn from the same eleven references. Diagnosis, alternatives, confidence and budget risk travel with the packet. No service write or hosted latency measured. |

The tiny output timings measure file writes only. They exclude design, research, judgement, schema validation and any generation. Two passes cannot establish a speed advantage. Even the full 34-second lookup is a small part of preparing the lesson. The first timed edit at 00:43:22 through the second completed terminal capture at 00:50:09 took about seven minutes, including overlapping research and a caption revision. Final checks and distribution came later. This exceeded the two-minute code target. There was no runtime release. No paid service was requested. Local machine, labour and token costs are unknown.

## What changed

A date or a commit in the footer would have missed the most useful correction. The old publication script already contained one batched fetch. The revised version contains two. The old declaration that fetched each asset in turn disappears, but a subsequent retry still fetches one path. A check for any occurrence of a parallel fetch would pass both revisions. Substituting the old file for the new one now stops collection. After updating the claim, recounting the two patterns and rebuilding the packets against the local mirror took 41 ms. That excludes reading and rewriting the explanation.

The original [investigation brief](https://github.com/loftwah/depot-educator-lab/issues/43) also predates a change in the advertised Notebook tools. An anonymous MCP `tools/list` request returned ten names including `upload_source`, `read_source_content` and `ask_notebook`. A tool listing establishes discovery only. Listing notebooks at v1 without credentials returned HTTP 401 UNAUTHENTICATED. There was no authorised isolated account grant for this trial. See the [MCP consent instructions](https://developers.google.com/notebook/docs/mcp) and [roadmap](https://developers.google.com/notebook/docs/roadmap).

**Notebook dry run only.** No tool calls against account data, source transfer, UI session, screenshot, answer, generated artefact or shared notebook. Recheck consent, personal-account eligibility, source state, citations and generation support before trying a real collection. Keep raw pages and private evidence out of any upload.

## Repeat or challenge it

With Python 3.11+, curl and internet access, run the optional read-only collector from the repository root. It fetches the ten public links and performs MCP tool discovery. It uses no configured curl credentials. It writes new files locally. Use a fresh directory each time.

```sh
python3 examples/two-clocks/research.py .lab-runs/check-clocks --live
diff -u examples/two-clocks/manifest.json .lab-runs/check-clocks/manifest.json
```

Expect the timestamp and some page hashes to differ. Check each changed page before accepting a new snapshot. A missing anchor or changed pinned code stops the run. To inspect a private mirror without network access, replace `--live` with `--mirror DIR` where filenames match the eleven keys in the manifest. No copied vendor pages ship with the lesson.

An independent technical replay produced the same 0, 1, 0 sequence and verified the receipt. The reviewer read “twenty seconds of waiting” as potentially additional time. The second recording separates eight seconds queued from twelve running. An unfamiliar learner's explanation and retained result are pending. Ask them to solve the second case without the diagram and explain why a faster builder might leave a release late.
