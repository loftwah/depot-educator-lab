# You paid for the cancelled job

A Linkarooie release engineer stopped a check halfway through. The next attempt passed. The team wants to know how much it spent to get that change through review. Which rows would you keep?

**For the manager** — In this exercise a pilot needs at least 20% faster median feedback and at most 10% more USD per verified change. Require the same checks and accepted bundle. Restore the incumbent on any breach. The fictional team has USD 900 for 400 changes each month. The pilot decision permits a proposal only.

**For the practitioner** — From this directory, open [fern.csv](fern.csv) and state both thresholds before running `python3 weigh.py fern`. Try predicting the median and cost first. Python 3.11+ on macOS or Linux, standard library only. No cloud account.

## Count both attempts

The [analytics exercise](../../academy/linkarooie) requires the profile count to survive duplicate delivery. Both lanes must return the agreed bundle for each PR and pass count+retry. Here the incumbent models a tuned GitHub workflow. The candidate models changing only the runner to Depot. Every CSV row, name, charge, receipt and expected bundle in this worksheet is **synthetic**. These are fictional USD invoices, with no tax, credits, plan fees or currency conversion. No vendor prices or real charges appear.

- Pair change, source, lock and cache. One cold, one warm and one dependency change per lane. Reject unmatched controls. Attempts are sequential with no unrecorded gaps or parallel work.
- For each PR, add queue through idle across every attempt until acceptance. Take the median of the three PR waits. All stages are in seconds. Billed seconds exclude the queue. A failed first attempt still adds 60 seconds of waiting, including 10 in the queue.
- Add compute, transfer and storage cents on every attempt. The compute line includes idle time. Divide by three unique accepted changes. Missing billing stops the recommendation. An accepted output ID here is a fixture label. Production needs an independently checked artifact digest.
- Estimate the monthly amount only at this mix. Ask Finance about the invoice and platform about setup and maintenance hours before comparing cash outlay. A shorter wait counts as saved labour only under a separate assumption about time the developer could actually use.

Run these from examples/trial-cost. Each new export keeps the decision and the input hash. Use another temporary directory to reset. Keep your first call for comparison.

```sh
work=$(mktemp -d)
for case in fern moss reed lark; do
  python3 weigh.py "$case" --export "$work/$case"
done
python3 -B -m unittest -v test_cost.py
python3 -B meter.py
```

> Coach me through fern.csv. Ask for both thresholds, a timing observation and a cost observation. Let me choose a pilot, keep the incumbent or gather evidence. Ask how I would reverse the decision. Give one hint at a time. Leave palm.csv untouched for my own attempt. Do not contact a provider or change a workflow.

**First hint.** Look at the attempt number on the warm pass. **Second hint.** Add the cancelled job to both clocks, but bill only the stages after its queue.

## Leave a recommendation

Try [palm.csv](palm.csv) unaided. Predict the decision, candidate median seconds and candidate cents per change. Set `choice`, `seconds` and `cents` to your answers and run the command below. Take the resulting decision.md to the reviewer. Explain the largest unknown and who needs to resolve it. A score of three records the answer only.

```sh
python3 weigh.py palm --answer "$choice" "$seconds" "$cents" --export "$work/palm"
```

<details>
<summary>Facilitator key and one-page decisions</summary>

| Exercise | Median wait | USD per verified PR | Decision |
| --- | --- | --- | --- |
| [Fern](../../evidence/trial-cost/fern/decision.md) | 600 → 450 s | 2.00 → 2.10 | Ask for a capped trial. Another 11 cents would put the cost over the limit. |
| [Moss](../../evidence/trial-cost/moss/decision.md) | 360 → 342 s | 2.00 → 2.40 | Keep the incumbent. USD 960 exceeds the monthly budget too. |
| [Reed](../../evidence/trial-cost/reed/decision.md) | Withheld | Missing | Get the last compute line from Finance. |
| [Lark](../../evidence/trial-cost/lark/decision.md) | Withheld | Withheld | Ask the engineer to restore retry coverage. |
| Palm | 600 → 470 s | 2.00 → 2.15 | Ask for a pilot. A charge over 2.20 per change would reverse it. |

A technical peer with only the raw Palm case, calculation rules and thresholds returned 3/3 on the first attempt. The distinction between wall and billed seconds was easy to miss. The recommendation now calls it out. Keep human scores and assistance separate. No human transfer rate is known.

</details>

## Stop the clock for real

[meter.py](meter.py) runs the same [four tests](../working-tree-proof/test_app.py) against three temporary inputs. A broken subtraction fails. A deliberately idle import triggers a warning at 400 ms and a stop request at 800 ms. The parent waits for its own single child to exit before restoring the original input. The idle period is deliberate. The process termination is real. No provider spend cap was exercised.

The [record](../../evidence/trial-cost/meter.json) from Python 3.13.14 on Mac arm64 shows exit 1, −9, 0. The 0.881 s of command wall time per verified change includes both unsuccessful attempts. USD 0 new provider spend. Host operating cost unknown. The clock excludes scratch setup and reading the report. If an overloaded host misses the normal run window, keep the failure and rerun on an idle machine. The harness checks cleanup. Delete only your own scratch exports after review.

## What would we recommend for Maestro?

Keep the existing release path. Collect a matched trial before recommending a provider. The [local receipt](../../evidence/composer-build-local.json) and [historical Depot record](../../evidence/depot-trial-20261204.json) share Composer f59f89b and the pnpm lock. [Reproduction commands and excluded stages](../../docs/COMPOSER_BUILD_COMPARISON.md) explain why the clocks differ.

| Recorded lane | Cold | Warm | Boundary |
| --- | ---: | ---: | --- |
| Mac arm64, 14 logical CPUs | 62.62 s | 44.87 s | Checkout through verified output |
| Local Linux arm64, 4 CPUs, 8 GiB | 65.93 s | 50.29 s | Same local boundary |
| Depot CI depot-ubuntu-24.04-arm-4 | 84 s | Unknown | Queue through completion, including five tests and tooling |
| GitHub Actions | Unknown | Unknown | The [repository runs endpoint](https://api.github.com/repos/loftwah/app-composer/actions/runs) returned zero runs on 24 December 2026 UTC |

One observation per populated cell. Cloudflare deploy and public checks sit outside these windows. A separate [119.730 s live change](../two-clocks) includes edit through verification. Charging its full duration to the build would wrongly include deployment.

The first three archived trial jobs, including a failed proof and retry, occupied 8 + 8 + 83 = 99 seconds between start and finish. A naive estimate at one minute per 60 execution seconds gives 1.65 minutes. The recorded period meter showed two sandbox minutes across the organisation. The 0.35 difference could include other activity, allocation weights or rounding. The meter cannot assign the difference to this build. The later check falls outside this observation. No invoice allocation means real USD per verified change is unknown. No extrapolation from the synthetic exercise.

Ask platform for matched runs with queue, cold and warm stores, changed dependencies, equivalent checks and returned artifacts. Ask Finance to map actual charges, idle and failed work to accepted changes. Ask the release owner to stop the trial if acceptance drifts. Dean Lofts maintains the worksheet. Recheck after a runner, rate, billing, release contract or cache change. [Source for this replay](https://github.com/loftwah/depot-educator-lab/tree/91ca3e8d0e3c2f015296966c9e817a5e2b99f674/examples/trial-cost).
