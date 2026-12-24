import ai from '../workbenches/ai/tr';
import core from '../workbenches/core/tr';
import crypto from '../workbenches/crypto/tr';
import type { AppMessages } from './en';

const tr: AppMessages = {
  seo: {
    siteTitle: 'tools.fogapps.com — Yerel Geliştirici Araçları',
    siteDescription:
      'Base64, JWT ve JOSE, SSE akışları, istem farkları, JSON/YAML/TOML, zaman damgaları/cron, kimlikler, Pydantic/JSON Schema, ajan izleri, MCP günlükleri, BPE belirteçleri ve LLM istek dönüşümü için tarayıcıda çalışan yerel geliştirici araçları.',
    ogTitle: 'tools.fogapps.com — Yerel Geliştirici Araçları',
    ogDescription:
      'Yerleşik Web API ve Web Crypto ile çalışan hızlı, tarayıcı içi geliştirici araçları. Verileriniz cihazınızda kalır.',
    twitterDescription:
      'Wh1isper tarafından yerel geliştirici araçları: Base64, JWT/JOSE, veri biçimleri, cron, token ve LLM protokolleri.',
  },
  nav: {
    skipToContent: 'Ana içeriğe geç',
    allTools: 'Tüm araçlar',
    chooseTool: 'Bir araç seçin',
    toolNavigation: 'Araç gezinmesi',
    localOnly: 'Yalnızca Yerel',
    localOnlyTitle:
      'Girdileri Web API ve Web Crypto ile yerel olarak işler (JWT içindeki açık JWKS URL getirme isteği tek uzak istektir)',
    languageLabel: 'Dili değiştir',
    followBrowser: 'Tarayıcıyı izle ({language})',
    loadError: 'Dil paketi yüklenemedi. Lütfen tekrar deneyin.',
    retry: 'Tekrar dene',
    loading: 'Yükleniyor…',
  },
  hub: {
    headline: 'Tarayıcınızda çalışan geliştirici araçları',
    description:
      'Yapılandırmaları karşılaştırın, akışları yeniden oynatın ve token ya da araç çağrılarını yerel olarak inceleyin. Girdileriniz bu cihazda kalır.',
    filterPlaceholder: 'Araç bul: JSON, Cron, Gemini…',
    filterClear: 'Temizle',
    noMatches: 'Bu filtreyle eşleşen araç yok.',
    countLabel: '{total} araçtan {shown} tanesi',
    quickAccess: 'Hızlı erişim',
    favorites: 'Favoriler',
    recent: 'Son kullanılanlar',
    availableTools: 'Mevcut araçlar',
    addFavorite: '{tool} aracını favorilere ekle',
    removeFavorite: '{tool} aracını favorilerden çıkar',
    openTool: '{tool} aracını aç',
    staticRuntimeNote:
      'Yerleşik Web API ve Web Crypto ile tarayıcınızda yerel olarak çalışır. Etkileşimli çalışma alanını kullanmak için JavaScript’i etkinleştirin.',
    staticJwtRuntimeNote:
      'Web Crypto ile tarayıcınızda yerel olarak çalışır. Yalnızca “JWKS URL Getir” düğmesine tıklamak tarayıcınızdan doğrudan açık bir ağ isteği gönderir; yanıtlar asla önbelleğe alınmaz.',
  },
  categories: {
    encoding: 'Kodlama ve belirteçler',
    data: 'Veri ve şemalar',
    time: 'Zaman ve kimlikler',
    streaming: 'Akışlar ve izler',
    ai: 'Yapay zeka araçları',
  },
  tools: {
    base64: {
      title: 'Base64 Çalışma Alanı',
      navLabel: 'Base64',
      shortDescription:
        'Metin, onaltılık veri, dosya ve Data URL kodlayın veya çözün. Standart Base64 ile Base64URL arasında geçiş yapın.',
      metaTitle: 'Base64 Çalışma Alanı — tools.fogapps.com',
      metaDescription:
        'UTF-8 metin, hex baytlar, dosyalar ve Data URL için yerel RFC 4648 Base64 ve Base64URL çalışma alanı.',
      highlights: ['Standart ve URL-Safe', 'UTF-8 ve hex bayt', 'Dosya ve Data URL'],
      capabilities: [
        'RFC 4648 Standart (+ / =) ve Base64URL (- _) kodlama ve çözme',
        'İsteğe bağlı 64 karakter PEM veya 76 karakter MIME satır kaydırma ile çift yönlü UTF-8 ve hex bayt dönüşümü',
        'Otomatik doldurmalı esnek çözümleme ve katı RFC 4648 kanonik bitiş biti doğrulaması',
        'Görsel önizleme ve magic-byte MIME algılama ile yerel dosyadan Base64 / Data URL kodlama',
      ],
      searchTerms: ['kodla', 'çöz', 'dosya', 'görsel'],
    },
    jwt: {
      title: 'JWT ve JOSE Çalışma Alanı',
      navLabel: 'JWT',
      shortDescription:
        'JWS inceleyin, imzalayın ve doğrulayın, JWE şifreleyin veya çözün, anahtarları PEM ve JWK arasında dönüştürün.',
      metaTitle: 'JWT ve JOSE Çalışma Alanı — tools.fogapps.com',
      metaDescription:
        'Tarayıcı Web Crypto ile çalışan, isteğe bağlı açık JWKS URL getirmeli yerel RFC uyumlu JWT, JWS, JWE ve JWK çalışma alanı.',
      highlights: ['JWS Doğrula ve İmzala', 'JWE Şifrele ve Çöz', 'Anahtar ve JWK Stüdyosu'],
      capabilities: [
        'PEM, X.509, JWK veya JWKS anahtarlarıyla kompakt JWS belirteçlerini (HS*, RS*, PS*, ES*, EdDSA) inceleyin ve doğrulayın',
        'Bağımsız imza ve talep kontrolleriyle açıklamalı RFC 7519 ve OIDC talep tablosu',
        'Tarayıcı Web Crypto üzerinden yerel olarak JWS imzalayın ve kompakt JWE şifreleyin/çözün',
        'Anahtar üretimi, PEM/JWK dönüşümü ve RFC 7638 SHA-256 JWK parmak izi için Anahtar ve JWK Stüdyosu',
        'Açık uzak istek istisnası: yalnızca “JWKS URL Getir” düğmesine tıklamak tarayıcınızdan doğrudan uzak sunucuya bağlanır',
      ],
      searchTerms: ['imza', 'doğrula', 'şifrele', 'anahtar'],
    },
    sse: {
      title: 'SSE Akış Görüntüleyici',
      navLabel: 'SSE',
      shortDescription:
        'Kaydedilmiş SSE akışını olay olay yeniden oynatın ve OpenAI veya Anthropic metin çıktısını yeniden oluşturun.',
      metaTitle: 'SSE Akış Görüntüleyici — tools.fogapps.com',
      metaDescription:
        'Kaydedilmiş Server-Sent Events akışlarını tarayıcınızda yerel olarak inceleyin ve yeniden oynatın.',
      highlights: ['Olay zaman çizelgesi', 'Yerel oynatma', 'Metin deltaları'],
      capabilities: [
        'Yapıştırılan veya içe aktarılan UTF-8 Server-Sent Events kayıtlarını WHATWG SSE çerçevelemesine göre ayrıştırın',
        'Canlı ağ bağlantısı açmadan gönderilen olayları ve yorum/kontrol bloklarını inceleyin',
        'Olay zaman çizelgesini adım adım ilerletin veya oynatın ve OpenAI/Anthropic metin deltalarını yerel olarak birleştirin',
      ],
      searchTerms: ['olaylar', 'oynatma', 'zaman çizelgesi'],
    },
    'prompt-diff': {
      title: 'İstem Farkı (Prompt Diff)',
      navLabel: 'İstem Farkı',
      shortDescription:
        'İstemleri veya diğer metinleri satır ya da sözcük bazında yerel vurgulama ve boşluk ayarlarıyla karşılaştırın.',
      metaTitle: 'İstem Farkı — tools.fogapps.com',
      metaDescription:
        'İstem ve metin değişikliklerini satır veya sözcük düzeyinde tarayıcınızda yerel olarak karşılaştırın.',
      highlights: ['Satır ve sözcük farkı', 'Boşluk ayarları', 'Sonucu kopyala'],
      capabilities: [
        'İki istemi veya metin taslağını renkli vurgulamayla yerel olarak satır ya da sözcük bazında karşılaştırın',
        'Satır kenarı veya sözcük boşluklarını yok sayma seçeneğini açıp kapatın ve biçimli farkı kopyalayın',
        'Büyük girdilerin sekmeyi dondurmaması için tarayıcı içi sınırlı fark bütçesi',
      ],
      searchTerms: ['fark', 'karşılaştır', 'boşluk'],
    },
    data: {
      title: 'JSON, YAML ve TOML Dönüştürücü',
      navLabel: 'Veri Dönüştürücü',
      shortDescription:
        'JSON, YAML ve TOML arasında dönüşüm yapın ya da iki belgeyi karşılaştırıp değişen değerleri tam olarak görün.',
      metaTitle: 'JSON, YAML ve TOML Dönüştürücü — tools.fogapps.com',
      metaDescription:
        'JSON, YAML ve TOML yapılandırmalarını dönüştürün ve yapılandırılmış değerleri tarayıcınızda yerel olarak karşılaştırın.',
      highlights: ['Biçimlendir', 'JSON küçült', 'Değerleri karşılaştır'],
      capabilities: [
        'JSON, YAML ve TOML arasında temiz dönüşüm yapın ve JSON’u yerel olarak biçimlendirin veya küçültün',
        'Değer veya anahtar sırası değişikliklerini bulmak için iki belgeyi nesne yolu ve dizi dizinine göre karşılaştırın',
        'Yapılandırma dosyalarını veya gizli anahtarları yüklemeden tamamen bellekte çalışır',
      ],
      searchTerms: ['biçimlendir', 'küçült', 'dönüştürücü'],
    },
    time: {
      title: 'Zaman Damgaları ve Cron',
      navLabel: 'Zaman ve Cron',
      shortDescription:
        'Unix zaman damgalarını yerel saate çevirin veya herhangi bir IANA saat diliminde cron çalışma zamanlarını önizleyin.',
      metaTitle: 'Zaman Damgaları ve Cron — tools.fogapps.com',
      metaDescription:
        'Unix saniye/milisaniye ve ISO 8601 dönüştürün, yaz saati geçişlerini denetleyin ve cron takvimlerini yerel olarak önizleyin.',
      highlights: ['Unix zamanı', 'ISO 8601', 'Saat dilimleri'],
      capabilities: [
        'Tüm IANA saat dilimlerinde Unix saniye, milisaniye, ofsetli ISO 8601 ve yerel tarih/saat dönüşümü yapın',
        'Yaz saati uygulaması boşluklarını ve belirsiz çakışmaları doğru biçimde algılayın',
        'Seçilen saat diliminde standart beş alanlı cron ifadesinin sonraki beş çalışmasını önizleyin',
      ],
      searchTerms: ['tarih', 'saat dilimi', 'saat'],
    },
    ids: {
      title: 'Kimlik Üretici ve İnceleyici',
      navLabel: 'Kimlikler',
      shortDescription:
        'Toplu UUID v4/v7, ULID veya NanoID üretin. Biçimleri inceleyin ve gömülü zaman damgalarını okuyun.',
      metaTitle: 'Kimlik Üretici ve İnceleyici — tools.fogapps.com',
      metaDescription:
        'Toplu UUID v4, UUID v7, ULID ve NanoID üretin ve gömülü zaman damgalarını tarayıcınızda yerel olarak inceleyin.',
      highlights: ['UUID v4 ve v7', 'ULID', 'NanoID'],
      capabilities: [
        'Tarayıcı CSPRNG ile 1’den 1.000’e kadar UUID v4, UUID v7, ULID veya 21 karakterlik NanoID toplu üretin',
        'Kimlik yapısını, sürüm/varyant bitlerini inceleyin ve UUID v7 ile ULID içindeki üretim zamanını çıkarın',
        'Sunucu isteği yok ve kimlik kaydı tutulmaz',
      ],
      searchTerms: ['rastgele', 'kimlik', 'toplu'],
    },
    schema: {
      title: 'JSON Schema ↔ Pydantic',
      navLabel: 'Şema',
      shortDescription:
        'JSON Schema’yı Pydantic v2 modeline çevirin veya statik Python bildirimlerinden şema çıkarın.',
      metaTitle: 'JSON Schema ↔ Pydantic — tools.fogapps.com',
      metaDescription:
        'Python çalıştırmadan JSON Schema nesne modelleri ile statik Pydantic v2 Python bildirimleri arasında yerel dönüşüm yapın.',
      highlights: ['İç içe modeller', 'Takma adlar', 'Alan kısıtları'],
      capabilities: [
        'JSON Schema nesne tanımlarından ve $defs referanslarından Pydantic v2 BaseModel bildirimleri üretin',
        'Python çalıştırmadan tarayıcı içi Lezer ayrıştırıcısı ile statik Python sınıflarından JSON Schema çıkarın',
        'Tür zorlama, isteğe bağlı varsayılanlar ve fazladan alan işleme konusunda anlamsal uyarılar gösterin',
      ],
      searchTerms: ['model', 'doğrulama', 'şema'],
    },
    trace: {
      title: 'Ajan İz Görüntüleyici',
      navLabel: 'Ajan İzleri',
      shortDescription:
        'Bir konuşmayı araç çağrıları, sonuçlar ve span’ler üzerinden izleyin. Hataları filtreleyin ve kullanımı inceleyin.',
      metaTitle: 'Ajan İz Görüntüleyici — tools.fogapps.com',
      metaDescription:
        'Araç çağrılarını eşleştirmek, span’leri incelemek, hataları filtrelemek ve kullanımı görmek için JSON veya JSONL ajan izlerini yerel olarak içe aktarın.',
      highlights: ['Araç çağrıları', 'Span’ler', 'Kullanım'],
      capabilities: [
        'Kaydedilmiş JSON veya JSONL sohbet mesajlarını, araç çağrılarını, sonuçları ve span günlüklerini yerel olarak içe aktarın',
        'Kayıt türü, hata durumu veya arama metnine göre filtreleyin ve iç içe üst/alt span’leri girintileyin',
        'Günlükleri yüklemeden tam yapılandırılmış yükleri ve bildirilen token kullanımını inceleyin',
      ],
      searchTerms: ['ajan', 'hata ayıklama', 'konuşma'],
    },
    mcp: {
      title: 'MCP Günlük İnceleyici',
      navLabel: 'MCP Günlükleri',
      shortDescription:
        'Kaydedilmiş MCP trafiğini inceleyin. İstekleri yanıtlarla eşleştirin ve araç hatalarını protokol hatalarından ayırın.',
      metaTitle: 'MCP Günlük İnceleyici — tools.fogapps.com',
      metaDescription:
        'İstekleri yanıtlar ve araç şemalarıyla eşleştirerek kaydedilmiş Model Context Protocol JSON-RPC günlüklerini yerel olarak inceleyin.',
      highlights: ['tools/list', 'tools/call', 'Girdi şemaları'],
      capabilities: [
        'Canlı MCP sunucusuna bağlanmadan kaydedilmiş MCP JSON veya JSONL trafiğini yerel olarak içe aktarın',
        'JSON-RPC istek ve yanıtlarını kimliğe göre eşleştirin ve protokol hatalarını araç yürütme hatalarından ayırın',
        'tools/call çağrılarını tools/list içinde bulunan girdi şemalarıyla karşılaştırın',
      ],
      searchTerms: ['protokol', 'sunucu', 'çağrılar'],
    },
    tokenizer: {
      title: 'Token Sayacı',
      navLabel: 'Tokenizer',
      shortDescription:
        'cl100k_base ve o200k_base token sayılarını karşılaştırın ve her kodlamanın aynı metni nasıl böldüğünü görün.',
      metaTitle: 'Token Sayacı — tools.fogapps.com',
      metaDescription:
        'cl100k_base ve o200k_base BPE token sayılarını, parçalarını ve kimliklerini bir Web Worker içinde yerel olarak karşılaştırın.',
      highlights: ['Token kimlikleri', 'UTF-8 baytları', 'Karşılaştırma'],
      capabilities: [
        'cl100k_base ve o200k_base BPE ayrıştırmasını özel bir Web Worker içinde yerel olarak çalıştırın',
        'Görünür boşluk işaretleriyle token sayılarını, bayt uzunluklarını ve parça sınırlarını karşılaştırın',
        'Herhangi bir model API’sine bağlanmadan 128 KiB UTF-8 sınırına kadar tam token kimlik listesini kopyalayın',
      ],
      searchTerms: ['sayım', 'belirteç', 'istem'],
    },
    messages: {
      title: 'LLM İstek Dönüştürücü',
      navLabel: 'LLM İstekleri',
      shortDescription:
        'İstekleri OpenAI Chat Completions, Responses, Anthropic Messages ve Gemini SDK biçimleri arasında dönüştürün.',
      metaTitle: 'LLM İstek Dönüştürücü — tools.fogapps.com',
      metaDescription:
        'LLM istek JSON verisini OpenAI Chat Completions, Responses, Anthropic Messages ve Gemini generateContent arasında yerel olarak dönüştürün.',
      highlights: ['Metin', 'Araç çağrıları', 'Alan kontrolleri'],
      capabilities: [
        'Metin mesajlarını ve tamamlanmış istemci işlev çağrılarını 12 biçim yönünün tamamında yerel olarak dönüştürün',
        'Araç çağrısı/sonuç kimliği eşleşmesini doğrulayın ve desteklenmeyen alanları dönüşümden önce reddedin',
        'Model kimlikleri, sistem yönergeleri, token sınırları ve akış bayrakları için sağlayıcıya özel uyarılar sunun',
      ],
      searchTerms: ['chat completions', 'protokol', 'dönüştür'],
    },
  },
  pwa: {
    install: 'Yükle',
    installIos: 'Yükle (iOS)',
    iosGuideRegion: 'iOS yükleme kılavuzu',
    iosGuideTitle: 'iOS üzerinde bağımsız uygulama olarak yükleyin',
    iosGuideBody:
      'Safari’de Paylaş → Ana Ekrana Ekle seçeneğine dokunun. Yükledikten sonra tüm araçların çevrimdışı çalışması için Ana Ekran uygulamasını çevrimiçiyken bir kez açın.',
    close: 'Kapat',
    updateReady:
      'Çalışmanızı kesintiye uğratmadan yeni bir sürüm hazırlandı. Çalışmanızı kaydedin, tüm tools.fogapps.com sekmelerini veya pencerelerini kapatın ve güncellemek için yeniden açın.',
  },
  errorBoundary: {
    badge: 'ARAÇ YÜKLENEMEDİ',
    offlineTitle: 'Şu anda çevrimdışısınız',
    onlineTitle: 'Bu araç modülü yüklenemedi',
    offlineBody: 'Bu aracın yüklenmesi için ağ bağlantısı gerekiyor. Yeniden bağlanıp tekrar deneyin.',
    onlineBody:
      'İstek bir ağ sorunu veya yeni yayımlanan bir sürüm nedeniyle başarısız oldu. Aracı yeniden yüklemeyi deneyin veya en güncel sürüm için sayfayı yenileyin.',
    retry: 'Tekrar dene',
    reload: 'Sayfayı yenile',
    backToAll: 'Tüm Araçlara Dön',
  },
  notFound: {
    metaTitle: '404 — Araç Bulunamadı | tools.fogapps.com',
    title: 'Araç bulunamadı',
    description:
      'Bu yolda tanımlı bir araç yok. Mevcut çalışma alanlarından birini seçmek için araç merkezine dönün.',
    backButton: 'Tüm Araçlara Dön',
  },
  footer: {
    note: 'Yerel işleme · Oturum gerektirmez',
    blogLink: 'Blog',
  },
  workbenches: {
    ...core,
    ...ai,
    ...crypto,
  },
};

export default tr;
