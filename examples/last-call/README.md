# Six green lights

**Release call** · Seven jobs checked the radio editor. Six passed. Find the last report before you hand the file to the producer.

**Developer replay** · From the repository root, run the comparison on a trusted machine with Python 3.11+, Node 22+ and a POSIX shell. Each invocation writes a fresh temporary directory. No package install or account is needed.

```sh
sh examples/last-call/compare.sh
```

Open `index.html` in the printed directory. Follow **Find the seventh**. The failed job reports eight bytes where the five samples need ten. Compare its JUnit XML with the one-job recovery. Both run the same assertion. Each job sends its XML to a short-lived loopback collector, including on failure. Look for HTTP 201 in the receipt. The comparison script expects one specific failure and checks it separately. To get the actual red exit and restore the source in a fresh run, use these commands one at a time.

```sh
out=$(mktemp -d)
python3 examples/last-call/run.py "$out/fail" --shards 7 --broken
python3 examples/last-call/run.py "$out/repair"
diff -u "$out/fail/splice.js" "$out/repair/splice.js"
```

The fault changes the declared payload length by one sample. The assembler accepts an ordered list of mono PCM clips at one shared rate and returns the WAV, samples and caption offsets. Try a different order in `fixture.cjs`. Check that the first cue starts at zero and the source samples survive unchanged. No show recordings are included.

## Find the smallest plan

Choose the fewest jobs meeting the displayed deadline, set 20 ms above the observed four-job run. Check summed worker time too. The case names come from `node examples/last-call/fixture.cjs --list`. Equal counts are the fallback. With complete timings the longest remaining test goes to the lightest group. Rename one check to see the fallback, then repeat with the new history. Compare two jobs against three and seven on one machine. For a separate illustrative machine-size calculation use `python3 examples/ci-decisions/replay.py size`.

These checks include deliberate delays. Queue starts at local dispatch. Setup copies inputs. Runtime includes Node startup. Report time includes transfer and validation. Wall time also includes discovery and receiver setup and shutdown. Each plan runs once with no retries. No hosted performance or billing follows from this exercise. Remove only your own temporary runs after review.

With Vitest 5.1.2 already installed, set VITEST to its absolute executable path and run `sh examples/last-call/vitest.sh`. That separate check uses two native shards, compares the complete name set and omits the delays.

**Agent prompt** · Run the local comparison above. Name the failed check, verify every report arrived and show me which passing plan meets the deadline with the fewest jobs. Compare its summed time with the fastest plan. Keep the original reports. Do not use hosted compute.

[Try the next shift](SHIFT.md) when the original repository disappears.
