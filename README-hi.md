# dsh-origin-rvc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,744** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-origin-rvc-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-origin-rvc-check` कस्टम्स अनुपालन और मूल-प्रमाणपत्र विशेषज्ञों के लिए एक ऑफ़लाइन, स्थानीय केवल-पठन DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML मूल-निर्धारण लेजर (समझौता व उत्पाद हेडर तथा प्रति सामग्री पंक्तियाँ) पढ़ता है और समझौता/उत्पाद घोषणाओं, बिल्ड-डाउन क्षेत्रीय मूल्य सामग्री (RVC) अंकगणित, कॉन्फ़िगर करने योग्य RVC सीमाओं, मूल देश पूर्णता, लागू मूल-मानदंड शब्दावली, सामग्री अनुक्रम अद्वितीयता, प्लेसहोल्डर पहचान व आपूर्तिकर्ता घोषणा आईडी तथा वैधता विंडो के लिए `rules/origin-rvc-check.yaml` (`2026.1`) के `OR-001` से `OR-009` नियमों का मूल्यांकन करता है।

> **FTA संधि सूचना**: RVC सीमाएँ, गणना विधियाँ (बिल्ड-डाउन बनाम बिल्ड-अप) और मूल मानदंड प्रत्येक मुक्त व्यापार समझौते (जैसे RCEP, ACFTA या चीन–कोरिया FTA) द्वारा तय होते हैं। यह प्लगइन शब्दशः संधि पाठ शामिल नहीं करता, गंभीरता को `warn` या `info` तक सीमित रखता है, `OR-002` में डिफ़ॉल्ट रूप से बिल्ड-डाउन सूत्र का उपयोग करता है, और आपके समझौते के लिए कॉन्फ़िगर होने तक `OR-003` (RVC सीमा) व `OR-005` (मूल-मानदंड शब्दावली) को `skipped` रखता है।

![dsh-origin-rvc-check tool card screenshot](docs/assets/dsh-origin-rvc-check-tool-card-2026-12-13.png)

## त्वरित आरंभ

1. DSH में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-origin-rvc-check
```

2. चैट में बंडल किया गया क्विकस्टार्ट नमूना (`samples/quickstart/input/OR-001-unsafe.json`) चलाएँ:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. रिपॉज़िटरी डायरेक्टरी से ऑफ़लाइन अपेक्षित आउटपुट पुनरुत्पादित करने के लिए:

```bash
node samples/quickstart/run.mjs --check
```

नमूना इनपुट `samples/quickstart/input/` में और अपेक्षित परिणाम `samples/quickstart/expected/result.json` में हैं।

![Quickstart screenshot](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **बिल्ड-डाउन RVC पुनर्गणना (`OR-002`)**: `fob` व शुद्ध मूल्य के हेडर फ़ॉलबैक के साथ रिपोर्ट किए गए RVC को `(FOB - Non-Originating Value) / FOB * 100` (सहिष्णुता `0.5` प्रतिशत अंक) से सत्यापित करता है; संख्यात्मक इनपुट गायब होने पर पारदर्शी रूप से स्किप होता है।
- **हेडर, मूल और सामग्री पूर्णता (`OR-001`, `OR-004`, `OR-006`, `OR-007`)**: जाँचता है कि `agreement` और `product` घोषित हों, हर सामग्री पंक्ति में मूल देश हो, अनुक्रम संख्याएँ अद्वितीय हों (दोहरी गिनती रोकने के लिए स्पेस अनदेखा), और उत्पाद विवरण में टेम्पलेट प्लेसहोल्डर (`TBD`, `XXX`, `【待填】` आदि) न हों।
- **आपूर्तिकर्ता घोषणा जाँच (`OR-008`, `OR-009`)**: पुष्टि करता है कि मूल सामग्री में आपूर्तिकर्ता घोषणा आईडी उद्धृत है और घोषणा की वैधता घोषणा तिथि को कवर करती है।
- **समझौता-कॉन्फ़िगर सीमाएँ और मानदंड (`OR-003`, `OR-005`)**: किसी एकल FTA की सीमा या मानदंड सूची हार्डकोड नहीं करता; अनकॉन्फ़िगर नियम स्पष्ट रूप से `skipped` में रिपोर्ट होते हैं।
- **स्थानीय और बैच-अनुकूल**: बिना नेटवर्क पहुँच, बिना स्रोत संपादन और पारदर्शी पार्स `warnings` के साथ `native` व `ptc` दोनों मोड में चलता है।

## कार्यप्रणाली

![dsh-origin-rvc-check workflow diagram](docs/assets/dsh-origin-rvc-check-flow-v5-light.svg)

प्लगइन एकल टूल `origin_rvc_check` पंजीकृत करता है। यह सटीक लोकेटर के लिए मूल कॉलम हेडर सुरक्षित रखते हुए JSON या YAML मूल लेजर पार्स करता है, `rules/origin-rvc-check.yaml` के `OR-001`–`OR-009` नियमों का मूल्यांकन करता है और कारण सहित संरचित `issues`, `skipped` व पार्स `warnings` देता है।

## कमांड, टूल और UI

| टूल | उद्देश्य | प्रमुख पैरामीटर |
|---|---|---|
| `origin_rvc_check` | मूल लेजर पर `OR-001`–`OR-009` RVC अंकगणित और संगति जाँच चलाएँ | `file`, `material` |

सभी प्लगइन कुंजियों, 9-नियम तालिका, नियम पैरामीटर और लेजर उदाहरणों के लिए [docs/configuration.md](docs/configuration.md) देखें। प्लगइन कस्टम UI पैनल या स्लैश कमांड जोड़े बिना मानक DSH टूल कार्ड के माध्यम से रेंडर होता है।

## कॉन्फ़िगरेशन

सभी 5 प्लगइन कुंजियाँ (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) `cordis.yml` / प्रोफ़ाइल पैच में सेट की जा सकती हैं। नियम-स्तरीय पैरामीटर (`OR-002` एक्सप्रेशन/सहिष्णुता, `OR-003` सीमा, `OR-005` मानदंड शब्दावली, `OR-007` प्लेसहोल्डर शब्द) `rules/origin-rvc-check.yaml` में रहते हैं। पूर्ण विवरण [docs/configuration.md](docs/configuration.md) में हैं।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: केवल उपयोगकर्ता-निर्दिष्ट स्थानीय लेजर फ़ाइलें पढ़ता है (`writes: []`, `network: false`, `external: []`)। कोई नेटवर्क अनुरोध, टेलीमेट्री या डिस्क लेखन नहीं (देखें [PRIVACY.md](PRIVACY.md))।
- **कस्टम्स और अनुपालन सीमा**: केवल आंतरिक लेजर अंकगणित और पूर्णता की जाँच करता है; यह मूल स्थिति, वरीयता टैरिफ पात्रता या आपूर्तिकर्ता घोषणा वैधता को प्रमाणित नहीं करता। RVC सीमा से नीचे आना पूर्णतः प्राप्त (WO) या टैरिफ वर्गीकरण परिवर्तन (CTC) से पात्रता को समाप्त नहीं करता।
- **बिल्ड-डाउन बनाम बिल्ड-अप**: `OR-002` डिफ़ॉल्ट रूप से बिल्ड-डाउन सूत्र मानता है; बिल्ड-अप समझौतों के लिए `expression` बदलें या `OR-002` बंद करें।
- **गंभीरता सीमाएँ**: शब्दशः संधि खंड शामिल न होने से सभी नियम लोड समय पर `warn` या `info` तक सीमित रहते हैं।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **पैकेज प्रबंधक**: `pnpm@11.7.0`
- **रनटाइम**: Windows, macOS और Linux पर पूर्णतः ऑफ़लाइन स्थानीय निष्पादन

## एक्सटेंशन और उन्नत उपयोग

- **विशिष्ट FTA के अनुरूप बनाएँ**: `rules/origin-rvc-check.yaml` कॉपी करें, `OR-003` के लिए `threshold` (जैसे `40`) और `OR-005` के लिए `values` (जैसे `[WO, CTC, RVC, PSR]`) सेट करें, फिर `rulesFile` से लोड करें।
- **एंड-टू-एंड कस्टम्स वर्कफ़्लो**: प्री-शिपमेंट कस्टम्स व ट्रेड-फ़ाइनेंस स्व-जाँच हेतु [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check), [dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify) और [dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check) के साथ जोड़ें।

## अक्सर पूछे जाने वाले प्रश्न

**प्र: क्या अनकॉन्फ़िगर RVC सीमाएँ या मानदंड सूचियाँ चुपचाप पास हो जाती हैं?**
उ: नहीं। `OR-003` (`threshold: 0`) और `OR-005` (`values: []`) कॉन्फ़िगर होने तक कारण सहित स्पष्ट रूप से `skipped` में रिपोर्ट होते हैं।

**प्र: सभी निष्कर्ष `error` के बिना केवल `warn` या `info` क्यों हैं?**
उ: प्लगइन शब्दशः FTA संधि पाठ शामिल नहीं करता और लोड-टाइम गंभीरता सीमाएँ (`derived-from-principle` ≤ `warn`, `institutional-configuration` ≤ `info`) लागू करता है।

**प्र: क्या यह पूरी डायरेक्टरी या वार्षिक लेजर की बैच-जाँच कर सकता है?**
उ: हाँ। यह `native` और `ptc` दोनों मोड समर्थित करता है (बड़े बैच के लिए `ptc` अनुशंसित) और बिना नेटवर्क निर्भरता के पूरी तरह स्थानीय रूप से चलता है।

## पारिस्थितिकी तंत्र और इंटरऑपरेबिलिटी

`dsh-origin-rvc-check` PerryLink DeepSeek Harness प्लगइन परिवार (99 Apache-2.0 प्लगइन) का हिस्सा है और [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check), [dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify) व [dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check) का पूरक है। पूर्ण कैटलॉग [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है। अधिक विवरण के लिए [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) और [SECURITY.md](SECURITY.md) देखें। [Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
