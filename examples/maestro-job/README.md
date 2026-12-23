# Green tests. Would you ship?

Run the [Linkarooie release check](../linkarooie-academy/CONTROLS.md) in a disposable Linux container. Hand another person the decision even after that computer disappears. The first job exits 1 although its tests passed. Find the evidence that kept the release on hold.

Maestro keeps its existing Cloudflare serving path. This local Node command owns execution. A developer or an agent with local terminal access can run it. No model or hosted account is required. No public API, cloud job, custom image or real promotion. Dean Lofts maintains the source exercise.

## Try it

Use a trusted checkout, Git, Node 22.23.4 and local Docker with a Unix socket. Tested on Apple silicon with OrbStack and Docker 29.8.2. Use a fresh checkout for each participant. The controller never pulls images. Prepare the pinned Node 22.23.4 Alpine image once.

```sh
docker pull node@sha256:0e1754758c2df4cfa3e68d59e2e1b7374bb7fd9ea6328eaaacf15cc934af8202
task=examples/maestro-job/job.cjs
node "$task" run 1 incident
```

Compare `suitePassed` and `decision`. Read `.lab-runs/job-1/decision.json`. Which revision passed the quality check? Which image did the reviewer approve?

```sh
node "$task" inspect 1
node "$task" run 2 rechecked
node "$task" inspect 2
```

The first packet has stale quality evidence and approval for a different image. The corrected packet earns a simulated staging release. Its rollback digest still points to the last good build. Compare the evidence with the [manual check](../linkarooie-academy/CONTROLS.md).

**Paste into your coding agent after setup**

> Use the prepared local image only. Run node examples/maestro-job/job.cjs run 1 incident, inspect 1, then run 2 rechecked through the same script. Return the two decisions, evidence for each and proof that both containers disappeared. If a key conflicts, stop and show the existing state. No pull, provider, deployment or credential access.

## Break the connection

```text
request → record identity → create → start → stream → capture → remove → export
                              ↳ inspect by label and ID ↗               ↳ retry locally
```

Run `node "$task" start 3 slow`. The client exits. Inspect 3 from a new terminal in the same directory, then finish 3. To cancel instead, run `node "$task" cancel 3` while the task is active. A slow job times out after five seconds. Each worker runs one task with half a CPU, 128 MiB, 24 processes, no network and three read-only source mounts.

Run a single operator at a time. Keys 1–99 identify attempts within the current directory. If a client disappears, inspect before doing anything else. The same key cannot start another job. Finish collects the existing job and removes its container. A created but unstarted job is discarded. An unknown result stays unknown. Check the same engine and label before deciding on another key. The unattended timeout stops execution. Reconnect to remove a stopped container.

Logs replay from the beginning, with a 64 KiB Docker log limit and 2 KiB retained per stream. Try `noisy` to see the truncation flag. After an export conflict, preserve the existing file elsewhere and finish again. The captured receipt supplies the bytes. Inspect the saved container ID with Docker after removal. It should be absent.

Keep job.json and decision.json together. Discard only your completed run directory after handoff. These files preserve evidence. A new task starts a new process. No live memory, snapshot restore or arbitrary image support. Local compute belongs to the operator. Hosted spend USD 0, local cost unmeasured.

## Evidence and maintenance

Run `node --test tests/maestro-job.test.cjs` after changes to the runtime, CLI, task or image. The initial timeout failed with Node as PID 1. Adding an init process made the deadline effective. The six local integration cases took nine seconds with a warm image. The independent replay returned hold and release in 349 and 301 ms and confirmed both containers absent. A separate forced client exit recovered the same container and its timeout after 5.31 seconds. These are technical observations. Human learning and hosted execution remain unmeasured.
