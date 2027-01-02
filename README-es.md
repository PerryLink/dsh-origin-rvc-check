# dsh-origin-rvc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local de solo lectura sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-origin-rvc-check` es un complemento local de solo lectura y sin conexión para DeepSeek Harness (DSH), pensado para especialistas en aduanas y certificados de origen. Lee un registro JSON o YAML de determinación de origen y evalúa las reglas `OR-001`–`OR-009` de `rules/origin-rvc-check.yaml` (`2026.1`) sobre cabecera de acuerdo/producto, aritmética RVC deductiva (build-down), umbrales configurables, país de origen, vocabularios de criterio de origen, unicidad de secuencia, marcadores de posición y validez de declaraciones de proveedor.

![Tarjeta de herramienta dsh-origin-rvc-check](docs/assets/dsh-origin-rvc-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y activa el complemento en DSH:

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
```

2. Prueba el ejemplo incluido (`samples/quickstart/input/OR-001-unsafe.json`) en el chat:

> Ejecuta esta comprobación con el ejemplo incluido y dime cuántos problemas se detectaron y de qué nivel es cada uno.

3. Para reproducir el resultado esperado sin conexión en el repositorio:

```bash
node samples/quickstart/run.mjs --check
```

![Captura de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Recálculo RVC deductivo (`OR-002`)**: verifica `(FOB - Valor no originario) / FOB * 100` (tolerancia `0.5` puntos porcentuales) y pasa a `skipped` si faltan datos numéricos.
- **Integridad de cabecera, origen y materiales (`OR-001`, `OR-004`, `OR-006`, `OR-007`)**: comprueba acuerdo/producto, país de origen, unicidad de secuencia y ausencia de marcadores de plantilla.
- **Declaraciones de proveedor (`OR-008`, `OR-009`)**: valida ID y vigencia de declaración cubriendo la fecha declarada.
- **Umbrales y criterios configurables por TLC (`OR-003`, `OR-005`)**: evita codificar un único tratado; las reglas no configuradas aparecen explícitamente en `skipped`.
- **Ejecución local por lotes**: compatible con `native` y `ptc`, sin red ni edición de archivos.

## Cómo funciona

![Flujo de trabajo dsh-origin-rvc-check](docs/assets/dsh-origin-rvc-check-flow-v5-light.svg)

Registra la herramienta única `origin_rvc_check`, analiza el registro JSON/YAML conservando los nombres originales de columna y evalúa `OR-001`–`OR-009` devolviendo `issues`, `skipped` y `warnings`.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros principales |
| --- | --- | --- |
| `origin_rvc_check` | Ejecuta las verificaciones aritméticas y de origen `OR-001`–`OR-009` | `file`, `material` |

Consulta todos los parámetros y reglas en [docs/configuration.md](docs/configuration.md). Los resultados se muestran en la tarjeta estándar de DSH.

## Configuración

Las 5 claves del complemento (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) se configuran en `cordis.yml` / profile patch; los parámetros por regla viven en `rules/origin-rvc-check.yaml`. Ver [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: solo lee archivos locales especificados por el usuario (`writes: []`, `network: false`, `external: []`), sin red ni telemetría ([PRIVACY.md](PRIVACY.md)).
- **Límite aduanero**: comprueba únicamente aritmética interna y completitud; no certifica origen ni preferencia arancelaria. No alcanzar RVC no descarta calificar por totalmente obtenido (WO) o cambio de partida (CTC).
- **Deductivo vs. acumulativo**: `OR-002` usa el método deductivo por defecto; para tratados acumulativos ajusta `expression` o desactiva `OR-002`.
- **Tope de severidad**: sin textos literales de tratados, todas las reglas se limitan a `warn` o `info`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (modo PTC predeterminado de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Ejecución**: local sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Adaptación a un TLC concreto**: copia `rules/origin-rvc-check.yaml`, define `OR-003` `threshold` (p. ej. `40`) y `OR-005` `values`, y cárgalo mediante `rulesFile`.
- **Flujo aduanero completo**: combina con `dsh-customs-doc-check`, `dsh-hs-classify` y `dsh-lc-doc-check`.

## Preguntas frecuentes

**¿Pasan en silencio los umbrales RVC o criterios sin configurar?**
No. `OR-003` (`threshold: 0`) y `OR-005` (`values: []`) se informan en `skipped` con el motivo.

**¿Por qué todos los hallazgos son `warn` o `info` sin nivel `error`?**
Al no incluir texto literal de tratados, la carga limita `derived-from-principle` a `warn` e `institutional-configuration` a `info`.

**¿Admite revisiones por lotes de registros anuales?**
Sí; se recomienda el modo `ptc` para lotes grandes.

## Ecosistema e interoperabilidad

Forma parte de la familia de complementos DeepSeek Harness de PerryLink (Apache-2.0). Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Ver [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md) y [Apache-2.0](LICENSE).
