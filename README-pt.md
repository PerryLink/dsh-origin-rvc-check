# dsh-origin-rvc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,744** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-origin-rvc-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-origin-rvc-check` é um plugin local, offline e somente leitura para DeepSeek Harness (DSH) voltado a especialistas em conformidade aduaneira e certificado de origem. Ele lê um registro de determinação de origem em JSON ou YAML (cabeçalho de acordo e produto mais linhas por material) e avalia as regras `OR-001` a `OR-009` em `rules/origin-rvc-check.yaml` (`2026.1`), cobrindo declarações de acordo/produto, aritmética de Conteúdo de Valor Regional (RVC) pelo método `build-down`, limites de RVC configuráveis, completude do país de origem, vocabulários de critérios de origem, unicidade de sequência de materiais, detecção de marcadores de posição e IDs/janelas de validade de declarações de fornecedor.

> **Aviso sobre acordos de livre comércio (TLC)**: Limites de RVC, métodos de cálculo (`build-down` vs. `build-up`) e critérios de origem são definidos por cada acordo comercial (como RCEP, ACFTA ou China–Coreia). Este plugin não empacota texto literal dos tratados, limita severidades a `warn` ou `info`, adota a fórmula `build-down` por padrão em `OR-002` e mantém `OR-003` (limite RVC) e `OR-005` (vocabulário de critérios) não configurados (`skipped`) até serem definidos para o acordo aplicável.

![dsh-origin-rvc-check tool card screenshot](docs/assets/dsh-origin-rvc-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e habilite o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
```

2. Execute o exemplo incluído (`samples/quickstart/input/OR-001-unsafe.json`) no chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproduzir a saída esperada offline a partir do diretório do repositório:

```bash
node samples/quickstart/run.mjs --check
```

As entradas de exemplo ficam em `samples/quickstart/input/` e os resultados esperados em `samples/quickstart/expected/result.json`.

![Quickstart screenshot](docs/assets/quickstart.png)

## Principais recursos

- **Recálculo de RVC pelo método `build-down` (`OR-002`)**: Verifica o RVC reportado contra `(FOB - Non-Originating Value) / FOB * 100` (tolerância `0.5` pontos percentuais) com fallback no cabeçalho para `fob` e valor líquido; omite de forma transparente quando faltam entradas numéricas.
- **Integridade de cabeçalho, origem e materiais (`OR-001`, `OR-004`, `OR-006`, `OR-007`)**: Verifica se `agreement` e `product` estão declarados, cada linha lista país de origem, números de sequência são únicos (ignorando espaços para evitar contagem dupla) e descrições não contêm marcadores de modelo (`TBD`, `XXX`, `【待填】`, etc.).
- **Verificações de declaração de fornecedor (`OR-008`, `OR-009`)**: Confirma que materiais originários citam ID de declaração de fornecedor e que a validade cobre a data da declaração.
- **Limites e critérios configuráveis por acordo (`OR-003`, `OR-005`)**: Evita codificar o limite ou lista de critérios de um único TLC; regras não configuradas se reportam explicitamente em `skipped`.
- **Local e amigável para lotes**: Funciona nos modos `native` e `ptc` sem acesso à rede, sem editar arquivos fonte e com `warnings` transparentes de análise.

## Como funciona

![dsh-origin-rvc-check workflow diagram](docs/assets/dsh-origin-rvc-check-flow-v5-light.svg)

O plugin registra uma única ferramenta, `origin_rvc_check`. Ele analisa um registro de origem JSON ou YAML preservando cabeçalhos originais para localizadores precisos, avalia `OR-001`–`OR-009` de `rules/origin-rvc-check.yaml` e retorna `issues` estruturados, entradas `skipped` com motivos e `warnings` de análise.

## Comandos, ferramentas e UI

| Ferramenta | Finalidade | Parâmetros principais |
|---|---|---|
| `origin_rvc_check` | Executar verificações aritméticas de RVC e consistência de registro de origem `OR-001`–`OR-009` | `file`, `material` |

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves do plugin, a tabela de 9 regras, parâmetros e exemplos de registro. O plugin renderiza pelos cartões de ferramenta padrão do DSH sem adicionar painéis UI ou comandos slash personalizados.

## Configuração

Todas as 5 chaves do plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) podem ser definidas em `cordis.yml` / patches de perfil. Parâmetros por regra (expressão/tolerância de `OR-002`, limite de `OR-003`, vocabulário de critérios de `OR-005`, termos de marcador de `OR-007`) ficam em `rules/origin-rvc-check.yaml`. Veja [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Lê apenas arquivos locais especificados pelo usuário (`writes: []`, `network: false`, `external: []`). Não faz requisições de rede, não envia telemetria, não grava em disco e mantém todos os dados locais (veja [PRIVACY.md](PRIVACY.md)).
- **Limite aduaneiro e de conformidade**: Verifica apenas aritmética e completude internas do registro; não certifica status originário, elegibilidade tarifária preferencial nem validade de declarações de fornecedor. Ficar abaixo de um limite RVC não impede qualificação por Totalmente Obtido (WO) ou Mudança de Classificação Tarifária (CTC).
- **`build-down` vs. `build-up`**: `OR-002` assume a fórmula `build-down` por padrão; para acordos `build-up`, personalize `expression` ou desative `OR-002`.
- **Tetos de severidade**: Como cláusulas literais de tratados não são incluídas, todas as regras ficam limitadas a `warn` ou `info` no carregamento.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`
- **Runtime**: Execução local totalmente offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Adaptar a um TLC específico**: Copie `rules/origin-rvc-check.yaml`, defina `threshold` (ex.: `40`) para `OR-003` e `values` (ex.: `[WO, CTC, RVC, PSR]`) para `OR-005`, e carregue via `rulesFile`.
- **Fluxo aduaneiro completo**: Combine com [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check), [dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify) e [dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check) para autoverificações pré-embarque.

## Perguntas frequentes

**P: Limites de RVC ou listas de critérios não configurados passam silenciosamente?**
R: Não. `OR-003` (`threshold: 0`) e `OR-005` (`values: []`) se reportam explicitamente em `skipped` com motivos até serem configurados.

**P: Por que todos os achados são `warn` ou `info`, sem nível `error`?**
R: O plugin não empacota texto literal de tratados TLC e impõe tetos de severidade no carregamento (`derived-from-principle` ≤ `warn`, `institutional-configuration` ≤ `info`), deixando a decisão final aos revisores aduaneiros.

**P: É possível verificar em lote um diretório inteiro ou registro anual?**
R: Sim. Suporta os modos `native` e `ptc` (`ptc` é recomendado para grandes lotes) e roda totalmente local sem dependências de rede.

## Ecossistema e interoperabilidade

`dsh-origin-rvc-check` faz parte da família de plugins DeepSeek Harness de PerryLink (99 plugins Apache-2.0) e complementa plugins aduaneiros como [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check), [dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify) e [dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check). Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md) para mais detalhes. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
