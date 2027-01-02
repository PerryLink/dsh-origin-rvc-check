# dsh-origin-rvc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 대응) · Node `^24.22.3 || >=26.13.1` · 완전 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-origin-rvc-check`는 원산지증명서 발급 및 통관 실무자를 위한 DeepSeek Harness(DSH) 로컬 읽기 전용 검증 플러그인입니다. JSON 또는 YAML 형식의 원산지 판정 대장을 읽어 `rules/origin-rvc-check.yaml`(`OR-001`–`OR-009`, 버전 `2026.1`)에 따라 협정·제품 헤더, 공제법 RVC 산술 정합성, 사용자 설정 RVC 기준치, 재료 원산국, 원산지 결정기준 어휘, 재료 순번 고유성, 플레이스홀더 및 공급자 확인서 번호·유효기간을 행 단위로 점검합니다.

![dsh-origin-rvc-check 도구 카드](docs/assets/dsh-origin-rvc-check-tool-card-2026-12-13.png)

## 빠른 시작

1. DSH에 플러그인을 설치하고 활성화합니다:

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
```

2. 내장 샘플(`samples/quickstart/input/OR-001-unsafe.json`)로 테스트합니다:

> 기본 제공 샘플로 이 검사를 실행해서 몇 건의 문제가 어떤 수준으로 발견되었는지 알려주세요.

3. 로컬 저장소에서 오프라인으로 결과를 검증하려면:

```bash
node samples/quickstart/run.mjs --check
```

![빠른 시작 스크린샷](docs/assets/quickstart.png)

## 핵심 기능

- **공제법 RVC 재계산(`OR-002`)**: `(FOB − 비원산지 재료 가치) ÷ FOB × 100`(허용 오차 `0.5`%p)을 검증하며 수치 누락 시 `skipped`로 보고합니다.
- **헤더·원산국·재료 완전성(`OR-001`, `OR-004`, `OR-006`, `OR-007`)**: 협정·제품 선언, 원산국, 재료 순번 고유성 및 플레이스홀더 잔존 여부를 점검합니다.
- **공급자 확인서 검증(`OR-008`, `OR-009`)**: 원산지 재료의 확인서 번호 기재 및 유효기간의 신고일 포함 여부를 확인합니다.
- **협정별 맞춤 기준치 및 어휘(`OR-003`, `OR-005`)**: 단일 FTA를 하드코딩하지 않으며 미설정 시 `skipped`로 명시합니다.
- **로컬 배치 지원**: `native` 및 `ptc` 모드를 지원하며 네트워크 접근·파일 수정이 전혀 없습니다.

## 작동 방식

![dsh-origin-rvc-check 워크플로](docs/assets/dsh-origin-rvc-check-flow-v5-light.svg)

단일 도구 `origin_rvc_check`가 JSON/YAML 대장을 원본 열 이름을 유지한 채 파싱하고 `rules/origin-rvc-check.yaml`로 `OR-001`–`OR-009`를 평가해 `issues`, `skipped`, `warnings`를 반환합니다.

## 명령어, 도구 및 UI

| 도구 이름 | 역할 | 주요 매개변수 |
| --- | --- | --- |
| `origin_rvc_check` | 원산지 판정 대장에 `OR-001`–`OR-009` RVC 산술 및 신고 정합성 검사 실행 | `file`, `material` |

자세한 매개변수와 규칙은 [docs/configuration.md](docs/configuration.md)를 참고하세요. 결과는 DSH 도구 카드로 표시됩니다.

## 구성

5개 플러그인 설정 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`)는 `cordis.yml` / profile patch에서 조정하며 규칙별 매개변수(`OR-002` 수식·허용오차, `OR-003` 기준치, `OR-005` 기준 어휘, `OR-007` 플레이스홀더)는 `rules/origin-rvc-check.yaml`에 저장됩니다. [docs/configuration.md](docs/configuration.md) 참조.

## 보안 경계, 권한 및 알려진 제한 사항

- **권한 선언**: 사용자가 지정한 로컬 파일만 읽으며(`writes: []`, `network: false`, `external: []`) 통신·텔레메트리·디스크 쓰기가 없습니다([PRIVACY.md](PRIVACY.md)).
- **규정 준수 경계**: 대장 내부 산술과 누락만 검증하며 법적 원산지 자격이나 특혜관세 적용을 판정하지 않습니다. RVC 미달이어도 완전생산기준(WO)이나 세번변경기준(CTC)을 충족할 수 있습니다.
- **공제법 vs 집적법**: `OR-002`는 기본적으로 공제법이며 집적법 협정에서는 `expression`을 수정하거나 `OR-002`를 비활성화하세요.
- **심각도 상한**: 협정 원문을 내장하지 않으므로 모든 규칙은 `warn` 또는 `info`로 상한 제한됩니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 대응)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **실행 환경**: 완전 로컬 오프라인(Windows / macOS / Linux)

## 확장 및 고급 사용법

- **협정별 규칙 맞춤화**: `rules/origin-rvc-check.yaml`을 복사해 `OR-003` `threshold`(예: `40`)와 `OR-005` `values`를 설정한 뒤 `rulesFile`로 로드합니다.
- **통관 워크플로 연계**: `dsh-customs-doc-check`, `dsh-hs-classify`, `dsh-lc-doc-check`와 함께 활용할 수 있습니다.

## 자주 묻는 질문

**RVC 기준치나 원산지 기준 어휘를 설정하지 않으면 묵시적으로 통과되나요?**
아니요. `OR-003`(`threshold: 0`)과 `OR-005`(`values: []`)는 사유와 함께 `skipped`로 보고됩니다.

**왜 모든 결과가 `warn` 또는 `info`이고 `error`가 없나요?**
협정 원문을 내장하지 않아 로드 시 `derived-from-principle` ≤ `warn`, `institutional-configuration` ≤ `info`로 제한하기 때문입니다.

**대량 대장 일괄 검증을 지원하나요?**
예. 대량 검증 시 `ptc` 모드 사용을 권장합니다.

## 생태계 및 상호 운용성

PerryLink의 DeepSeek Harness 플러그인 패밀리(Apache-2.0)에 속하며 `dsh-customs-doc-check`, `dsh-hs-classify`, `dsh-export-ctl-check`와 연계됩니다. 전체 목록은 [docs/family.md](docs/family.md)를 확인하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 실행합니다. [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md), [Apache-2.0](LICENSE)를 참고하세요.
