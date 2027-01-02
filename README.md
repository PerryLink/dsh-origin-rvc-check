# dsh-origin-rvc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,744**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-origin-rvc-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-origin-rvc-check` 是一款面向原产地证申领与关务人员的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的原产地判定台账（协定与产品表头加每种料件一行），依据版本化规则库 `rules/origin-rvc-check.yaml`（`OR-001`–`OR-009`，版本 `2026.1`）逐行核对协定与产品声明、扣减法区域价值成分（RVC）算术自洽、本机构配置的 RVC 门槛、料件原产国、适用协定原产地标准词表、料件序号唯一性、品名占位符残留及供应商声明编号与有效期，输出精确到行与栏的复核差异清单。

> **协定条约边界提示**：各自由贸易协定（如 RCEP、中国—东盟、中国—韩国等）的 RVC 门槛、计算口径（扣减法 / 累加法）与原产地标准均由具体条约文本决定。本插件不附带条约原文，规则严重级封顶 `warn` 或 `info`；`OR-002` 默认按扣减法重算，`OR-003`（RVC 门槛）与 `OR-005`（原产地标准词表）出厂留空并默认归入 `skipped`，使用前请按适用协定配置。

![dsh-origin-rvc-check 工具卡片截图](docs/assets/dsh-origin-rvc-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
```

2. 在对话中使用随包快速体验样例（`samples/quickstart/input/OR-001-unsafe.json`）：

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. 如需在本地仓库目录离线复现预期结果，可执行：

```bash
node samples/quickstart/run.mjs --check
```

样例输入位于 `samples/quickstart/input/`，期望结果见 `samples/quickstart/expected/result.json`。

![快速上手运行截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **RVC 扣减法算术重算（`OR-002`）**：按 `(FOB − 非原产材料价值) ÷ FOB × 100`（容差 `0.5` 个百分点）逐行核对填报的 RVC，支持表头 `fob` 与净价值自动回退读取；缺数值时进入 `skipped`。
- **表头、原产国与料件完整性核对（`OR-001`、`OR-004`、`OR-006`、`OR-007`）**：检查表头是否声明协定与产品、每条料件是否填写原产国、料件序号是否唯一（忽略空白字符，防止非原产材料价值重复计入），以及品名栏是否残留 `【待填】`、`TBD`、`XXX` 等占位符。
- **供应商声明核对（`OR-008`、`OR-009`）**：核对记为原产的料件是否注明供应商声明编号，且声明有效期是否覆盖申报日期。
- **按协定可配门槛与词表（`OR-003`、`OR-005`）**：不硬编码单一协定的 RVC 门槛或原产地标准词表，未配置时自报 `skipped`，配置后精确比对。
- **纯本地可批量复核**：兼容 `native` 与 `ptc` 调用模式，不联网、不改写原件，并附带 `warnings` 上报解析期提示。

## 工作原理

![dsh-origin-rvc-check 工作流程图](docs/assets/dsh-origin-rvc-check-flow-v5-light.svg)

插件注册单个工具 `origin_rvc_check`。调用时读取 JSON/YAML 原产地判定台账，保留原始列名用于精准定位，按 `rules/origin-rvc-check.yaml` 逐条执行 `OR-001`–`OR-009`，返回结构化 `issues`（含行号、列名、发现值与预期说明）、`skipped` 清单与 `warnings`。

## 命令、工具与界面

| 工具名 | 作用 | 主要参数 |
|---|---|---|
| `origin_rvc_check` | 对原产地判定台账执行 `OR-001`–`OR-009` RVC 算术与申报口径核对 | `file`、`material` |

完整插件配置键、9 条规则明细、规则级参数及台账格式示例详见 [docs/configuration.md](docs/configuration.md)。插件不新增独立面板或斜杠命令，结果通过 DSH 工具卡片展示。

## 配置

全部 5 个插件配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）均可在 `cordis.yml` / profile patch 中调整；规则级参数（`OR-002` 计算公式与容差、`OR-003` RVC 门槛、`OR-005` 原产地标准词表、`OR-007` 占位符词表）保存在 `rules/origin-rvc-check.yaml` 中。详见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **权限声明**：仅读取用户指定的本地台账文件（`writes: []`、`network: false`、`external: []`），不联网、不带遥测、不写盘，数据仅存于本地与 DSH 宿主会话存储（详见 [PRIVACY.md](PRIVACY.md)）。
- **合规与关务边界**：插件仅核对台账自身的算术自洽与申报完整性，不判定货物是否具备原产资格、是否适用优惠税率或原产地声明是否有效；低于配置 RVC 门槛仅表示未满足 RVC 路径，不排除货物通过完全获得或税则归类改变（CTC）取得原产资格。
- **扣减法与累加法差异**：`OR-002` 默认按扣减法重算；如适用协定采用累加法，需调整 `expression` 或将 `OR-002` 加入 `disabledRules`。
- **引文与严重级上限**：因未附带各协定逐字条文，所有规则均维持在 `warn` 或 `info` 级别，绝不伪造条文引文。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`
- **运行方式**：纯本地离线，支持 Windows / macOS / Linux

## 扩展与进阶

- **按目标协定定制规则库**：复制 `rules/origin-rvc-check.yaml`，为 `OR-003` 设置适用协定与税则行的 `threshold`（如 `40`）、为 `OR-005` 填入 `values`（如 `[完全获得, CTC, RVC, 特定加工工序]`），通过 `rulesFile` 加载。
- **关务全链路协同**：可与 [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)、[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)、[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check) 串联，覆盖报关单证、归类、信用证与原产地 RVC 核对。

## FAQ

**Q：没配 RVC 门槛或原产地标准词表时，相关规则会静默通过吗？**
A：不会。`OR-003`（`threshold: 0`）与 `OR-005`（`values: []`）默认进入 `skipped` 并写明原因，绝不把未执行当作通过。

**Q：为什么所有发现都是 `warn` 或 `info`，没有 `error`？**
A：本插件不附带各自由贸易协定逐字条文，加载期强制 `derived-from-principle` 封顶 `warn`、`institutional-configuration` 封顶 `info`，全部差异均交由关务复核人员人工裁定。

**Q：支持批量核对整个目录或整年台账吗？**
A：支持。工具兼容 `native` 与 `ptc` 模式，批量核对建议使用 `ptc` 以摊薄 schema 开销，全程本地执行无网络依赖。

## 生态与互操作

`dsh-origin-rvc-check` 属于 PerryLink DeepSeek Harness 插件家族（99 个 Apache-2.0 插件），可与 [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)、[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)、[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check) 组成关务合规核对工具链。完整家族目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。问题排查见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，变更记录见 [CHANGELOG.md](CHANGELOG.md)，安全披露见 [SECURITY.md](SECURITY.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
