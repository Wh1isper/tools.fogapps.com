import guides from '../guides/hi';
import ai from '../workbenches/ai/hi';
import core from '../workbenches/core/hi';
import crypto from '../workbenches/crypto/hi';
import type { AppMessages } from './en';

const hi: AppMessages = {
  guides,
  seo: {
    siteTitle: 'tools.fogapps.com — स्थानीय डेवलपर टूल',
    siteDescription:
      'ब्राउज़र में स्थानीय डेवलपर टूल: Base64, JWT और JOSE, SSE स्ट्रीम, प्रॉम्प्ट अंतर, JSON/YAML/TOML, टाइमस्टैम्प/क्रॉन, ID, Pydantic/JSON Schema, एजेंट ट्रेस, MCP लॉग, BPE टोकन और LLM अनुरोध रूपांतरण।',
    ogTitle: 'tools.fogapps.com — स्थानीय डेवलपर टूल',
    ogDescription:
      'नेटिव Web API और Web Crypto पर आधारित तेज़, स्थानीय ब्राउज़र डेवलपर टूल। आपका डेटा आपके डिवाइस पर ही रहता है।',
    twitterDescription:
      'Wh1isper के स्थानीय डेवलपर टूल: Base64, JWT/JOSE, डेटा प्रारूप, क्रॉन, टोकन और LLM प्रोटोकॉल।',
  },
  nav: {
    skipToContent: 'मुख्य सामग्री पर जाएं',
    allTools: 'सभी टूल',
    chooseTool: 'टूल चुनें',
    toolNavigation: 'टूल नेविगेशन',
    localOnly: 'केवल स्थानीय',
    localOnlyTitle:
      'Web API और Web Crypto के ज़रिए इनपुट को स्थानीय रूप से प्रोसेस करता है (JWT में स्पष्ट JWKS URL फ़ेच एकमात्र रिमोट अनुरोध है)',
    languageLabel: 'भाषा बदलें',
    followBrowser: 'ब्राउज़र के अनुसार ({language})',
    loadError: 'भाषा पैक लोड नहीं हो सका। कृपया पुनः प्रयास करें।',
    retry: 'पुनः प्रयास करें',
    loading: 'लोड हो रहा है…',
  },
  hub: {
    headline: 'आपके ब्राउज़र में डेवलपर टूल',
    description:
      'कॉन्फ़िगरेशन की तुलना करें, स्ट्रीम दोबारा चलाएं और टोकन या टूल कॉल को स्थानीय रूप से जांचें। आपका डेटा इसी डिवाइस पर रहता है।',
    filterPlaceholder: 'टूल खोजें: JSON, Cron, Gemini…',
    filterClear: 'साफ़ करें',
    noMatches: 'इस फ़िल्टर से कोई टूल मेल नहीं खाता।',
    countLabel: '{total} में से {shown} टूल',
    quickAccess: 'त्वरित पहुंच',
    favorites: 'पसंदीदा',
    recent: 'हाल ही के',
    availableTools: 'उपलब्ध टूल',
    addFavorite: '{tool} को पसंदीदा में जोड़ें',
    removeFavorite: '{tool} को पसंदीदा से हटाएं',
    openTool: '{tool} खोलें',
    staticRuntimeNote:
      'नेटिव Web API और Web Crypto के ज़रिए आपके ब्राउज़र में स्थानीय रूप से चलता है। इंटरैक्टिव वर्कबेंच उपयोग करने के लिए JavaScript सक्षम करें।',
    staticJwtRuntimeNote:
      'Web Crypto के ज़रिए आपके ब्राउज़र में स्थानीय रूप से चलता है। केवल “JWKS URL प्राप्त करें” पर क्लिक करने पर आपके ब्राउज़र से सीधा बाहरी नेटवर्क अनुरोध जाता है; प्रतिक्रियाएं कभी कैश नहीं की जातीं।',
  },
  categories: {
    encoding: 'एन्कोडिंग और टोकन',
    data: 'डेटा और स्कीमा',
    time: 'समय और ID',
    streaming: 'स्ट्रीम और ट्रेस',
    ai: 'AI टूलिंग',
  },
  tools: {
    base64: {
      title: 'Base64 वर्कबेंच',
      navLabel: 'Base64',
      shortDescription:
        'टेक्स्ट, हेक्स, फ़ाइलें और Data URL को एन्कोड या डिकोड करें। मानक Base64 और Base64URL के बीच स्विच करें।',
      metaTitle: 'Base64 वर्कबेंच — tools.fogapps.com',
      metaDescription:
        'UTF-8 टेक्स्ट, हेक्स बाइट्स, फ़ाइलों और Data URL के लिए स्थानीय RFC 4648 Base64 और Base64URL वर्कबेंच।',
      highlights: ['मानक और URL-Safe', 'UTF-8 और हेक्स बाइट्स', 'फ़ाइल और Data URL'],
      capabilities: [
        'RFC 4648 मानक (+ / =) और Base64URL (- _) एन्कोडिंग और डिकोडिंग',
        'वैकल्पिक 64-अक्षर PEM या 76-अक्षर MIME लाइन रैप के साथ UTF-8 टेक्स्ट और हेक्स बाइट रूपांतरण',
        'ऑटो-पैडिंग के साथ लचीली डिकोडिंग और सख्त RFC 4648 कैनोनिकल ट्रेलिंग-बिट सत्यापन',
        'इमेज पूर्वावलोकन और मैजिक-बाइट MIME पहचान के साथ स्थानीय फ़ाइल से Base64 / Data URL एन्कोडिंग',
      ],
      searchTerms: ['एन्कोड', 'डिकोड', 'फ़ाइल', 'इमेज'],
    },
    jwt: {
      title: 'JWT और JOSE वर्कबेंच',
      navLabel: 'JWT',
      shortDescription:
        'JWS की जांच, साइन और सत्यापन करें, JWE एन्क्रिप्ट या डिक्रिप्ट करें और PEM व JWK के बीच कुंजियां बदलें।',
      metaTitle: guides.tools.jwt.title,
      metaDescription: guides.tools.jwt.task,
      highlights: ['JWS जांच और साइन', 'JWE एन्क्रिप्शन', 'कुंजी और JWK स्टूडियो'],
      capabilities: [
        'PEM, X.509, JWK या JWKS कुंजियों से कॉम्पैक्ट JWS टोकन (HS*, RS*, PS*, ES*, EdDSA) की जांच और सत्यापन',
        'स्वतंत्र सिग्नेचर और क्लेम जांच के साथ RFC 7519 और OIDC क्लेम तालिका',
        'ब्राउज़र Web Crypto के ज़रिए स्थानीय रूप से JWS साइन और कॉम्पैक्ट JWE एन्क्रिप्ट/डिक्रिप्ट करें',
        'कुंजी निर्माण, PEM/JWK रूपांतरण और RFC 7638 SHA-256 JWK थंबप्रिंट के लिए कुंजी स्टूडियो',
        'स्पष्ट रिमोट अपवाद: केवल “JWKS URL प्राप्त करें” पर क्लिक करने पर आपका ब्राउज़र सीधे रिमोट सर्वर से संपर्क करता है',
      ],
      searchTerms: ['टोकन', 'हस्ताक्षर', 'सत्यापन', 'एन्क्रिप्ट', 'कुंजी'],
    },
    sse: {
      title: 'SSE स्ट्रीम व्यूअर',
      navLabel: 'SSE',
      shortDescription:
        'SSE कैप्चर को एक-एक इवेंट करके दोबारा चलाएं और OpenAI या Anthropic का स्ट्रीम टेक्स्ट पुनः बनाएं।',
      metaTitle: guides.tools.sse.title,
      metaDescription: guides.tools.sse.task,
      highlights: ['इवेंट टाइमलाइन', 'स्थानीय रीप्ले', 'टेक्स्ट डेल्टा'],
      capabilities: [
        'WHATWG SSE फ़्रेमिंग के अनुसार पेस्ट या इम्पोर्ट किए गए UTF-8 Server-Sent Events कैप्चर को पार्स करें',
        'लाइव नेटवर्क कनेक्शन खोले बिना इवेंट और कमेंट/कंट्रोल ब्लॉक की जांच करें',
        'इवेंट टाइमलाइन को चरण-दर-चरण चलाएं और OpenAI या Anthropic टेक्स्ट डेल्टा स्थानीय रूप से जोड़ें',
      ],
      searchTerms: ['स्ट्रीम', 'इवेंट', 'रीप्ले'],
    },
    'prompt-diff': {
      title: 'प्रॉम्प्ट अंतर (Diff)',
      navLabel: 'प्रॉम्प्ट Diff',
      shortDescription:
        'प्रॉम्प्ट या अन्य टेक्स्ट की पंक्ति या शब्द के अनुसार स्थानीय हाइलाइट और रिक्त-स्थान विकल्पों के साथ तुलना करें।',
      metaTitle: guides.tools['prompt-diff'].title,
      metaDescription: guides.tools['prompt-diff'].task,
      highlights: ['पंक्ति और शब्द अंतर', 'रिक्त-स्थान विकल्प', 'परिणाम कॉपी करें'],
      capabilities: [
        'रंग-कोडित हाइलाइट के साथ दो प्रॉम्प्ट या टेक्स्ट ड्राफ़्ट की स्थानीय रूप से पंक्ति या शब्द स्तर पर तुलना करें',
        'पंक्ति के किनारों या शब्दों के रिक्त स्थान अनदेखा करने का विकल्प चुनें और फ़ॉर्मेट किया गया अंतर कॉपी करें',
        'ब्राउज़र में सीमित अंतर बजट ताकि बड़े इनपुट कभी टैब को फ्रीज़ न करें',
      ],
      searchTerms: ['तुलना', 'अंतर', 'रिक्त स्थान'],
    },
    data: {
      title: 'JSON, YAML और TOML कन्वर्टर',
      navLabel: 'डेटा कन्वर्टर',
      shortDescription:
        'JSON, YAML और TOML को आपस में बदलें, या दो दस्तावेज़ों की तुलना करके बदल चुके मान सटीक देखें।',
      metaTitle: 'JSON, YAML और TOML कन्वर्टर — tools.fogapps.com',
      metaDescription:
        'JSON, YAML और TOML कॉन्फ़िगरेशन को बदलें और संरचित मानों की ब्राउज़र में स्थानीय रूप से तुलना करें।',
      highlights: ['फ़ॉर्मेट', 'JSON मिनिफ़ाई', 'मानों की तुलना'],
      capabilities: [
        'JSON, YAML और TOML के बीच साफ़ रूपांतरण करें और स्थानीय रूप से JSON फ़ॉर्मेट या मिनिफ़ाई करें',
        'ऑब्जेक्ट पाथ और ऐरे इंडेक्स के आधार पर दो दस्तावेज़ों की तुलना करके मान या कुंजी-क्रम बदलाव पहचानें',
        'कॉन्फ़िगरेशन फ़ाइलें या गोपनीय डेटा अपलोड किए बिना पूरी तरह मेमोरी में चलता है',
      ],
      searchTerms: ['फ़ॉर्मेट', 'मिनिफ़ाई', 'कन्वर्टर'],
    },
    time: {
      title: 'टाइमस्टैम्प और क्रॉन',
      navLabel: 'समय और क्रॉन',
      shortDescription:
        'Unix टाइमस्टैम्प को स्थानीय समय में बदलें या किसी भी IANA समय क्षेत्र में क्रॉन शेड्यूल का पूर्वावलोकन करें।',
      metaTitle: 'टाइमस्टैम्प और क्रॉन — tools.fogapps.com',
      metaDescription:
        'Unix सेकंड/मिलीसेकंड और ISO 8601 टाइमस्टैम्प बदलें, DST संक्रमण जांचें और स्थानीय रूप से क्रॉन शेड्यूल देखें।',
      highlights: ['Unix समय', 'ISO 8601', 'समय क्षेत्र'],
      capabilities: [
        'सभी IANA समय क्षेत्रों में Unix सेकंड, मिलीसेकंड, ऑफ़सेट सहित ISO 8601 और स्थानीय दिनांक/समय बदलें',
        'डेलाइट सेविंग टाइम के अंतराल और अस्पष्ट ओवरलैप को सटीक रूप से पहचानें',
        'चयनित समय क्षेत्र में किसी भी मानक पांच-फ़ील्ड क्रॉन एक्सप्रेशन के अगले पांच रन देखें',
      ],
      searchTerms: ['दिनांक', 'समय क्षेत्र', 'घड़ी'],
    },
    ids: {
      title: 'ID जनरेटर और इंस्पेक्टर',
      navLabel: 'ID टूल',
      shortDescription:
        'UUID v4/v7, ULID या NanoID के बैच बनाएं। प्रारूप जांचें और एम्बेडेड टाइमस्टैम्प पढ़ें।',
      metaTitle: 'ID जनरेटर और इंस्पेक्टर — tools.fogapps.com',
      metaDescription:
        'UUID v4, UUID v7, ULID और NanoID के बैच बनाएं और एम्बेडेड टाइमस्टैम्प की ब्राउज़र में स्थानीय जांच करें।',
      highlights: ['UUID v4 और v7', 'ULID', 'NanoID'],
      capabilities: [
        'ब्राउज़र CSPRNG का उपयोग करके 1 से 1,000 तक UUID v4, UUID v7, ULID या 21-अक्षर NanoID बैच बनाएं',
        'पहचानकर्ता संरचना, संस्करण/वेरिएंट बिट्स जांचें और UUID v7 व ULID से निर्माण समय निकालें',
        'कोई सर्वर अनुरोध नहीं और किसी पहचानकर्ता की लॉगिंग नहीं',
      ],
      searchTerms: ['यादृच्छिक', 'पहचानकर्ता', 'बैच'],
    },
    schema: {
      title: 'JSON Schema ↔ Pydantic',
      navLabel: 'स्कीमा',
      shortDescription:
        'JSON Schema को Pydantic v2 मॉडल में बदलें या स्टैटिक Python घोषणाओं से स्कीमा निकालें।',
      metaTitle: 'JSON Schema ↔ Pydantic — tools.fogapps.com',
      metaDescription:
        'Python चलाए बिना स्थानीय रूप से JSON Schema ऑब्जेक्ट मॉडल और स्टैटिक Pydantic v2 Python घोषणाओं के बीच रूपांतरण करें।',
      highlights: ['नेस्टेड मॉडल', 'उपनाम (Aliases)', 'फ़ील्ड सीमाएं'],
      capabilities: [
        'JSON Schema ऑब्जेक्ट परिभाषाओं और $defs संदर्भों से Pydantic v2 BaseModel घोषणाएं बनाएं',
        'Python चलाए बिना इन-ब्राउज़र Lezer पार्सर से स्टैटिक Python क्लास घोषणाओं का JSON Schema निकालें',
        'टाइप कोअर्शन, वैकल्पिक डिफ़ॉल्ट और अतिरिक्त फ़ील्ड व्यवहार पर अर्थगत चेतावनियां दिखाएं',
      ],
      searchTerms: ['मॉडल', 'सत्यापन', 'स्कीमा'],
    },
    trace: {
      title: 'एजेंट ट्रेस व्यूअर',
      navLabel: 'एजेंट ट्रेस',
      shortDescription:
        'टूल कॉल, परिणामों और स्पैन के ज़रिए बातचीत को ट्रैक करें। त्रुटियां फ़िल्टर करें और उपयोग जांचें।',
      metaTitle: guides.tools.trace.title,
      metaDescription: guides.tools.trace.task,
      highlights: ['टूल कॉल', 'स्पैन', 'उपयोग'],
      capabilities: [
        'रिकॉर्ड किए गए JSON या JSONL चैट संदेश, टूल कॉल, परिणाम और स्पैन लॉग स्थानीय रूप से इम्पोर्ट करें',
        'प्रविष्टि प्रकार, त्रुटि स्थिति या खोज टेक्स्ट से फ़िल्टर करें और नेस्टेड पैरेंट/चाइल्ड स्पैन देखें',
        'लॉग अपलोड किए बिना पूर्ण संरचित पेलोड और रिपोर्ट किए गए टोकन उपयोग की जांच करें',
      ],
      searchTerms: ['एजेंट', 'डीबग', 'बातचीत'],
    },
    mcp: {
      title: 'MCP लॉग इंस्पेक्टर',
      navLabel: 'MCP लॉग',
      shortDescription:
        'रिकॉर्ड किए गए MCP ट्रैफ़िक की जांच करें। अनुरोधों को उत्तरों से मिलाएं और टूल व प्रोटोकॉल त्रुटियों में अंतर करें।',
      metaTitle: guides.tools.mcp.title,
      metaDescription: guides.tools.mcp.task,
      highlights: ['tools/list', 'tools/call', 'इनपुट स्कीमा'],
      capabilities: [
        'लाइव MCP सर्वर से जुड़े बिना रिकॉर्ड किए गए MCP JSON या JSONL ट्रैफ़िक को स्थानीय रूप से इम्पोर्ट करें',
        'ID के ज़रिए JSON-RPC अनुरोध और प्रतिक्रियाएं जोड़ें और प्रोटोकॉल व टूल निष्पादन त्रुटियों को अलग करें',
        'tools/call आह्वानों को tools/list से प्राप्त इनपुट स्कीमा के साथ क्रॉस-रेफ़रेंस करें',
      ],
      searchTerms: ['प्रोटोकॉल', 'सर्वर', 'कॉल'],
    },
    tokenizer: {
      title: 'टोकन काउंटर',
      navLabel: 'टोकनाइज़र',
      shortDescription:
        'cl100k_base और o200k_base टोकन गिनती की तुलना करें और देखें कि प्रत्येक एन्कोडिंग टेक्स्ट को कैसे बांटती है।',
      metaTitle: guides.tools.tokenizer.title,
      metaDescription: guides.tools.tokenizer.task,
      highlights: ['टोकन ID', 'UTF-8 बाइट्स', 'तुलना'],
      capabilities: [
        'समर्पित Web Worker में स्थानीय रूप से cl100k_base और o200k_base BPE टोकनाइज़ेशन चलाएं',
        'दृश्य रिक्त-स्थान चिह्नों के साथ टोकन गिनती, बाइट लंबाई और टुकड़ों की सीमाओं की तुलना करें',
        'किसी मॉडल API को कॉल किए बिना 128 KiB UTF-8 सीमा तक पूर्ण टोकन ID सूची कॉपी करें',
      ],
      searchTerms: ['गिनती', 'टोकन', 'प्रॉम्प्ट'],
    },
    messages: {
      title: 'LLM अनुरोध कन्वर्टर',
      navLabel: 'LLM अनुरोध',
      shortDescription:
        'OpenAI Chat Completions, Responses, Anthropic Messages और Gemini SDK प्रारूपों के बीच अनुरोध बदलें।',
      metaTitle: guides.tools.messages.title,
      metaDescription: guides.tools.messages.task,
      highlights: ['टेक्स्ट', 'टूल कॉल', 'फ़ील्ड जांच'],
      capabilities: [
        'सभी 12 प्रारूप दिशाओं में टेक्स्ट संदेशों और पूर्ण क्लाइंट फ़ंक्शन कॉल को स्थानीय रूप से परिवर्तित करें',
        'टूल कॉल/परिणाम ID युग्मन सत्यापित करें और रूपांतरण से पहले असमर्थित फ़ील्ड अस्वीकार करें',
        'मॉडल ID, सिस्टम निर्देश, टोकन सीमा और स्ट्रीमिंग फ़्लैग पर प्रदाता-विशिष्ट चेतावनियां दिखाएं',
      ],
      searchTerms: ['chat completions', 'प्रोटोकॉल', 'बदलें'],
    },
  },
  pwa: {
    install: 'इंस्टॉल करें',
    installIos: 'इंस्टॉल करें (iOS)',
    iosGuideRegion: 'iOS इंस्टॉलेशन मार्गदर्शिका',
    iosGuideTitle: 'iOS पर स्टैंडअलोन ऐप के रूप में इंस्टॉल करें',
    iosGuideBody:
      'Safari में साझा करें → होम स्क्रीन में जोड़ें पर टैप करें। इंस्टॉल करने के बाद ऑनलाइन रहते हुए होम स्क्रीन ऐप को एक बार खोलें ताकि सभी टूल ऑफ़लाइन काम करें।',
    close: 'बंद करें',
    updateReady:
      'आपके काम में बाधा डाले बिना नया संस्करण तैयार है। अपना काम सहेजें, tools.fogapps.com के सभी टैब या विंडो बंद करें और अपडेट करने के लिए फिर से खोलें।',
  },
  errorBoundary: {
    badge: 'टूल लोड विफल',
    offlineTitle: 'आप अभी ऑफ़लाइन हैं',
    onlineTitle: 'यह टूल मॉड्यूल लोड नहीं हो सका',
    offlineBody: 'इस टूल को लोड करने के लिए नेटवर्क कनेक्शन आवश्यक है। पुनः कनेक्ट करें और फिर प्रयास करें।',
    onlineBody:
      'नेटवर्क समस्या या नए संस्करण की तैनाती के कारण अनुरोध विफल हो गया। इस टूल को दोबारा लोड करें या नवीनतम संस्करण के लिए पृष्ठ रीलोड करें।',
    retry: 'पुनः प्रयास करें',
    reload: 'पृष्ठ रीलोड करें',
    backToAll: 'सभी टूल पर वापस जाएं',
  },
  notFound: {
    metaTitle: '404 — टूल नहीं मिला | tools.fogapps.com',
    title: 'टूल नहीं मिला',
    description:
      'इस पथ पर कोई टूल उपलब्ध नहीं है। उपलब्ध वर्कबेंच चुनने के लिए टूल हब पर वापस जाएं।',
    backButton: 'सभी टूल पर वापस जाएं',
  },
  footer: {
    note: 'स्थानीय प्रोसेसिंग · बिना लॉगिन',
    blogLink: 'ब्लॉग',
  },
  workbenches: {
    ...core,
    ...ai,
    ...crypto,
  },
};

export default hi;
