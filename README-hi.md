# dsh-origin-rvc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के लिए अनुकूलित) · Node `^24.22.3 || >=26.13.1` · पूर्णतः ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- /automd:compat -->

## अवलोकन

`dsh-origin-rvc-check` उत्पत्ति प्रमाणपत्र और सीमा शुल्क विशेषज्ञों के लिए DeepSeek Harness (DSH) का पूर्णतः स्थानीय, केवल-पठन ऑडिट प्लगइन है। यह JSON या YAML उत्पत्ति-निर्धारण लेजर पढ़ता है और `rules/origin-rvc-check.yaml` (`OR-001`–`OR-009`, `2026.1`) के तहत समझौता व उत्पाद हेडर, बिल्ड-डाउन RVC अंकगणित, कॉन्फ़िगर करने योग्य RVC सीमा, मूल देश, उत्पत्ति-मानदंड शब्दावली, सामग्री क्रम अद्वितीयता, प्लेसहोल्डर और आपूर्तिकर्ता घोषणा वैधता की जांच करता है।

![dsh-origin-rvc-check टूल कार्ड](docs/assets/dsh-origin-rvc-check-tool-card-2026-12-13.png)

## त्वरित शुरुआत

1. DSH में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
```

2. चैट में अंतर्निहित नमूना (`samples/quickstart/input/OR-001-unsafe.json`) चलाएं:

> अंतर्निहित नमूने पर यह जांच चलाएं और बताएं कि कितनी समस्याएं मिलीं और उनकी गंभीरता क्या है।

3. स्थानीय रिपॉजिटरी में ऑफ़लाइन सत्यापन के लिए:

```bash
node samples/quickstart/run.mjs --check
```

![त्वरित शुरुआत स्क्रीनशॉट](docs/assets/quickstart.png)

## मुख्य क्षमताएं

- **बिल्ड-डाउन RVC पुनर्गणना (`OR-002`)**: `(FOB - गैर-उत्पत्ति मूल्य) / FOB * 100` (`0.5` प्रतिशत अंक सहिष्णुता) की जांच करता है; मान न होने पर `skipped` में दर्ज करता है।
- **हेडर, मूल देश व सामग्री पूर्णता (`OR-001`, `OR-004`, `OR-006`, `OR-007`)**: समझौता व उत्पाद, मूल देश, अद्वितीय क्रम संख्या और प्लेसहोल्डर जांचता है।
- **आपूर्तिकर्ता घोषणा जांच (`OR-008`, `OR-009`)**: मूल सामग्रियों के लिए घोषणा ID और घोषणा तिथि को कवर करने वाली वैधता की पुष्टि करता है।
- **समझौता-अनुकूलित सीमा व मानदंड (`OR-003`, `OR-005`)**: किसी एक FTA को हार्डकोड नहीं करता; अकॉन्फ़िगर नियम `skipped` में दिखते हैं।
- **स्थानीय व बैच-अनुकूल**: `native` और `ptc` दोनों मोड में बिना नेटवर्क व फ़ाइल संशोधन के चलता है।

## यह कैसे काम करता है

![dsh-origin-rvc-check कार्यप्रवाह](docs/assets/dsh-origin-rvc-check-flow-v5-light.svg)

एकल टूल `origin_rvc_check` मूल कॉलम नाम सुरक्षित रखते हुए JSON/YAML लेजर पार्स करता है और `rules/origin-rvc-check.yaml` पर `OR-001`–`OR-009` चलाकर `issues`, `skipped` और `warnings` लौटाता है।

## कमांड, टूल और UI

| टूल नाम | उद्देश्य | मुख्य पैरामीटर |
| --- | --- | --- |
| `origin_rvc_check` | उत्पत्ति लेजर पर `OR-001`–`OR-009` RVC अंकगणित व घोषणा जांच चलाना | `file`, `material` |

पूर्ण संदर्भ [docs/configuration.md](docs/configuration.md) में है। परिणाम सीधे DSH टूल कार्ड में दिखते हैं।

## कॉन्फ़िगरेशन

सभी 5 प्लगइन कुंजियां (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) `cordis.yml` / profile patch में सेट की जा सकती हैं; नियम-स्तरीय पैरामीटर `rules/origin-rvc-check.yaml` में रहते हैं। देखें [docs/configuration.md](docs/configuration.md)।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **अनुमतियां**: केवल उपयोगकर्ता द्वारा निर्दिष्ट स्थानीय फ़ाइलें पढ़ता है (`writes: []`, `network: false`, `external: []`), कोई नेटवर्क या टेलीमेट्री नहीं ([PRIVACY.md](PRIVACY.md))।
- **अनुपालन सीमा**: केवल आंतरिक अंकगणित व पूर्णता जांचता है; कानूनी उत्पत्ति स्थिति या तरजीही शुल्क पात्रता प्रमाणित नहीं करता।
- **बिल्ड-डाउन बनाम बिल्ड-अप**: `OR-002` डिफ़ॉल्ट रूप से बिल्ड-डाउन है; बिल्ड-अप समझौतों के लिए `expression` बदलें या `OR-002` अक्षम करें।
- **गंभीरता सीमा**: संधि का मूल पाठ बंडल नहीं होने के कारण सभी नियम `warn` या `info` तक सीमित हैं।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **पैकेज मैनेजर**: `pnpm@11.28.5`
- **रनटाइम**: पूर्णतः स्थानीय ऑफ़लाइन (Windows / macOS / Linux)

## विस्तार और उन्नत उपयोग

- **विशिष्ट FTA के लिए अनुकूलन**: `rules/origin-rvc-check.yaml` कॉपी कर `OR-003` `threshold` (जैसे `40`) व `OR-005` `values` सेट करें और `rulesFile` से लोड करें।
- **एंड-टू-एंड सीमा शुल्क कार्यप्रवाह**: `dsh-customs-doc-check`, `dsh-hs-classify` और `dsh-lc-doc-check` के साथ जोड़ें।

## अक्सर पूछे जाने वाले प्रश्न

**क्या अकॉन्फ़िगर RVC सीमा या मानदंड सूची चुपचाप पास हो जाती है?**
नहीं। `OR-003` (`threshold: 0`) और `OR-005` (`values: []`) कारण सहित `skipped` में रिपोर्ट होते हैं।

**सभी निष्कर्ष केवल `warn` या `info` स्तर के क्यों हैं?**
संधि पाठ बंडल नहीं है, इसलिए लोड समय पर `derived-from-principle` ≤ `warn` और `institutional-configuration` ≤ `info` लागू किया जाता है।

**क्या यह बड़े लेजर की बैच जांच कर सकता है?**
हाँ। बड़े बैच के लिए `ptc` मोड की अनुशंसा की जाती है।

## पारिस्थितिकी तंत्र और अंतर-संचालनीयता

PerryLink DeepSeek Harness प्लगइन परिवार (Apache-2.0) का हिस्सा है। पूरी सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है। देखें [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md) और [Apache-2.0](LICENSE)।
