PYTHON ?= python3
RECEIPT ?= evidence/local-starter/receipt.json
BENCHMARK_CSV ?= examples/enterprise-delivery/benchmark-synthetic.csv

.PHONY: academy-public check proof verify-receipt manifest blind-review job enterprise enterprise-benchmark docker-cache help
help:
	@$(PYTHON) -c 'print("make check | proof | job | enterprise | enterprise-benchmark BENCHMARK_CSV=path | verify-receipt RECEIPT=path | manifest | blind-review | docker-cache | checkpoint-replay | cache-replay")'
check:
	$(PYTHON) -B -m unittest discover -s tests -v
	$(PYTHON) scripts/manifest.py validate templates/episode-manifest.json
	$(PYTHON) scripts/blind_review.py templates/blind-review.json
proof:
	$(PYTHON) scripts/proof.py run
job:
	$(PYTHON) scripts/proof.py job
enterprise:
	$(PYTHON) examples/enterprise-delivery/rehearse.py
enterprise-benchmark:
	$(PYTHON) examples/enterprise-delivery/benchmark.py "$(BENCHMARK_CSV)"
verify-receipt:
	$(PYTHON) scripts/proof.py verify $(RECEIPT)
manifest:
	$(PYTHON) scripts/manifest.py validate templates/episode-manifest.json
blind-review:
	$(PYTHON) scripts/blind_review.py templates/blind-review.json
docker-cache:
	$(PYTHON) examples/docker-cache/replay.py

ACADEMY_EXPORT ?= maestro-academy.zip
academy-public:
	$(PYTHON) -B scripts/export_maestro_academy.py "$(ACADEMY_EXPORT)"

.PHONY: checkpoint-replay
checkpoint-replay:
	$(PYTHON) -B examples/workerd-failover/cli/replay.py

.PHONY: cache-replay
cache-replay:
	$(PYTHON) -B examples/task-cache/replay.py $(if $(SECOND_NODE),--second-node "$(SECOND_NODE)")
