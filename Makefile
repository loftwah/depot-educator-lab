PYTHON ?= python3
RECEIPT ?= evidence/local-starter/receipt.json

.PHONY: check proof verify-receipt manifest blind-review job help
help:
	@$(PYTHON) -c 'print("make check | proof | job | verify-receipt RECEIPT=path | manifest | blind-review")'
check:
	$(PYTHON) -B -m unittest discover -s tests -v
	$(PYTHON) scripts/manifest.py validate templates/episode-manifest.json
	$(PYTHON) scripts/blind_review.py templates/blind-review.json
proof:
	$(PYTHON) scripts/proof.py run
job:
	$(PYTHON) scripts/proof.py job
verify-receipt:
	$(PYTHON) scripts/proof.py verify $(RECEIPT)
manifest:
	$(PYTHON) scripts/manifest.py validate templates/episode-manifest.json
blind-review:
	$(PYTHON) scripts/blind_review.py templates/blind-review.json
