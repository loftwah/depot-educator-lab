# Eight frames. One parked van.

A game artist sends a one-second loop to the editor. The PNG opens, the dimensions are right and the van refuses to move. What would you ask the build to check before sending the next one?

**For developers** — Decode the received sheet, hash each cell and compare the result across two CPU jobs. This particular loop needs eight distinct poses. Other animations can repeat a pose on purpose.

**For producers** — Step through the wheels and the meter. If the meter stays put through all eight steps, send the export back. A faster computer would deliver the same mistake sooner.

## Replay in two minutes

In a checkout of this repository, use a POSIX shell, Node v22.23.4 and a browser. No packages, accounts, external assets or keys. Allow a short-lived loopback listener.

```sh
cd examples/night-van
work=$(mktemp -d)
sh replay.sh "$work/take"
printf '%s\n' "$work/take/native/index.html"
```

Expect **HOLD 1** then **PASS 8**. Open the printed path, press Step four times and watch the roof rise while the tyres stay on the road. Play runs at eight frames a second. It starts paused. Open the two job.json files. Which stage took longer than painting the van?

1. Hint one. The jammed and working PNGs both measure 512 × 40. Count unique hashes.
2. Hint two. Look at the first argument to draw in build.mjs. Which pose does the jam switch select?
3. Recovery. The script reruns the same check without forcing every frame to zero. It keeps the rejected PNG and job record in jam. The approved example is in native. Compare it to the [reference](../../evidence/night-van/native.json). Eight different frames can still be eight wrong frames.

Now try changing the roof light colour in a separate copy of van.mjs. Predict which hashes should change. Keep the original build. Use a new destination for the edited run. A useful cache key includes both source hashes, the jam flag, Node version and platform. Never restore a failed sheet.

> Coach me through the night van. Stay local. Ask me to compare the two job records and predict what happens if I change the bright roof colour. Give one hint at a time. Wait until I have stepped through the output before accepting it.

### Optional Linux check

With Docker available and the exact public Node image already cached, run from the same source directory. Pulling the image separately requires network access. The script refuses an implicit download.

```sh
sh replay.sh "$work/pair" linux
```

Expect another PASS and a silent byte comparison. The pinned [image reference and command](replay.sh) start a fresh read-only container with external networking disabled. The job reads the two modules from a copy, writes to a separate box directory and exits. The shell records wall time around each successful command. Compare box/linux/job.json with native/job.json. If the encoder changes, compare the inflated rows and per-frame hashes before assuming an art change.

Use Node v22.23.4 in the source directory. The first shell rehearsal changed directories under a version manager and picked up v26.14.0. It failed before rendering. The script now resolves the executable before moving. A missing image or blocked loopback leaves the run incomplete. Keep the receipts and use a new output path after fixing the cause. Delete your scratch folder after review. Docker removes the container automatically. The preloaded image stays in your local cache.

## What took the time?

One [paired observation](../../evidence/night-van/comparison.txt) on Apple silicon at [4dc066a](https://github.com/loftwah/depot-educator-lab/tree/4dc066a2ef8da6c2d34a354df9ccbc3b2d447ee5/examples/night-van). Fresh processes, warm host and Docker engine, local image, no render cache, no scheduler. Times in milliseconds. Setup includes Node startup and receiver setup. Wall includes process exit and, for Linux, Docker invocation and teardown. Image provisioning and the preliminary jam exercise are outside the pair.

| Job | Setup | Draw | Encode | Loopback PUT | Check | Process to check | Wall |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Mac arm64](../../evidence/night-van/native.json) | 30.39 | 1.80 | 1.74 | 11.59 | 0.98 | 46.50 | 62 |
| [Linux arm64](../../evidence/night-van/linux.json) | 49.53 | 2.75 | 2.30 | 14.00 | 1.18 | 69.76 | 342 |

The receiver checks the bytes and writes a new file before the client gets HTTP 201. That local transfer took longer than drawing and encoding together. Put the preview next to the artist. Use the container when another machine needs to check the output. Two accepted sheets from three outputs including [the deliberate failure](../../evidence/night-van/jam.json). USD 0 in provider charges per accepted sheet. Electricity, hardware and people time were unpriced.

[Depot CI](https://depot.dev/docs/ci/overview) could run a workflow. The [archived run m19vt8dpgf](../../evidence/depot-trial-20261204.json) took nine seconds for a different Python proof, measured to whole seconds. It supplies no estimate for this renderer or its transfer costs. No hosted sprite job, paid comparison or production upload ran. Revisit only if a batch warrants an authorised trial with the same input hashes, queue, transfer, wall and invoice. No new service is needed here.

## Review record

[All eight poses](../../evidence/night-van/poses.png) show the meter moving and the wheels holding their line. Compare frame five in the same dark player with synthetic inputs on [phone before](../../evidence/night-van/jam390.png) and [after](../../evidence/night-van/native390.png), or [desktop before](../../evidence/night-van/jam1440.png) and [after](../../evidence/night-van/native1440.png). WebKit 390 × 844 touch and Chromium 1440 × 844 and 320 × 844 keyboard. One unique canvas capture became eight in each browser. Review the silent loop at game scale as well.

One independent technical replay from the supplied command reproduced both good files and the hold. The reviewer asked which stage failed. The wrapper now identifies validation before recovery. No human learner outcomes yet. Record reproductions over attempts, assistance and the learner's decision about where the next run belongs.

The van is original source art drawn by the rectangles in van.mjs for this lab. No external artwork, music, footage, fonts or likenesses. Use the included fixture for this exercise. Separate distribution needs an owner rights decision. No CACHE MISS materials or production plans are involved. Dean Lofts maintains this example. Repeat the checks when the art, runtime, encoder, runner, browser or reuse terms change.
