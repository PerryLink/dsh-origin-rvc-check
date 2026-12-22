# dsh-origin-rvc-check 配置与规则参考

本文档汇总 `dsh-origin-rvc-check` 的插件配置键、规则级参数、9 条内置规则明细、协定口径说明及台账格式契约。

## 插件配置键（`src/config.ts`）

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/origin-rvc-check.yaml` | 规则库文件路径（相对插件包根目录）；替换即可切换规则集 |
| `disabledRules` | `string[]` | `[]` | 要停用的规则 ID 列表；停用规则会列入 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注（如适用协定实施细则） |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

## 内置规则清单（`rules/origin-rvc-check.yaml`，版本 `2026.1`）

本规则库未附带各自由贸易协定原产地规则逐字原文，因此所有规则均标记为 `derived-from-principle`（严重级封顶 `warn`）或 `institutional-configuration`（严重级封顶 `info`）。

| 规则 ID | 核对内容 | 严重级 | 依据类型 |
|---|---|---|---|
| `OR-001` | 表头已声明协定（`agreement`）与产品（`product`） | `warn` | `derived-from-principle` |
| `OR-002` | RVC 符合扣减法定义式 `(FOB − 非原产材料价值) ÷ FOB × 100`（容差 `0.5` 个百分点） | `warn` | `derived-from-principle` |
| `OR-003` | RVC 达到本机构按协定配置的门槛（出厂 `threshold: 0`，默认进 `skipped`） | `info` | `institutional-configuration` |
| `OR-004` | 每条料件填写原产国 | `warn` | `derived-from-principle` |
| `OR-005` | 原产地标准取自适用协定词表（出厂 `values` 为空，默认进 `skipped`） | `info` | `institutional-configuration` |
| `OR-006` | 料件序号在表内唯一（忽略空白字符） | `warn` | `derived-from-principle` |
| `OR-007` | 品名栏不含未替换占位符（如 `【`、`】`、`{{`、`}}`、`XXX`、`待填`、`TBD`、`示例` 等） | `warn` | `derived-from-principle` |
| `OR-008` | 记为原产的料件注明供应商声明编号 | `warn` | `derived-from-principle` |
| `OR-009` | 供应商声明有效期覆盖申报日期 | `warn` | `derived-from-principle` |

### 常用规则级参数

- **`OR-002` (`expression` / `tolerance`)**：默认扣减法 `percent` 作用于 `[netValue, fob]`，容差 `0.5` 个百分点；如适用协定采用累加法，请修改 `expression` 或停用本条。支持表头 `fob` 回退。
- **`OR-003` (`threshold`)**：适用协定与税则行的 RVC 门槛（如 `40`）；`0` 表示未配置并进入 `skipped`。
- **`OR-005` (`values`)**：适用协定的原产地标准词表（如 `[完全获得, CTC, RVC, 特定加工工序]`）；留空时不核对。
- **`OR-007` (`terms`)**：占位符敏感词列表，可按本机构模板扩展。

## 台账格式（JSON / YAML）

列名匹配忽略大小写、空格、下划线与连字符，保留原始列名用于定位；表头数值（如 `fob`）可由行级算术检查自动回退读取。

```yaml
agreement: RCEP
agreementVersion: 2022 年生效文本
exporter: 某某出口有限公司
product: 某型电子元件
fob: '400'
currency: USD
rows:
  - { 序号: '1', 商品编号: '8541400000', 品名: 某型电子元件, 原产国: 日本,
      非原产材料价值: '180', 净价值: '220', 区域价值成分: '55.00', 原产地标准: RVC }
```
