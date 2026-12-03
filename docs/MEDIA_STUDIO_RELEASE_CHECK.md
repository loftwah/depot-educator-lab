# A film has to survive the handoff

The producer has approved a cut. Before shipping the change, the engineer needs to know whether an exported project still opens with the original bytes and editable decisions. If the owner withdraws the preview, the public link has to stop serving it. Losing an original or leaving withdrawn footage visible matters far more than making a check green.

We exercised three existing checks on the public Media Studio source. They cover a private source-linked clip receipt, portable project export and restore, and published preview behaviour. The test harness uses synthetic data and does not call a render provider or publish media. This is a real project’s acceptance workload. [Pinned Media Studio source](https://github.com/loftwah/composer-media-studio/tree/89eab5925c7532ba9e8d3118369b074dfe7cce18) · [Local receipt](../evidence/media-studio-release-check-local.json)

## Can we shorten the wait without changing the test set?

All six local invocations passed the same **22 named tests**. The order alternated between one and three workers. Each invocation starts its own Node process. The frozen install was done once and sits outside the timing boundary.

| Pair | One worker | Three workers |
| --- | ---: | ---: |
| 1 | 1.22 s | 0.48 s |
| 2 | 1.14 s | 0.48 s |
| 3 | 1.13 s | 0.51 s |
| Median | **1.14 s** | **0.48 s** |

This is one macOS Arm host. The local change saved 0.66 seconds at the median in this sample. I would keep this check local today. A bigger suite, real hardware requirement, recurring queue pressure or measured operator burden could justify a hosted trial. The data here gives no hosted cost, queue or speed comparison.

## Replay the decision

From a disposable clone of the pinned source, use Node 26.14.0 and pnpm 12.19.0. Install with `pnpm install --frozen-lockfile`. Run the same command with one and three workers.

```sh
node --import ./tests/support/workers-runtime.mjs --test --test-concurrency=1 \
  --test-reporter=spec tests/footage-export-receipts.test.mjs \
  tests/portable-project.test.mjs tests/publication-derivatives.test.mjs
```

Retain the output and check the named test set. Capture an intentionally failing case separately if you make an authored exercise. Use a fresh checkout and a synthetic asset. Production publication, actual editing performance and physical device acceptance have their own checks.

## The film

Open on a producer receiving a portable project and trying to reopen it. Show the private clip receipt, exact original and withdrawal outcome as three visible release conditions. Then reveal both timers and the unchanged test set. The payoff is that the operator can make the right decision before comparing providers.

For a follow-on sharding film, qualify a larger existing verification lane. Measure setup, artifact transfer and the last completing shard separately. Keep the same tests and capture complete results before deciding whether Depot, GitHub Actions or an existing runner earns the work. [Test splitting #15](https://github.com/loftwah/depot-educator-lab/issues/15) · [Customer workload decisions](CUSTOMER_WORKLOADS.md)
