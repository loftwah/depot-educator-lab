# The tag moved

**Release manager** · The label changed twice. Find the image that actually ran, the two refused attempts and the copy that can bring the desk back.

**Developer** · Build the [Linkarooie release desk](../linkarooie-academy/desk/) for Linux Arm64 and AMD64. Check the same interface and bytes on both, promote the tested image and return to the original without rebuilding.

Use a trusted local Docker engine with the containerd image store, Buildx, a POSIX shell, Python 3.11+, Git and Go. Both Linux architectures must run on your engine. The first run can download the pinned public registry image. The registry and services use temporary loopback ports. Do not use a remote Docker context or a shared host.

```sh
python3 examples/dispatch-image/rehearsal.py --inspect
```

Open the printed URL. In the first call, ask whether a job exists. In the next, check for a free runner. Save both answers. Return to the terminal and press Enter to roll back. Omit `--inspect` for an unattended rehearsal. Use the printed evidence directory for the independent check.

```sh
python3 examples/dispatch-image/inspect_release.py /path/to/printed/directory
```

## Read the receipt

```text
source + input hashes + slot → two Go executables → OCI index
                                                  ├─ linux/arm64 → manifest → config + layers
                                                  └─ linux/amd64 → manifest → config + layers
registry release tag       → stable → candidate → stable
runtime probe              → /release + every desk asset + missing page
```

1. Find the host and engine in release.json. Go cross-compiles the native server and standard library for each architecture. The scratch image has no OS packages or shell. A compiled target can still be wrong for the machine. The first 503 shows the running CPU contract disagreeing with the requested platform. No crash or kernel rejection is simulated.
2. Choose the manifest for your engine. The index covers both platforms. The tag points to an index but can move. Compare the observed engine ID with the chosen manifest or its config, depending on the engine. Then compare the running version and HTML hash. An Ubuntu container does not prove a macOS or Windows installer.
3. Find the second 503. A runtime setting made the candidate unhealthy. The release tag stayed on the original. The healthy staging and promoted containers use the same digest. Changing a layer or repacking an image requires fresh validation. No persistent data or database migrations are involved. Restoring an image would not undo a schema or data change.
4. Compare the build, push and pull commands and probe intervals separately. The translated runtime includes start and network overhead. This exercise cannot isolate translation cost or predict native performance on the other CPU. The inspection pause counts towards elapsed time.
5. Inspect the three denied operations. Separate disposable grants protect the workshop’s HTTP manifest gateway. One allows promotion, another allows reads. A revoked read returns 403 before the request reaches the registry. The loopback registry itself uses no authentication. Do not expose it or treat the gateway exercise as hosted access control.

The script retains both archives, their source inputs and receipt even after removing the labelled containers and image references. Check both archives before retiring any recovery copy. If interrupted, inspect containers carrying the exact workshop label from the receipt and remove only those resources. The registry image and local build cache may remain. No hosted registry or measured invoice is involved.

[Depot Registry](https://depot.dev/docs/registry/overview), checked 2026/12/24 Melbourne and 2026/12/23 UTC, lists Standard transfers at no charge, Fast outbound at USD 0.10 per GB and storage beyond plan allowances at USD 0.20 per GB per month. Confirm current terms, retention windows, shared cache usage and destination storage and egress before copying. The [earlier trial](../../evidence/enterprise-depot-trial-20261204.json) included an inspected multiarchitecture index. This local experiment runs a different application.

**Agent prompt** · Use the two retained archives and release.json. Verify both platforms, then identify the exact staging, promotion and rollback digests. Report any mismatch, distinguish native from translated execution and leave registry, tags and accounts untouched.
