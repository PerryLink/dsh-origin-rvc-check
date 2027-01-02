# Origin RVC Check (dsh-origin-rvc-check)

**Line-by-line audit for origin-determination ledgers: build-down RVC arithmetic, configurable FTA thresholds, country of origin, material sequence uniqueness, and supplier declaration validity** — an offline, read-only DeepSeek Harness plugin for customs and certificate-of-origin specialists.

## Why dsh-origin-rvc-check

- **Nine structured rules (`OR-001`–`OR-009`)**: Checks agreement/product headers, build-down RVC recalculation (`0.5` percentage point tolerance), configurable RVC thresholds (`OR-003`), country of origin, configurable origin-criterion vocabularies (`OR-005`), unique material sequence numbers, template placeholders, and supplier declaration IDs and validity dates.
- **No single-FTA lock-in**: Ships `OR-003` and `OR-005` unset (`skipped`) so you can tailor thresholds and criteria per treaty (RCEP, ACFTA, China–ROK, etc.) via `rulesFile`.
- **Offline, read-only & batch-ready**: Declares `network: false`, `writes: []`, and `external: []`, supporting both `native` and `ptc` execution modes locally.

## Ideal Use Cases

- Pre-application screening of JSON/YAML BOM and origin ledgers before requesting certificates of origin.
- Multi-FTA trade-compliance audits verifying RVC math and supplier declaration expiry windows across full-year ledgers.

## Quick Try

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
node samples/quickstart/run.mjs --check
```

Try this prompt right after install:

> Run this check with the bundled sample and tell me how many issues were found and their severity levels.

## Security & Scope

- Audits internal ledger arithmetic and completeness only; does not certify originating status or preferential tariff eligibility, and caps severities at `warn` or `info` without bundling verbatim treaty text.
- Compatible with DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) and Node.js `^24.22.3 || >=26.13.1`. Licensed under `Apache-2.0`.
