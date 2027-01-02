# dsh-origin-rvc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC do `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-origin-rvc-check` é um plugin local, offline e somente leitura para DeepSeek Harness (DSH), destinado a especialistas em aduana e certificados de origem. Lê um registro JSON ou YAML de determinação de origem e aplica `rules/origin-rvc-check.yaml` (`OR-001`–`OR-009`, `2026.1`) para conferir cabeçalho de acordo/produto, aritmética RVC dedutiva (build-down), limiares configuráveis, país de origem, vocabulários de critério, unicidade de sequência, placeholders e validade das declarações de fornecedor.

![Cartão de ferramenta dsh-origin-rvc-check](docs/assets/dsh-origin-rvc-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
```

2. Execute a amostra incluída (`samples/quickstart/input/OR-001-unsafe.json`) no chat:

> Execute esta verificação com a amostra incluída e informe quantos problemas foram encontrados e seus níveis.

3. Para reproduzir o resultado esperado offline localmente:

```bash
node samples/quickstart/run.mjs --check
```

![Captura de início rápido](docs/assets/quickstart.png)

## Recursos principais

- **Recálculo RVC dedutivo (`OR-002`)**: valida `(FOB - Valor não originário) / FOB * 100` (tolerância `0.5` p.p.), enviando casos sem valores numéricos para `skipped`.
- **Integridade de cabeçalho, origem e materiais (`OR-001`, `OR-004`, `OR-006`, `OR-007`)**: confere acordo/produto, país de origem, unicidade de sequência e ausência de placeholders.
- **Declarações de fornecedor (`OR-008`, `OR-009`)**: verifica ID e vigência da declaração cobrindo a data declarada.
- **Limiares e critérios por acordo (`OR-003`, `OR-005`)**: evita fixar um único TLC; regras sem configuração aparecem em `skipped`.
- **Local e pronto para lotes**: compatível com `native` e `ptc`, sem rede nem alteração de arquivos.

## Como funciona

![Fluxo de trabalho dsh-origin-rvc-check](docs/assets/dsh-origin-rvc-check-flow-v5-light.svg)

Registra a ferramenta única `origin_rvc_check`, analisa o registro JSON/YAML preservando os nomes originais das colunas e avalia `OR-001`–`OR-009` retornando `issues`, `skipped` e `warnings`.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade | Parâmetros principais |
| --- | --- | --- |
| `origin_rvc_check` | Executa verificações aritméticas e de origem `OR-001`–`OR-009` | `file`, `material` |

Consulte [docs/configuration.md](docs/configuration.md) para detalhes completos. Os resultados são exibidos no cartão padrão do DSH.

## Configuração

As 5 chaves do plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) podem ser definidas em `cordis.yml` / profile patch; parâmetros por regra ficam em `rules/origin-rvc-check.yaml`. Veja [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: lê apenas arquivos locais indicados pelo usuário (`writes: []`, `network: false`, `external: []`), sem rede nem telemetria ([PRIVACY.md](PRIVACY.md)).
- **Limite aduaneiro**: checa apenas aritmética interna e completude; não certifica origem nem preferência tarifária. Ficar abaixo do RVC não exclui qualificação por totalmente obtido (WO) ou mudança tarifária (CTC).
- **Dedutivo vs. cumulativo**: `OR-002` assume método dedutivo por padrão; para acordos cumulativos ajuste `expression` ou desative `OR-002`.
- **Teto de severidade**: sem textos literais de tratados, todas as regras são limitadas a `warn` ou `info`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (modo padrão PTC do `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Execução**: local offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Personalização por TLC**: copie `rules/origin-rvc-check.yaml`, defina `OR-003` `threshold` (ex.: `40`) e `OR-005` `values`, e carregue via `rulesFile`.
- **Fluxo aduaneiro completo**: combine com `dsh-customs-doc-check`, `dsh-hs-classify` e `dsh-lc-doc-check`.

## Perguntas frequentes

**Limiares RVC ou critérios não configurados passam silenciosamente?**
Não. `OR-003` (`threshold: 0`) e `OR-005` (`values: []`) são listados em `skipped` com o motivo.

**Por que todas as ocorrências são `warn` ou `info` sem `error`?**
Por não incluir texto literal dos tratados, o carregamento limita `derived-from-principle` a `warn` e `institutional-configuration` a `info`.

**Suporta revisão em lote de registros anuais?**
Sim; o modo `ptc` é recomendado para grandes volumes.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness da PerryLink (Apache-2.0). Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md) e [Apache-2.0](LICENSE).
