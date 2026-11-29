# Working-tree proof fixture

Synthetic teaching code, not a provider benchmark. From the repository root:

```sh
python3 scripts/proof.py job
python3 scripts/proof.py run
```

Run the tests directly without the harness:

```sh
cd examples/working-tree-proof
python3 -B -m unittest -v test_app.py
```

The regression confuses elapsed with execution time. Queue=8 seconds and execution=12 gives total=20. The harness proves the same test detects one uncommitted changed line. It does not prove a Depot run, cache benefit or speedup. [Capture/replay guide](../../docs/P0_PROOF.md).
