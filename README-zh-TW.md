# dsh-origin-rvc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-origin-rvc-check` 是一款面向原產地證申領與關務人員的 DeepSeek Harness（DSH）純本機唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的原產地判定台帳，依據 `rules/origin-rvc-check.yaml`（`OR-001`–`OR-009`，版本 `2026.1`）逐行核對協定與產品聲明、扣減法區域價值成分（RVC）算術自洽、本機構配置的 RVC 門檻、料件原產國、適用協定原產地標準詞表、料件序號唯一性、品名佔位符及供應商聲明編號與有效期。

![dsh-origin-rvc-check 工具卡片截圖](docs/assets/dsh-origin-rvc-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
```

2. 在對話中使用隨包快速體驗範例（`samples/quickstart/input/OR-001-unsafe.json`）：

> 用自帶範例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

3. 於本機倉庫目錄離線複現預期結果：

```bash
node samples/quickstart/run.mjs --check
```

![快速上手執行截圖](docs/assets/quickstart.png)

## 核心能力

- **RVC 扣減法算術重算（`OR-002`）**：按 `(FOB − 非原產材料價值) ÷ FOB × 100`（容差 `0.5` 個百分點）逐行核對 RVC，缺數值時顯式進入 `skipped`。
- **表頭、原產國與料件完整性（`OR-001`、`OR-004`、`OR-006`、`OR-007`）**：檢查表頭協定與產品、料件原產國、料件序號唯一性與品名佔位符殘留。
- **供應商聲明核對（`OR-008`、`OR-009`）**：核對原產料件是否註明供應商聲明編號且有效期涵蓋申報日期。
- **按協定可配門檻與詞表（`OR-003`、`OR-005`）**：不硬編碼單一自貿協定，未配置時明確自報 `skipped`。
- **純本機可批量複核**：相容 `native` 與 `ptc` 模式，零連網、零改寫，並透過 `warnings` 回報解析提示。

## 工作原理

![dsh-origin-rvc-check 工作流程圖](docs/assets/dsh-origin-rvc-check-flow-v5-light.svg)

外掛註冊單一工具 `origin_rvc_check`，讀取 JSON/YAML 台帳並保留原始欄名，依 `rules/origin-rvc-check.yaml` 執行 `OR-001`–`OR-009`，回傳結構化 `issues`、`skipped` 與 `warnings`。

## 指令、工具與介面

| 工具名 | 作用 | 主要參數 |
| --- | --- | --- |
| `origin_rvc_check` | 對原產地判定台帳執行 `OR-001`–`OR-009` RVC 算術與申報口徑核對 | `file`、`material` |

完整參數與 9 條規則詳見 [docs/configuration.md](docs/configuration.md)。結果透過 DSH 工具卡片展示。

## 配置

全部 5 個外掛配置鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）皆可於 `cordis.yml` / profile patch 中調整；規則級參數（`OR-002` 公式與容差、`OR-003` 門檻、`OR-005` 詞表、`OR-007` 佔位符）位於 `rules/origin-rvc-check.yaml`。詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **權限聲明**：僅讀取使用者指定的本機台帳檔（`writes: []`、`network: false`、`external: []`），無連網、無遙測、不寫盤（見 [PRIVACY.md](PRIVACY.md)）。
- **合規邊界**：僅核對台帳自身算術自洽與申報完整性，不判定原產資格或優惠稅率適用；低於 RVC 門檻不排除透過完全獲得或稅則歸類改變（CTC）取得原產資格。
- **扣減法與累加法差異**：`OR-002` 預設扣減法；若適用協定採累加法，請調整 `expression` 或停用 `OR-002`。
- **嚴重級上限**：未附帶條約原文，全部規則封頂於 `warn` 或 `info`。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行方式**：純本機離線，支援 Windows / macOS / Linux

## 擴充與進階

- **按目標協定自訂規則庫**：複製 `rules/origin-rvc-check.yaml`，配置 `OR-003` `threshold`（如 `40`）與 `OR-005` `values`，經由 `rulesFile` 載入。
- **關務全鏈路協同**：可與 `dsh-customs-doc-check`、`dsh-hs-classify`、`dsh-lc-doc-check` 串接使用。

## FAQ

**未配置 RVC 門檻或原產地標準詞表時會靜默通過嗎？**
不會。`OR-003`（`threshold: 0`）與 `OR-005`（`values: []`）會明確記入 `skipped` 並說明原因。

**為何所有發現皆為 `warn` 或 `info` 而無 `error`？**
外掛不附帶各協定逐字條文，載入期強制 `derived-from-principle` 封頂 `warn`、`institutional-configuration` 封頂 `info`。

**支援整批目錄或整年台帳核對嗎？**
支援，大批量建議使用 `ptc` 模式以攤薄 schema 開銷。

## 生態與互操作

`dsh-origin-rvc-check` 屬於 PerryLink DeepSeek Harness 外掛家族，可與 `dsh-customs-doc-check`、`dsh-hs-classify`、`dsh-export-ctl-check` 組成關務合規工具鏈。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。詳見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)、[CHANGELOG.md](CHANGELOG.md)、[SECURITY.md](SECURITY.md) 與 [Apache-2.0](LICENSE)。
