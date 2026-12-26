# Durability copy

Recorded 8 December 2026. GitHub `main` and the pushed tags are the code source of truth. A private recovery bundle also contains the delivered source, media, evidence and live identity outside the Mac.

- WSL: `/home/loftwah/archive/portfolio/depot-academy-20261208/depot-academy-backup-20261208.tar.gz`
- R2: `r2:loftwah-personal-data-archive/derived/portfolio/depot-academy-20261208/depot-academy-backup-20261208.tar.gz`
- SHA-256: `f76e5e31ad5cf97dd759dfca9f15511134e6bf2262e5538f22c8657c47f4218b`
- Size: 26,219,195 bytes

Both copies were read back and matched the same SHA-256.

Recovery refs:

- Composer: tag `depot-academy-20261208` → `e43e8b06`
- Depot Academy: tag `academy-release-20261208` → `2ad96bb`; live evidence on `main` at `93859d1`
- Depot field report: branch `preserve/depot-field-report-20261208` → `809f484`

The bundle contains:

- the exported Academy, article source and public media, charts, captions, transcript and downloadable data
- the release evidence, before/after captures and 13 live production screenshots
- a complete `git bundle` of Depot `main` and the release tag
- the live build identity, route results and an artifact hash manifest
- a `DELIVERY.md` with the exact commits, Worker version, URLs and recovery steps

The field report is also held in the separate `creation-workflow-20261208` private bundle. The ignored `taste/*/source.png` files are third-party reference material and are intentionally not published or bundled. Two old Composer stashes unrelated to this delivery remain local-only.
