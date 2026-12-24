# dsh-origin-rvc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,744** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-origin-rvc-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-origin-rvc-check` es un complemento local, sin conexión y de solo lectura para DeepSeek Harness (DSH) dirigido a especialistas en cumplimiento aduanero y certificados de origen. Lee un registro de determinación de origen en JSON o YAML (encabezado de acuerdo y producto más filas por material) y evalúa las reglas `OR-001` a `OR-009` de `rules/origin-rvc-check.yaml` (`2026.1`), cubriendo declaraciones de acuerdo/producto, aritmética de Valor de Contenido Regional (RVC) por método de reducción (`build-down`), umbrales RVC configurables, integridad de país de origen, vocabularios de criterios de origen, unicidad de secuencia de materiales, detección de marcadores de posición, y números y ventanas de validez de declaraciones de proveedores.

> **Aviso sobre tratados de libre comercio (TLC)**: Los umbrales de RVC, los métodos de cálculo (`build-down` frente a `build-up`) y los criterios de origen dependen de cada acuerdo comercial (como RCEP, ACFTA o TLC China–Corea). Este complemento no incluye el texto literal de los tratados, limita la severidad a `warn` o `info`, usa la fórmula `build-down` por defecto en `OR-002` y deja sin configurar (`skipped`) `OR-003` (umbral RVC) y `OR-005` (vocabulario de criterios) hasta adaptarlos al acuerdo aplicable.

![dsh-origin-rvc-check tool card screenshot](docs/assets/dsh-origin-rvc-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y habilita el complemento en DSH:

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
```

2. Ejecuta el ejemplo incluido (`samples/quickstart/input/OR-001-unsafe.json`) en el chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproducir la salida esperada sin conexión desde el directorio del repositorio:

```bash
node samples/quickstart/run.mjs --check
```

Las entradas de ejemplo están en `samples/quickstart/input/` y los resultados esperados en `samples/quickstart/expected/result.json`.

![Quickstart screenshot](docs/assets/quickstart.png)

## Capacidades principales

- **Recálculo de RVC por reducción (`OR-002`)**: Verifica el RVC declarado frente a `(FOB - Non-Originating Value) / FOB * 100` (tolerancia `0.5` puntos porcentuales) con respaldo en el encabezado para `fob` y valor neto; se omite de forma transparente cuando faltan datos numéricos.
- **Integridad de encabezado, origen y materiales (`OR-001`, `OR-004`, `OR-006`, `OR-007`)**: Comprueba que `agreement` y `product` estén declarados, cada fila indique país de origen, los números de secuencia sean únicos (ignorando espacios para evitar doble conteo) y las descripciones carezcan de marcadores de plantilla (`TBD`, `XXX`, `【待填】`, etc.).
- **Declaraciones de proveedores (`OR-008`, `OR-009`)**: Confirma que los materiales originarios citen un ID de declaración de proveedor y que la validez cubra la fecha de declaración.
- **Umbrales y criterios configurables por acuerdo (`OR-003`, `OR-005`)**: Evita codificar el umbral o lista de criterios de un solo TLC; las reglas no configuradas se informan explícitamente en `skipped`.
- **Local y apto para lotes**: Funciona en los modos `native` y `ptc` sin acceso a red, sin editar archivos fuente y con `warnings` transparentes de análisis.

## Cómo funciona

![dsh-origin-rvc-check workflow diagram](docs/assets/dsh-origin-rvc-check-flow-v5-light.svg)

El complemento registra una única herramienta, `origin_rvc_check`. Analiza un registro de origen JSON o YAML conservando los encabezados originales para localizadores precisos, evalúa `OR-001`–`OR-009` desde `rules/origin-rvc-check.yaml` y devuelve `issues` estructurados, entradas `skipped` con motivos y `warnings` de análisis.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros clave |
|---|---|---|
| `origin_rvc_check` | Ejecutar comprobaciones aritméticas de RVC y coherencia de registro de origen `OR-001`–`OR-009` | `file`, `material` |

Consulta [docs/configuration.md](docs/configuration.md) para todas las claves del complemento, la tabla de 9 reglas, parámetros y ejemplos de registro. El complemento se renderiza mediante tarjetas de herramienta estándar de DSH sin paneles UI ni comandos de barra personalizados.

## Configuración

Las 5 claves del complemento (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) pueden definirse en `cordis.yml` / parches de perfil. Los parámetros por regla (expresión/tolerancia de `OR-002`, umbral de `OR-003`, vocabulario de criterios de `OR-005`, términos de marcador de `OR-007`) residen en `rules/origin-rvc-check.yaml`. Consulta [docs/configuration.md](docs/configuration.md) para más detalles.

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Lee únicamente archivos locales de registro indicados por el usuario (`writes: []`, `network: false`, `external: []`). No realiza solicitudes de red, no envía telemetría, no escribe en disco y mantiene todos los datos en local (consulta [PRIVACY.md](PRIVACY.md)).
- **Límite aduanero y de cumplimiento**: Comprueba solo la aritmética e integridad interna del registro; no certifica estatus originario, elegibilidad arancelaria preferencial ni validez de declaraciones de proveedores. Quedar bajo un umbral RVC no descarta calificar por Totalmente Obtenido (WO) o Cambio de Clasificación Arancelaria (CTC).
- **`build-down` frente a `build-up`**: `OR-002` asume la fórmula `build-down` por defecto; para acuerdos `build-up`, personaliza `expression` o desactiva `OR-002`.
- **Topes de severidad**: Como no se incluyen cláusulas literales de tratados, todas las reglas se limitan a `warn` o `info` al cargar.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`
- **Entorno de ejecución**: Ejecución local completamente sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Adaptar a un TLC específico**: Copia `rules/origin-rvc-check.yaml`, define `threshold` (por ejemplo, `40`) para `OR-003` y `values` (por ejemplo, `[WO, CTC, RVC, PSR]`) para `OR-005`, y cárgalo mediante `rulesFile`.
- **Flujo aduanero integral**: Combina con [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check), [dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify) y [dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check) para autocomprobaciones previas al embarque.

## Preguntas frecuentes

**P: ¿Los umbrales RVC o listas de criterios no configurados se aprueban en silencio?**
R: No. `OR-003` (`threshold: 0`) y `OR-005` (`values: []`) se informan explícitamente en `skipped` con motivos hasta configurarse.

**P: ¿Por qué todos los hallazgos son `warn` o `info` sin nivel `error`?**
R: El complemento no incluye texto literal de tratados TLC y aplica topes de severidad al cargar (`derived-from-principle` ≤ `warn`, `institutional-configuration` ≤ `info`), dejando la determinación final a los revisores aduaneros.

**P: ¿Puede comprobar por lotes un directorio completo o un registro anual?**
R: Sí. Admite los modos `native` y `ptc` (se recomienda `ptc` para lotes grandes) y se ejecuta completamente en local sin dependencias de red.

## Ecosistema e interoperabilidad

`dsh-origin-rvc-check` forma parte de la familia de complementos DeepSeek Harness de PerryLink (99 complementos Apache-2.0) y complementa complementos aduaneros como [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check), [dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify) y [dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check). Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md) para más detalles. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
