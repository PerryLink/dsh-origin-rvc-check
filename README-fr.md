# dsh-origin-rvc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-origin-rvc-check` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule pour les spécialistes douane et certificats d'origine. Il lit un registre JSON ou YAML de détermination d'origine et contrôle `rules/origin-rvc-check.yaml` (`OR-001`–`OR-009`, `2026.1`) : en-tête accord/produit, arithmétique RVC déductive (build-down), seuils configurables, pays d'origine, critères d'origine, unicité de séquence, marqueurs génériques et validité des déclarations fournisseurs.

![Carte outil dsh-origin-rvc-check](docs/assets/dsh-origin-rvc-check-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DSH :

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
```

2. Testez l'exemple intégré (`samples/quickstart/input/OR-001-unsafe.json`) dans le chat :

> Exécute ce contrôle sur l'exemple intégré et indique-moi combien d'anomalies ont été détectées ainsi que leur niveau.

3. Pour reproduire le résultat attendu hors ligne localement :

```bash
node samples/quickstart/run.mjs --check
```

![Capture démarrage rapide](docs/assets/quickstart.png)

## Capacités clés

- **Recalcul RVC déductif (`OR-002`)** : vérifie `(FOB - Valeur non originaire) / FOB * 100` (tolérance `0.5` point) et bascule en `skipped` si des chiffres manquent.
- **Intégrité en-tête, origine et matières (`OR-001`, `OR-004`, `OR-006`, `OR-007`)** : contrôle accord/produit, pays d'origine, unicité des séquences et absence de marqueurs de modèle.
- **Déclarations fournisseurs (`OR-008`, `OR-009`)** : vérifie l'identifiant et la validité couvrant la date de déclaration.
- **Seuils et critères configurables par ALE (`OR-003`, `OR-005`)** : aucun accord codé en dur ; les règles non configurées sont reportées dans `skipped`.
- **Exécution locale et par lot** : compatible `native` et `ptc`, zéro réseau, zéro écriture.

## Fonctionnement

![Flux de travail dsh-origin-rvc-check](docs/assets/dsh-origin-rvc-check-flow-v5-light.svg)

Le plugin enregistre un outil unique `origin_rvc_check`, analyse le registre JSON/YAML en conservant les en-têtes d'origine et exécute `OR-001`–`OR-009` en retournant `issues`, `skipped` et `warnings`.

## Commandes, outils et interface

| Outil | Rôle | Paramètres clés |
| --- | --- | --- |
| `origin_rvc_check` | Exécute les contrôles arithmétiques et d'origine `OR-001`–`OR-009` | `file`, `material` |

Voir [docs/configuration.md](docs/configuration.md) pour le détail complet. Les résultats s'affichent dans la carte outil DSH.

## Configuration

Les 5 clés du plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) se règlent dans `cordis.yml` / profile patch ; les paramètres par règle résident dans `rules/origin-rvc-check.yaml`. Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : lit uniquement les fichiers locaux indiqués (`writes: []`, `network: false`, `external: []`), sans réseau ni télémétrie ([PRIVACY.md](PRIVACY.md)).
- **Périmètre douanier** : contrôle uniquement l'arithmétique et la complétude ; ne certifie ni le statut originaire ni la préférence tarifaire. Un RVC inférieur au seuil n'exclut pas l'éligibilité par entièrement obtenu (WO) ou changement de position (CTC).
- **Déductif vs cumulatif** : `OR-002` utilise la formule déductive par défaut ; adaptez `expression` ou désactivez `OR-002` pour un accord cumulatif.
- **Plafond de gravité** : sans texte intégral de traité, toutes les règles restent plafonnées à `warn` ou `info`.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Exécution** : locale hors ligne sous Windows, macOS et Linux

## Extensions et usage avancé

- **Adaptation à un ALE précis** : copiez `rules/origin-rvc-check.yaml`, définissez `OR-003` `threshold` (ex. `40`) et `OR-005` `values`, puis chargez via `rulesFile`.
- **Chaîne douanière complète** : associez-le à `dsh-customs-doc-check`, `dsh-hs-classify` et `dsh-lc-doc-check`.

## Questions fréquentes

**Les seuils RVC ou critères non configurés passent-ils silencieusement ?**
Non. `OR-003` (`threshold: 0`) et `OR-005` (`values: []`) apparaissent dans `skipped` avec leur motif.

**Pourquoi tous les résultats sont-ils en `warn` ou `info` sans niveau `error` ?**
Le texte intégral des traités n'étant pas embarqué, le chargement plafonne `derived-from-principle` à `warn` et `institutional-configuration` à `info`.

**Le contrôle par lot sur une année entière est-il pris en charge ?**
Oui ; le mode `ptc` est recommandé pour les grands volumes.

## Écosystème et interopérabilité

Membre de la famille de plugins DeepSeek Harness PerryLink (Apache-2.0). Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md) et [Apache-2.0](LICENSE).
