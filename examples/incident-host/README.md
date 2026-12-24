# Which 200 proves you can recover?

Maestro's incident card is already public. The team wants a read-only copy on a small Linux server. You can build on that server or give it an image to pull. If the new configuration fails, two green responses tell different stories.

**For the operator** — Keep the current service until a fresh process serves the expected bytes. A response from the old copy says nothing about restarting it.

**For the developer** — Open [the reader](index.html) from the checkout, choose [normal.json](../../evidence/incident-host/normal.json) and inspect all three results. Try [reverse.json](../../evidence/incident-host/reverse.json). Predict which part of the job occupies the serving VM before you look at CPU. This part works offline. The reader checks consistency, not authenticity.

## Run a matched pair

Use Apple silicon, local OrbStack Docker with the default local context, Go 1.26.1 on PATH, Python 3.13, curl and Git. This is a single-host, two-OS rehearsal. The existing Linux VM acts as the self-hosted server. Use a trusted local engine with no other registry users. No VPS account, public listener, registry credentials, paid build service or Cloudflare write. The first run downloads the two pinned public tool images. Both runs need public read access to the Maestro page and release identity.

```sh
work=$(mktemp -d)
python3.13 examples/incident-host/compare.py "$work/first" --pull
python3.13 examples/incident-host/compare.py "$work/second" --reverse
```

Run from the checkout root. Open either resulting receipt.json in the reader. Expect two identical digest references per pair and **Staged 503, last good 200, restored 200**. Only the loopback registry address and repository vary between pairs when inputs stay fixed. Keep timing and machine variation in mind.

> Help me inspect one incident mirror receipt. Ask which image reached the Linux VM, which process served the second response and what the last request proves. Wait for my decision before revealing any hints. Use local evidence only. Do not deploy anything.

**First hint** — Separate the first and second 200 by the process that returned them. **Second hint** — Read retained and rollback. Look for another start of the accepted digest after the failed candidate.

## What ran

1. Verify the [public build](https://composer.loftwah.com/build.json) on both sides of fetching [the incident card](https://composer.loftwah.com/resources/v1/incident.md). The recorded source is [5a97d674](https://github.com/loftwah/app-composer/blob/5a97d67404f81fe2df734b88cb201478019459d7/public/resources/v1/incident.md). A changed application revision yields a new mirror digest. Changed document bytes stop the trial for review. No private service data travels.
2. Compile the same [Go service](../dispatch-image/main.go) twice, first in the VM with networking off, then on the Mac targeting Linux arm64. Reverse the order for the second pair. Use two build workers and a fresh compiler cache each time. The VM and Mac still share physical resources.
3. Package on the Mac in both cases. The [Dockerfile](../dispatch-image/Dockerfile) describes the scratch layout. [compare.py](compare.py) writes that layer directly, adds architecture and readiness environment fields, then pushes the layer, config and manifest to a temporary registry. No Docker build or compiler runs on the serving VM in the off-VM job. Compare the engine's observed container starts with the command trace in your own receipt. The first Go container measures aggregate CPU, the next runs the registry image, and one additional Go container compiles the on-VM job. Only that job receives source. The runtime has just the server and card. The registry sees only public artifacts.
4. Pull by digest, run read-only as UID 65532, verify revision and architecture on /release, then compare every byte of the card at its original path. Release the first service and its image reference before repeating with the other compiler. A mismatched image stops the comparison.
5. Change only the readiness setting in a new image. It returns 503 in staging. The old copy still answers. Start a fresh copy of the last good digest and compare the card again. No traffic switch, database or schema rollback is simulated. A third-party runtime needs its own routing test.

## Two passes with the same image

[Normal order](../../evidence/incident-host/normal.json) and [reverse order](../../evidence/incident-host/reverse.json) from [f2a6463](https://github.com/loftwah/depot-educator-lab/tree/f2a646342cf5cba41d896e0715ed8a848ea56cbd/examples/incident-host). Seconds from compilation through checked content, excluding public read, registry startup and cleanup. Push, pull and probing happen locally. The second lane may reuse registry contents. VM busy is the share of Linux CPU ticks outside idle and I/O wait across the whole guest. Other processes count.

| Order | Compiler | Compile | Pack | Push | Pull through verification | Total | VM busy |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First | Linux VM | 7.411 | .014 | .085 | .362 | 7.872 | 13.22% |
| Second | Mac | 7.198 | .011 | .123 | .408 | 7.739 | 0.64% |
| First | Mac | 7.166 | .011 | .119 | .385 | 7.681 | 0.61% |
| Second | Linux VM | 8.752 | .015 | .164 | .396 | 9.326 | 13.01% |

The first pair saved about 0.13 seconds. The larger difference was where the work landed. There is no evidence that the public page became faster. Keep Maestro's public route on Cloudflare. If you operate a separate copy, prefer the prebuilt digest to protect serving capacity. That operator owns the host, TLS, pull credentials, registry retention, patches, monitoring and fallback. Keep runtime secrets outside the image, grant only pull access and expose only the intended application port through a proxy. This exercise binds random loopback ports to 5000 for the registry and 8080 for the mirror. It only mirrors the static card.

## Recovery and review

A [technical peer](../../evidence/incident-host/peer.json) reproduced the matched image and 503/200/200 sequence. The earlier script asserted the middle 200 without retaining its body. Feedback led to the explicit retained field and the new reader question. The older receipt now stops at review. The first public request with the Python default client returned 403. The recorded commands use the ordinary public curl route. No human learning result or adoption estimate.

Same reader [3e29972](https://github.com/loftwah/depot-educator-lab/tree/3e29972dc9edd16d597ba811ef029b2982b1a30b/examples/incident-host), dark theme, altered restored digest then original receipt. WebKit touch 390 × 844 [held](../../evidence/incident-host/390invalid.png) and [recovered](../../evidence/incident-host/390Restored.png). Chromium keyboard 1440 × 900 [held](../../evidence/incident-host/1440invalid.png) and [recovered](../../evidence/incident-host/1440Restored.png). Also checked at 320 × 700. Public JSON omits local command arguments and temporary paths.

If interrupted, inspect resources with the workshop label for this run. Stop only its containers, then remove only its image references. The normal run retires both, the scratch folder and temporary registry. Keep local evidence until reviewed. The two tool images remain cached unless you remove them separately. New provider spend USD 0. Hardware, power and existing service costs unknown. No retained billable resource created. No hosted VPS, external build or cloud failover claim. Dean Lofts maintains this source exercise. Recheck after any card, server, toolchain, registry or VM change.
