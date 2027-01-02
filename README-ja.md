# dsh-origin-rvc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・読み取り専用ローカルプラグイン
<!-- /automd:compat -->

## 概要

`dsh-origin-rvc-check` は原産地証明書申請および通関実務者向けの DeepSeek Harness（DSH）完全ローカル・読み取り専用検査プラグインです。JSON または YAML 形式の原産地判定台帳を読み込み、`rules/origin-rvc-check.yaml`（`OR-001`–`OR-009`、バージョン `2026.1`）に従って協定・製品ヘッダー、控除法 RVC 算術整合性、設定済み RVC 閾値、部材原産国、原産地基準語彙、部材連番の一意性、仮置き語句、およびサプライヤー宣言書番号・有効期限を行単位で検証します。

![dsh-origin-rvc-check ツールカード](docs/assets/dsh-origin-rvc-check-tool-card-2026-12-13.png)

## クイックスタート

1. DSH にプラグインをインストールして有効化します：

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
```

2. 同梱サンプル（`samples/quickstart/input/OR-001-unsafe.json`）で試します：

> 同梱サンプルでこのチェックを実行し、検出された件数と各重要度を教えてください。

3. リポジトリディレクトリでオフライン再現する場合：

```bash
node samples/quickstart/run.mjs --check
```

![クイックスタート](docs/assets/quickstart.png)

## 主な機能

- **控除法 RVC 再計算（`OR-002`）**：`(FOB − 非原産材料価額) ÷ FOB × 100`（許容差 `0.5` ポイント）で検証し、数値欠損時は `skipped` へ明示記録します。
- **ヘッダー・原産国・部材整合性（`OR-001`、`OR-004`、`OR-006`、`OR-007`）**：協定・製品宣言、原産国、部材連番の一意性および仮置き語句を点検します。
- **サプライヤー宣言チェック（`OR-008`、`OR-009`）**：原産部材の宣言書番号記載と有効期限が申告日をカバーしているか確認します。
- **FTA ごとに設定可能な閾値と基準（`OR-003`、`OR-005`）**：単一協定をハードコードせず、未設定時は `skipped` として報告します。
- **完全ローカル・バッチ対応**：`native` / `ptc` 両モード対応で外部通信・元ファイル改変ゼロ。

## 仕組み

![dsh-origin-rvc-check ワークフロー](docs/assets/dsh-origin-rvc-check-flow-v5-light.svg)

単一ツール `origin_rvc_check` が JSON/YAML 台帳を元列名のまま解析し、`rules/origin-rvc-check.yaml` に基づいて `OR-001`–`OR-009` を評価して `issues`、`skipped`、`warnings` を返却します。

## コマンド・ツール・UI

| ツール名 | 役割 | 主なパラメータ |
| --- | --- | --- |
| `origin_rvc_check` | 原産地判定台帳に対し `OR-001`–`OR-009` の RVC 算術・申告整合性を検査 | `file`、`material` |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。結果は DSH ツールカードに表示されます。

## 設定

5 つのプラグイン設定キー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）を `cordis.yml` / profile patch で指定でき、ルールパラメータ（`OR-002` 式・許容差、`OR-003` 閾値、`OR-005` 基準語彙、`OR-007` プレースホルダー）は `rules/origin-rvc-check.yaml` で管理します。詳細は [docs/configuration.md](docs/configuration.md) をご覧ください。

## セキュリティ境界・権限・既知の制限

- **権限宣言**：ユーザー指定のローカルファイルのみを読み取り（`writes: []`、`network: false`、`external: []`）、通信・テレメトリ・書き込みゼロ（[PRIVACY.md](PRIVACY.md)）。
- **実務境界**：台帳内の算術と記入漏れのみを検証し、原産資格や特恵税率適用の法的判定は行いません。RVC 未達でも完全生産品や関税分類変更（CTC）で満たす場合があります。
- **控除法と積上法**：`OR-002` は既定で控除法です。積上法協定では `expression` を変更するか `OR-002` を無効化してください。
- **重要度上限**：条約原文を同梱しないため、全ルールは `warn` または `info` 上限に制限されます。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **実行環境**：完全オフライン（Windows / macOS / Linux）

## 拡張と高度な使い方

- **対象 FTA 向けカスタマイズ**：`rules/origin-rvc-check.yaml` を複製して `OR-003` `threshold`（例：`40`）と `OR-005` `values` を設定し、`rulesFile` で読み込みます。
- **通関ワークフロー連携**：`dsh-customs-doc-check`、`dsh-hs-classify`、`dsh-lc-doc-check` と連携できます。

## FAQ

**RVC 閾値や原産地基準が未設定でも暗黙合格になりますか？**
いいえ。`OR-003`（`threshold: 0`）および `OR-005`（`values: []`）は理由付きで `skipped` に報告されます。

**なぜすべて `warn` または `info` で `error` がないのですか？**
条約原文を同梱しないため、読み込み時に `derived-from-principle` ≤ `warn`、`institutional-configuration` ≤ `info` へ制限しています。

**大量台帳のバッチ検証に対応していますか？**
はい。大量処理時は `ptc` モードの利用を推奨します。

## エコシステムと相互運用

PerryLink の DeepSeek Harness プラグイン群（Apache-2.0）に属し、`dsh-customs-doc-check`、`dsh-hs-classify`、`dsh-export-ctl-check` と連携します。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を実行します。詳細は [TROUBLESHOOTING.md](TROUBLESHOOTING.md)、[CHANGELOG.md](CHANGELOG.md)、[SECURITY.md](SECURITY.md)、[Apache-2.0](LICENSE) を参照してください。
