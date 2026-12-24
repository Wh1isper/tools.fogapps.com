import ai from '../workbenches/ai/ar';
import core from '../workbenches/core/ar';
import crypto from '../workbenches/crypto/ar';
import type { AppMessages } from './en';

const ar: AppMessages = {
  seo: {
    siteTitle: 'tools.fogapps.com — أدوات مطورين محلية بالكامل',
    siteDescription:
      'أدوات مطورين تعمل محلياً في المتصفح: Base64 وJWT وJOSE وتدفقات SSE ومقارنة الموجّهات وJSON/YAML/TOML والطوابع الزمنية/Cron والمعرّفات وPydantic/JSON Schema وتتبع الوكلاء وسجلات MCP ورموز BPE وتحويل طلبات LLM.',
    ogTitle: 'tools.fogapps.com — أدوات مطورين محلية بالكامل',
    ogDescription:
      'أدوات مطورين سريعة تعمل محلياً في المتصفح عبر واجهات Web APIs وWeb Crypto الأصلية. تبقى بياناتك على جهازك.',
    twitterDescription:
      'أدوات مطورين محلية من Wh1isper: Base64 وJWT/JOSE وصيغ البيانات وCron والرموز وبروتوكولات LLM.',
  },
  nav: {
    skipToContent: 'الانتقال إلى المحتوى الرئيسي',
    allTools: 'جميع الأدوات',
    chooseTool: 'اختر أداة',
    toolNavigation: 'التنقل بين الأدوات',
    localOnly: 'محلي فقط',
    localOnlyTitle:
      'يعالج المدخلات محلياً عبر Web APIs وWeb Crypto (جلب رابط JWKS الصريح داخل أداة JWT هو الطلب الخارجي الوحيد)',
    languageLabel: 'تغيير اللغة',
    followBrowser: 'لغة المتصفح ({language})',
    loadError: 'تعذر تحميل حزمة اللغة. يرجى المحاولة مجدداً.',
    retry: 'إعادة المحاولة',
    loading: 'جارٍ التحميل…',
  },
  hub: {
    headline: 'أدوات المطورين داخل متصفحك',
    description:
      'قارن الإعدادات وأعد تشغيل التدفقات وافحص الرموز أو استدعاءات الأدوات محلياً. تبقى مدخلاتك على هذا الجهاز.',
    filterPlaceholder: 'ابحث عن أداة: JSON، Cron، Gemini…',
    filterClear: 'مسح',
    noMatches: 'لا توجد أدوات تطابق هذا الفلتر.',
    countLabel: '{shown} من أصل {total} أداة',
    quickAccess: 'وصول سريع',
    favorites: 'المفضلة',
    recent: 'الأخيرة',
    availableTools: 'الأدوات المتاحة',
    addFavorite: 'إضافة {tool} إلى المفضلة',
    removeFavorite: 'إزالة {tool} من المفضلة',
    openTool: 'فتح {tool}',
    staticRuntimeNote:
      'يعمل محلياً في متصفحك عبر واجهات Web APIs وWeb Crypto الأصلية. فعّل JavaScript لاستخدام مساحة العمل التفاعلية.',
    staticJwtRuntimeNote:
      'يعمل محلياً في متصفحك عبر Web Crypto. وحده النقر على «جلب رابط JWKS» يرسل طلباً شبكياً مباشراً وصريحاً من متصفحك؛ ولا يتم تخزين الاستجابات مؤقتاً أبداً.',
  },
  categories: {
    encoding: 'الترميز والرموز',
    data: 'البيانات والمخططات',
    time: 'الوقت والمعرّفات',
    streaming: 'التدفقات والتتبع',
    ai: 'أدوات الذكاء الاصطناعي',
  },
  tools: {
    base64: {
      title: 'أداة Base64',
      navLabel: 'Base64',
      shortDescription:
        'ترميز وفك ترميز النصوص وبيانات الهكس والملفات وروابط Data URL، مع التبديل بين Base64 القياسي وBase64URL.',
      metaTitle: 'أداة Base64 — tools.fogapps.com',
      metaDescription:
        'أداة محلية متوافقة مع RFC 4648 لترميز وفك ترميز Base64 وBase64URL للنصوص UTF-8 وبايتات Hex والملفات وData URL.',
      highlights: ['قياسي وURL-Safe', 'UTF-8 وبايتات Hex', 'الملفات وData URL'],
      capabilities: [
        'ترميز وفك ترميز وفق RFC 4648 القياسي (+ / =) وBase64URL (- _)',
        'تحويل ثنائي الاتجاه بين نص UTF-8 وبايتات Hex مع خيار التفاف الأسطر 64 حرفاً لـ PEM أو 76 حرفاً لـ MIME',
        'فك ترميز مرن مع حشو تلقائي بالإضافة إلى تحقق صارم من البتات الختامية القياسية في RFC 4648',
        'ترميز الملفات محلياً إلى Base64 / Data URL مع معاينة الصور واكتشاف نوع MIME عبر البايتات السحرية',
      ],
      searchTerms: ['ترميز', 'فك الترميز', 'ملف', 'صورة'],
    },
    jwt: {
      title: 'أداة JWT وJOSE',
      navLabel: 'JWT',
      shortDescription:
        'فحص وتوقيع والتحقق من JWS وتشفير أو فك تشفير JWE وتحويل المفاتيح بين PEM وJWK.',
      metaTitle: 'أداة JWT وJOSE — tools.fogapps.com',
      metaDescription:
        'أداة محلية متوافقة مع RFC لرموز JWT وJWS وJWE وJWK عبر Web Crypto في المتصفح، مع خيار صريح لجلب رابط JWKS.',
      highlights: ['فحص وتوقيع JWS', 'تشفير وفك JWE', 'استوديو المفاتيح وJWK'],
      capabilities: [
        'فحص والتحقق من رموز JWS المدمجة (HS* وRS* وPS* وES* وEdDSA) باستخدام مفاتيح PEM أو X.509 أو JWK أو JWKS',
        'جدول مشروح لحقول RFC 7519 وOIDC مع تحقق مستقل للتوقيع والادعاءات',
        'توقيع JWS وتشفير/فك تشفير رموز JWE المدمجة محلياً عبر Web Crypto في المتصفح',
        'استوديو المفاتيح وJWK لتوليد المفاتيح وتحويل PEM/JWK وحساب بصمات SHA-256 وفق RFC 7638',
        'استثناء خارجي صريح: وحده النقر على «جلب رابط JWKS» يتصل مباشرة بخادم بعيد من متصفحك',
      ],
      searchTerms: ['رمز', 'توقيع', 'تحقق', 'تشفير', 'مفتاح'],
    },
    sse: {
      title: 'عارض تدفقات SSE',
      navLabel: 'SSE',
      shortDescription:
        'أعد تشغيل سجل SSE حدثاً تلو الآخر وأعد تجميع النص المتدفق من OpenAI أو Anthropic.',
      metaTitle: 'عارض تدفقات SSE — tools.fogapps.com',
      metaDescription:
        'فحص وإعادة تشغيل تسجيلات تدفقات Server-Sent Events محلياً في متصفحك.',
      highlights: ['الخط الزمني للأحداث', 'إعادة تشغيل محلية', 'تجميع النصوص'],
      capabilities: [
        'تحليل تسجيلات UTF-8 لتدفقات Server-Sent Events الملصقة أو المستوردة وفق مواصفات WHATWG SSE',
        'فحص الأحداث المرسلة وكتل التعليقات والتحكم دون فتح أي اتصال شبكي حي',
        'التنقل خطوة بخطوة أو تشغيل الخط الزمني وإعادة بناء فروق النصوص من OpenAI أو Anthropic محلياً',
      ],
      searchTerms: ['أحداث', 'إعادة تشغيل', 'خط زمني'],
    },
    'prompt-diff': {
      title: 'مقارنة الموجّهات',
      navLabel: 'مقارنة النصوص',
      shortDescription:
        'قارن الموجّهات أو النصوص سطراً بسطر أو كلمة بكلمة مع تمييز محلي وخيارات للمسافات البيضاء.',
      metaTitle: 'مقارنة الموجّهات — tools.fogapps.com',
      metaDescription:
        'قارن التغييرات في الموجّهات والنصوص سطراً بسطر أو كلمة بكلمة محلياً في المتصفح.',
      highlights: ['مقارنة أسطر وكلمات', 'خيارات المسافات', 'نسخ النتيجة'],
      capabilities: [
        'مقارنة موجّهين أو مسودتي نص محلياً حسب السطر أو الكلمة مع تمييز لوني واضح',
        'تبديل تجاهل المسافات عند أطراف الأسطر أو بين الكلمات ونسخ ناتج المقارنة المنسق',
        'ميزانية حسابية محدودة داخل المتصفح لضمان عدم تجمد التبويب مع النصوص الكبيرة',
      ],
      searchTerms: ['مقارنة', 'نص', 'مسافات'],
    },
    data: {
      title: 'محول JSON وYAML وTOML',
      navLabel: 'محول البيانات',
      shortDescription:
        'حوّل بين JSON وYAML وTOML، أو قارن مستندين لمعرفة القيم التي تغيرت بدقة.',
      metaTitle: 'محول JSON وYAML وTOML — tools.fogapps.com',
      metaDescription:
        'تحويل ملفات إعدادات JSON وYAML وTOML ومقارنة القيم المهيكلة محلياً في المتصفح.',
      highlights: ['تنسيق', 'ضغط JSON', 'مقارنة القيم'],
      capabilities: [
        'تحويل نظيف بين JSON وYAML وTOML بالإضافة إلى تنسيق أو ضغط JSON محلياً',
        'مقارنة مستندين مهيكلين حسب مسار الكائن وفهرس المصفوفة لتحديد تغيرات القيم أو ترتيب المفاتيح',
        'يعمل بالكامل في الذاكرة دون رفع ملفات الإعدادات أو الأسرار',
      ],
      searchTerms: ['تنسيق', 'ضغط', 'محول'],
    },
    time: {
      title: 'الطوابع الزمنية وCron',
      navLabel: 'الوقت وCron',
      shortDescription:
        'حوّل طوابع Unix الزمنية إلى التوقيت المحلي أو عاين مواعيد تشغيل Cron في أي منطقة زمنية من IANA.',
      metaTitle: 'الطوابع الزمنية وCron — tools.fogapps.com',
      metaDescription:
        'تحويل ثواني وملي ثواني Unix وISO 8601 وفحص تحولات التوقيت الصيفي ومعاينة جداول Cron محلياً.',
      highlights: ['توقيت Unix', 'ISO 8601', 'المناطق الزمنية'],
      capabilities: [
        'تحويل ثواني Unix وملي ثواني Unix وصيغة ISO 8601 مع الإزاحة والتاريخ المحلي عبر مناطق IANA الزمنية',
        'اكتشاف فجوات التوقيت الصيفي والتداخلات الملتبسة بدقة',
        'معاينة التشغيلات الخمس القادمة لأي تعبير Cron قياسي من خمسة حقول في المنطقة الزمنية المختارة',
      ],
      searchTerms: ['تاريخ', 'منطقة زمنية', 'ساعة'],
    },
    ids: {
      title: 'مولد وفاحص المعرّفات',
      navLabel: 'المعرّفات',
      shortDescription:
        'ولّد دفعات من UUID v4/v7 أو ULID أو NanoID وافحص صيغها واقرأ الطوابع الزمنية المضمنة.',
      metaTitle: 'مولد وفاحص المعرّفات — tools.fogapps.com',
      metaDescription:
        'توليد دفعات UUID v4 وUUID v7 وULID وNanoID وفحص الطوابع الزمنية المضمنة محلياً في المتصفح.',
      highlights: ['UUID v4 وv7', 'ULID', 'NanoID'],
      capabilities: [
        'توليد دفعات من 1 إلى 1,000 معرّف UUID v4 أو UUID v7 أو ULID أو NanoID بطول 21 حرفاً عبر مولد الأمان في المتصفح',
        'فحص بنية المعرّف وبتات الإصدار والنسخة واستخراج وقت الإنشاء المضمن من UUID v7 وULID',
        'دون أي طلبات خادم أو تسجيل للمعرّفات',
      ],
      searchTerms: ['عشوائي', 'معرف', 'دفعة'],
    },
    schema: {
      title: 'JSON Schema ↔ Pydantic',
      navLabel: 'المخططات',
      shortDescription:
        'حوّل مخطط JSON Schema إلى نموذج Pydantic v2 أو استخرج مخططاً من تعريفات Python الساكنة.',
      metaTitle: 'JSON Schema ↔ Pydantic — tools.fogapps.com',
      metaDescription:
        'التحويل المحلي بين نماذج JSON Schema وتعريفات Pydantic v2 الساكنة في Python دون تشغيل Python.',
      highlights: ['نماذج متداخلة', 'أسماء بديلة', 'قيود الحقول'],
      capabilities: [
        'توليد تعريفات Pydantic v2 BaseModel من تعريفات كائنات JSON Schema ومراجع $defs',
        'استخراج JSON Schema من تعريفات فئات Python الساكنة بمحلل Lezer داخل المتصفح دون تنفيذ Python',
        'إبراز التنبيهات الدلالية حول تحويل الأنواع والقيم الافتراضية الاختيارية والحقول الإضافية',
      ],
      searchTerms: ['نموذج', 'تحقق', 'مخطط'],
    },
    trace: {
      title: 'عارض تتبع الوكلاء',
      navLabel: 'تتبع الوكلاء',
      shortDescription:
        'تتبع المحادثة عبر استدعاءات الأدوات والنتائج والنطاقات، مع تصفية الأخطاء وفحص الاستهلاك.',
      metaTitle: 'عارض تتبع الوكلاء — tools.fogapps.com',
      metaDescription:
        'استيراد سجلات تتبع الوكلاء JSON أو JSONL محلياً لربط استدعاءات الأدوات وفحص النطاقات وتصفية الأخطاء ومراجعة الاستخدام.',
      highlights: ['استدعاءات الأدوات', 'النطاقات', 'الاستهلاك'],
      capabilities: [
        'استيراد رسائل المحادثة واستدعاءات الأدوات والنتائج وسجلات النطاقات بصيغتي JSON أو JSONL محلياً',
        'التصفية حسب نوع السجل أو حالة الخطأ أو نص البحث مع عرض تداخل النطاقات الأب والابن',
        'فحص الحمولات المهيكلة الكاملة واستهلاك الرموز المبلّغ عنه دون رفع السجلات',
      ],
      searchTerms: ['وكيل', 'تصحيح', 'محادثة'],
    },
    mcp: {
      title: 'فاحص سجلات MCP',
      navLabel: 'سجلات MCP',
      shortDescription:
        'افحص حركة MCP المسجلة، واربط الطلبات بالردود، وميّز أخطاء الأدوات عن أخطاء البروتوكول.',
      metaTitle: 'فاحص سجلات MCP — tools.fogapps.com',
      metaDescription:
        'فحص سجلات JSON-RPC لبروتوكول Model Context Protocol محلياً مع مطابقة الطلبات بالردود ومخططات الأدوات.',
      highlights: ['tools/list', 'tools/call', 'مخططات الإدخال'],
      capabilities: [
        'استيراد حركة MCP المسجلة بصيغة JSON أو JSONL محلياً دون الاتصال بخادم MCP حي',
        'ربط طلبات وردود JSON-RPC حسب المعرّف وفصل أخطاء البروتوكول عن أخطاء تنفيذ الأداة',
        'مطابقة استدعاءات tools/call مع مخططات الإدخال المكتشفة في tools/list',
      ],
      searchTerms: ['بروتوكول', 'خادم', 'استدعاءات'],
    },
    tokenizer: {
      title: 'عداد الرموز',
      navLabel: 'محلل الرموز',
      shortDescription:
        'قارن عدد رموز cl100k_base وo200k_base وشاهد كيف يقسّم كل ترميز النص نفسه.',
      metaTitle: 'عداد الرموز — tools.fogapps.com',
      metaDescription:
        'مقارنة عدد رموز BPE وقطعها ومعرّفاتها لـ cl100k_base وo200k_base محلياً داخل Web Worker.',
      highlights: ['معرّفات الرموز', 'بايتات UTF-8', 'مقارنة'],
      capabilities: [
        'تشغيل تحليل رموز BPE لـ cl100k_base وo200k_base محلياً داخل Web Worker مخصص',
        'مقارنة عدد الرموز وأطوال البايت وحدود القطع مع علامات واضحة للمسافات البيضاء',
        'نسخ قائمة معرّفات الرموز الكاملة حتى حد 128 كيلوبايت UTF-8 دون استدعاء أي واجهة برمجية لنموذج',
      ],
      searchTerms: ['عد', 'رموز', 'موجه'],
    },
    messages: {
      title: 'محول طلبات LLM',
      navLabel: 'طلبات LLM',
      shortDescription:
        'حوّل الطلبات بين OpenAI Chat Completions وResponses وAnthropic Messages وصيغة Gemini SDK.',
      metaTitle: 'محول طلبات LLM — tools.fogapps.com',
      metaDescription:
        'تحويل JSON لطلبات LLM محلياً بين OpenAI Chat Completions وResponses وAnthropic Messages وGemini generateContent.',
      highlights: ['نصوص', 'استدعاءات أدوات', 'فحص الحقول'],
      capabilities: [
        'تحويل الرسائل النصية واستدعاءات دوال العميل المكتملة محلياً عبر جميع الاتجاهات الاثني عشر',
        'التحقق من تطابق معرّفات استدعاءات ونتائج الأدوات ورفض الحقول غير المدعومة قبل التحويل',
        'إظهار تحذيرات خاصة بكل مزوّد حول معرّفات النماذج وتعليمات النظام وحدود الرموز وخيارات البث',
      ],
      searchTerms: ['chat completions', 'بروتوكول', 'تحويل'],
    },
  },
  pwa: {
    install: 'تثبيت',
    installIos: 'تثبيت (iOS)',
    iosGuideRegion: 'دليل التثبيت على iOS',
    iosGuideTitle: 'التثبيت كتطبيق مستقل على iOS',
    iosGuideBody:
      'في Safari، اضغط مشاركة ← إضافة إلى الشاشة الرئيسية. بعد التثبيت، افتح التطبيق من الشاشة الرئيسية مرة واحدة أثناء الاتصال بالإنترنت لكي تعمل جميع الأدوات دون اتصال.',
    close: 'إغلاق',
    updateReady:
      'يتوفر إصدار جديد دون مقاطعة عملك. احفظ عملك وأغلق جميع تبويبات ونوافذ tools.fogapps.com ثم أعد فتحها للتحديث.',
  },
  errorBoundary: {
    badge: 'فشل تحميل الأداة',
    offlineTitle: 'أنت غير متصل بالإنترنت حالياً',
    onlineTitle: 'تعذر تحميل وحدة هذه الأداة',
    offlineBody: 'تحتاج هذه الأداة إلى اتصال بالشبكة لتحميلها. أعد الاتصال ثم حاول مجدداً.',
    onlineBody:
      'فشل الطلب بسبب مشكلة في الشبكة أو نشر إصدار جديد. أعد محاولة تحميل الأداة أو أعد تحميل الصفحة للحصول على أحدث إصدار.',
    retry: 'إعادة المحاولة',
    reload: 'إعادة تحميل الصفحة',
    backToAll: 'العودة إلى جميع الأدوات',
  },
  notFound: {
    metaTitle: '404 — الأداة غير موجودة | tools.fogapps.com',
    title: 'الأداة غير موجودة',
    description:
      'لا توجد أي أداة متاحة على هذا المسار. عُد إلى صفحة الأدوات لاختيار أداة متوفرة.',
    backButton: 'العودة إلى جميع الأدوات',
  },
  footer: {
    note: 'معالجة محلية · بدون تسجيل دخول',
    blogLink: 'المدونة',
  },
  workbenches: {
    ...core,
    ...ai,
    ...crypto,
  },
};

export default ar;
