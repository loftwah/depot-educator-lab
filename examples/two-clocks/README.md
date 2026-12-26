# Two clocks and 270 milliseconds to spare

Maestro had two minutes to get a change from the first edit to a verified live page. One [release](https://github.com/loftwah/app-composer/issues/11#issuecomment-8013486874) took 119.730 seconds. Would a faster build machine buy some breathing room?

**For the release lead** — Keep the current machine for now. Measure the build itself on the next release. A large part of that wait happened while the release was going up to the server.

**For the engineer** — Keep first edit and verified response as the outer timestamps. Measure queue, checkout, dependency restore, execution, upload and verification separately, with overlapping spans identified. A stopwatch inside the worker misses the queue.

## Catch the disappearing eight seconds

![A job spends eight seconds queued and twelve running, twenty in total.](two-clocks.svg)

Predict which assertion fails if someone moves the start of the clock eight seconds to the right. Run this from the checkout root in a terminal. You need Git and Python 3.11 or newer. The recorded run used Apple Git 2.50.1 and Python 3.13.14 on arm64 macOS. No account, network or installation needed after checkout.

```sh
python3 examples/two-clocks/watch.py .lab-runs/clocks
python3 scripts/proof.py verify .lab-runs/clocks/receipt.json
cat .lab-runs/clocks/regression.patch
cat .lab-runs/clocks/regression.log
```

The [94-second show](watch.py) runs the tests while you watch. [Captions](captions.vtt) appear in the terminal. Use `--quick` to skip the pauses. The output directory must be new. Pick a different name after interruption so you can still inspect the partial run. Keep the receipt with its files. Remove just the directory you created when finished.

For a plain replay use `python3 scripts/proof.py run --output .lab-runs/plain`. [One run](observations.json) took 0.395 s including setup. Its three test commands were identical, `python3 -B -m unittest -v test_app.py` in a temporary checkout. Local queue time was unknown. The eight seconds in the picture are synthetic.

| Stage | Actual exit | Test time | app.py SHA-256 prefix |
| --- | ---: | ---: | --- |
| Baseline | 0 | 37.857 ms | fec7aa11f44b |
| Intentional regression | 1 | 44.238 ms | 66272d320362 |
| Restored | 0 | 39.388 ms | fec7aa11f44b |

The snapshot in the receipt pins the [source](https://github.com/loftwah/depot-educator-lab/tree/28aed33287ee657abe0a6817d4e229fa5543f312/examples/working-tree-proof) and [harness](https://github.com/loftwah/depot-educator-lab/blob/28aed33287ee657abe0a6817d4e229fa5543f312/scripts/proof.py). The recorded receipt is a reference. Use your own run for verification against the actual files.

**First hint.** Look at the word following `finished_at -` in the patch.

**Second hint.** The execution test still passes. Look for an assertion that knows when the job first entered the queue.

**Answer.** The elapsed-time assertion got 12 where it expected 20. Subtracting the start timestamp throws away the eight seconds spent queued. Restoring `queued_at` repairs the calculation. All three runs share a commit because only working files changed.

## Back to the release

Of those 119.730 seconds, 48.295 elapsed before the release guard and 44.758 went on Worker upload. Subtract both and 26.677 seconds remain for everything else. Calling that whole remainder “build time” would make the same mistake as the failing test. This time we'd be assigning work to the wrong clock.

The earlier 139.619-second run spent 61.722 seconds before the guard. Another took 154.606 with a failed local pass. Keep them both. Comparing the successful release with either of those attempts changes more than one variable.

There was a real change to the publication check. Compare the [old asset loop](https://github.com/loftwah/app-composer/blob/7034690a23fa718fa3a3211f0cefed814ef162e2/scripts/audit-publication.mjs#L131) with the [new batch and retry](https://github.com/loftwah/app-composer/blob/feaf57472cd575ca12d0adb5b1d5f475bdcd46db/scripts/audit-publication.mjs#L135-L146). Yet the recorded publication stage went from 2.858 to 2.841 seconds. Seventeen milliseconds in one pair cannot explain the recovery.

**What would change the decision?** Repeat with the same revision, tested bytes, commands, architecture and cache state on matched workers. Split queue and execution as in [Depot's benchmarking guide](https://depot.dev/resources/guides/how-can-i-benchmark-build-execution-speed-across-ci-platforms). A repeatable saving in build time that also survives end-to-end verification would justify pricing the move. No hosted comparison ran here.

**Try another case.** A job enters at 7, starts at 11 and finishes at 16. Is a five-second report correct? Yes for execution. The person waiting saw nine seconds, four in the queue.

**Tutor prompt**

> From this checkout run python3 examples/two-clocks/watch.py --quick .lab-runs/tutor locally, then verify its receipt with scripts/proof.py verify. Leave existing files intact. Ask me which test should fail before showing the patch. Help me explain the two clocks and what the Maestro release still cannot tell us. Do not contact a service.

[Research comparison and corrections](research.md) · [Evidence manifest](manifest.json) · [Decision for review](decision.json)
