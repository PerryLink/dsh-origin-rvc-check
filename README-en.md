# dsh-origin-rvc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,744** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-origin-rvc-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-origin-rvc-check` is an offline, local read-only DeepSeek Harness (DSH) plugin for customs compliance and certificate-of-origin specialists. It reads a JSON or YAML origin-determination ledger (agreement and product header plus per-material rows) and evaluates rules `OR-001` through `OR-009` in `rules/origin-rvc-check.yaml` (`2026.1`) covering agreement/product declarations, build-down Regional Value Content (RVC) arithmetic, configurable RVC thresholds, country-of-origin completeness, applicable origin-criterion vocabularies, material sequence uniqueness, placeholder detection, and supplier declaration IDs and validity windows.

> **FTA Treaty Notice**: RVC thresholds, calculation methods (build-down vs. build-up), and origin criteria are defined by each Free Trade Agreement (such as RCEP, ACFTA, or China–ROK FTA). This plugin does not bundle verbatim treaty text, caps severities at `warn` or `info`, defaults `OR-002` to the build-down formula, and ships `OR-003` (RVC threshold) and `OR-005` (origin-criterion vocabulary) unset (`skipped`) until configured for your applicable agreement.

![dsh-origin-rvc-check tool card screenshot](docs/assets/dsh-origin-rvc-check-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DSH:

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/OR-001-unsafe.json`)*


2. Run the bundled quickstart sample (`samples/quickstart/input/OR-001-unsafe.json`) in chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. To reproduce the expected output offline from the repository directory:

```bash
node samples/quickstart/run.mjs --check
```

Sample inputs live in `samples/quickstart/input/` and expected results in `samples/quickstart/expected/result.json`.

![Quickstart screenshot](docs/assets/quickstart.png)

## Core Capabilities

- **Build-down RVC recalculation (`OR-002`)**: Verifies reported RVC against `(FOB - Non-Originating Value) / FOB * 100` (tolerance `0.5` percentage points) with header fallback for `fob` and net value; skips transparently when numeric inputs are missing.
- **Header, origin & material integrity (`OR-001`, `OR-004`, `OR-006`, `OR-007`)**: Checks that `agreement` and `product` are declared, every material row lists a country of origin, material sequence numbers are unique (ignoring whitespace to prevent double counting), and product descriptions contain no template placeholders (`TBD`, `XXX`, `【待填】`, etc.).
- **Supplier declaration checks (`OR-008`, `OR-009`)**: Confirms originating materials cite a supplier declaration ID and that declaration validity covers the declaration date.
- **Agreement-configurable thresholds & criteria (`OR-003`, `OR-005`)**: Avoids hardcoding any single FTA's RVC threshold or criterion list; unconfigured rules explicitly report under `skipped`.
- **Local & batch-friendly**: Works in both `native` and `ptc` modes with zero network access, zero source edits, and transparent parse `warnings`.

## How It Works

![dsh-origin-rvc-check workflow diagram](docs/assets/dsh-origin-rvc-check-flow-v5-light.svg)

The plugin registers a single tool, `origin_rvc_check`. It parses a JSON or YAML origin ledger while preserving original column headers for accurate locators, evaluates `OR-001`–`OR-009` from `rules/origin-rvc-check.yaml`, and outputs structured `issues`, `skipped` entries with reasons, and parse `warnings`.

## Commands, Tools & UI

| Tool | Purpose | Key Parameters |
|---|---|---|
| `origin_rvc_check` | Run `OR-001`–`OR-009` RVC arithmetic and origin-ledger consistency checks | `file`, `material` |

See [docs/configuration.md](docs/configuration.md) for all plugin keys, the 9-rule table, rule parameters, and ledger examples. The plugin renders through standard DSH tool cards without adding custom UI panels or slash commands.

## Configuration

All 5 plugin keys (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) can be set in `cordis.yml` / profile patches. Rule-level parameters (`OR-002` expression/tolerance, `OR-003` threshold, `OR-005` criterion vocabulary, `OR-007` placeholder terms) live in `rules/origin-rvc-check.yaml`. See [docs/configuration.md](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Reads only user-specified local ledger files (`writes: []`, `network: false`, `external: []`). Makes no network requests, sends no telemetry, writes nothing to disk, and keeps all data local (see [PRIVACY.md](PRIVACY.md)).
- **Customs & compliance boundary**: Checks internal ledger arithmetic and completeness only; it does not certify originating status, preferential tariff eligibility, or supplier declaration validity. Falling below an RVC threshold does not rule out qualifying via Wholly Obtained (WO) or Change in Tariff Classification (CTC).
- **Build-down vs. build-up**: `OR-002` assumes the build-down formula by default; for build-up agreements, customize `expression` or disable `OR-002`.
- **Severity caps**: Because verbatim treaty clauses are not bundled, all rules are capped at `warn` or `info` at load time.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Manager**: `pnpm@11.28.5`
- **Runtime**: Fully offline local execution on Windows, macOS, and Linux

## Extensions & Advanced Usage

- **Tailor to a specific FTA**: Copy `rules/origin-rvc-check.yaml`, set `threshold` (e.g., `40`) for `OR-003` and `values` (e.g., `[WO, CTC, RVC, PSR]`) for `OR-005`, then load via `rulesFile`.
- **End-to-end customs workflow**: Combine with [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check), [dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify), and [dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check) for pre-shipment customs and trade-finance self-checks.

## FAQ

**Q: Do unconfigured RVC thresholds or criterion lists silently pass?**
A: No. `OR-003` (`threshold: 0`) and `OR-005` (`values: []`) explicitly report under `skipped` with reasons until configured.

**Q: Why are all findings `warn` or `info` with no `error` level?**
A: The plugin does not bundle verbatim FTA treaty text and enforces load-time severity caps (`derived-from-principle` ≤ `warn`, `institutional-configuration` ≤ `info`), leaving final determinations to customs reviewers.

**Q: Can it batch-check an entire directory or full-year ledger?**
A: Yes. It supports both `native` and `ptc` modes (`ptc` is recommended for large batch runs) and executes entirely locally without network dependencies.

## Ecosystem & Interoperability

`dsh-origin-rvc-check` is part of the PerryLink DeepSeek Harness plugin family (99 Apache-2.0 plugins) and complements customs plugins such as [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check), [dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify), and [dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check). See the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), and [SECURITY.md](SECURITY.md) for more details. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
