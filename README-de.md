# dsh-origin-rvc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-origin-rvc-check` ist ein lokales, rein lesendes Offline-Plugin für DeepSeek Harness (DSH) für Zoll- und Ursprungszeugnis-Spezialisten. Es liest ein JSON- oder YAML-Ursprungsregister und prüft anhand von `rules/origin-rvc-check.yaml` (`OR-001`–`OR-009`, `2026.1`) Abkommens- und Produkt-Header, Abzugsmethoden-RVC-Arithmetik (build-down), konfigurierbare RVC-Schwellen, Ursprungsländer, Ursprungskriterien, eindeutige Materialnummern, Platzhalter sowie Lieferantenerklärungen und deren Gültigkeit.

![dsh-origin-rvc-check Tool-Karte](docs/assets/dsh-origin-rvc-check-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DSH installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
```

2. Mitgeliefertes Beispiel (`samples/quickstart/input/OR-001-unsafe.json`) im Chat testen:

> Führe diese Prüfung mit dem mitgelieferten Beispiel aus und nenne mir die Anzahl der Befunde sowie deren Schweregrade.

3. Lokale Offline-Prüfung im Repository:

```bash
node samples/quickstart/run.mjs --check
```

![Schnellstart-Screenshot](docs/assets/quickstart.png)

## Kernfunktionen

- **Build-Down-RVC-Nachrechnung (`OR-002`)**: prüft `(FOB - Wert ohne Ursprung) / FOB * 100` (Toleranz `0.5` Prozentpunkte) und meldet fehlende Zahlenwerte offen in `skipped`.
- **Header-, Ursprungs- & Materialintegrität (`OR-001`, `OR-004`, `OR-006`, `OR-007`)**: prüft Abkommen/Produkt, Ursprungsland, eindeutige Sequenznummern und Platzhalter.
- **Lieferantenerklärungen (`OR-008`, `OR-009`)**: prüft Erklärungs-ID und Gültigkeitszeitraum bezogen auf das Erklärungsdatum.
- **Abkommensspezifische Schwellen & Kriterien (`OR-003`, `OR-005`)**: kein fest codiertes FTA; unkonfigurierte Regeln erscheinen in `skipped`.
- **Lokal & Batch-fähig**: unterstützt `native` und `ptc` ohne Netzwerk oder Dateiänderungen.

## Funktionsweise

![dsh-origin-rvc-check Ablauf](docs/assets/dsh-origin-rvc-check-flow-v5-light.svg)

Registriert das Tool `origin_rvc_check`, parst JSON/YAML-Register unter Beibehaltung der Originalspaltennamen und wertet `OR-001`–`OR-009` mit strukturierten `issues`, `skipped` und `warnings` aus.

## Befehle, Tools und Oberfläche

| Tool | Zweck | Hauptparameter |
| --- | --- | --- |
| `origin_rvc_check` | Führt RVC-Arithmetik- und Ursprungsprüfungen `OR-001`–`OR-009` aus | `file`, `material` |

Details finden Sie in [docs/configuration.md](docs/configuration.md). Die Anzeige erfolgt über die DSH-Tool-Karte.

## Konfiguration

Alle 5 Plugin-Schlüssel (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) lassen sich in `cordis.yml` / Profile-Patch konfigurieren; Regelparameter liegen in `rules/origin-rvc-check.yaml`. Siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Berechtigungen**: liest nur benutzerangegebene lokale Dateien (`writes: []`, `network: false`, `external: []`), ohne Netzwerk oder Telemetrie ([PRIVACY.md](PRIVACY.md)).
- **Zoll-Grenze**: prüft nur interne Arithmetik und Vollständigkeit; bescheinigt keinen Präferenzursprung. Ein Unterschreiten der RVC-Schwelle schließt WO oder CTC nicht aus.
- **Build-Down vs. Build-Up**: `OR-002` nutzt standardmäßig Build-Down; für Build-Up-Abkommen `expression` anpassen oder `OR-002` deaktivieren.
- **Schweregrad-Deckel**: ohne mitgelieferte Vertragstexte sind alle Regeln auf `warn` oder `info` begrenzt.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Laufzeit**: vollständig lokal offline unter Windows, macOS und Linux

## Erweiterungen und fortgeschrittene Nutzung

- **Anpassung an ein konkretes FTA**: `rules/origin-rvc-check.yaml` kopieren, `OR-003` `threshold` (z. B. `40`) und `OR-005` `values` pflegen und über `rulesFile` laden.
- **Zoll-Workflow**: kombinierbar mit `dsh-customs-doc-check`, `dsh-hs-classify` und `dsh-lc-doc-check`.

## Häufige Fragen

**Bestehen unkonfigurierte RVC-Schwellen oder Kriterienlisten stillschweigend?**
Nein. `OR-003` (`threshold: 0`) und `OR-005` (`values: []`) werden begründet unter `skipped` ausgewiesen.

**Warum sind alle Befunde `warn` oder `info` ohne `error`?**
Da keine Vertragstexte gebündelt sind, deckelt der Loader `derived-from-principle` auf `warn` und `institutional-configuration` auf `info`.

**Werden Batch-Prüfungen ganzer Jahresregister unterstützt?**
Ja; für große Mengen wird der `ptc`-Modus empfohlen.

## Ökosystem und Interoperabilität

Teil der PerryLink-DeepSeek-Harness-Pluginfamilie (Apache-2.0). Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Siehe [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md) und [Apache-2.0](LICENSE).
