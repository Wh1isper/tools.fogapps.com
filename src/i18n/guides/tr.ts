import type { GuideMessages } from './types';

export default {
  workflowTitle: 'LLM API kayıtlarındaki hataları yerel olarak ayıklayın',
  referenceTitle: 'Çalışma alanı kılavuzu',
  sampleInput: 'Yapay örnek girdi',
  visibleOutput: 'Görünen çıktı (alıntı)',
  scopeTitle: 'Kapsam ve gizlilik',
  nextTools: 'Şununla devam edin',
  local: 'Ücretsizdir ve hesap gerektirmez. İşleme tarayıcınızda kalır.',
  offline: 'Bağlantı olmadan yeniden açmak için uygulamayı yükleyip çevrimiçiyken bir kez açın; çevrimdışı kaynaklar böyle hazırlanır. Normal ilk ziyaretlerde Service Worker kaydedilmez.',
  countTokens: 'BPE belirteçlerini say (A/B Δ)',
  countSizeLimit: 'Her taraf için en çok 128 KiB UTF-8 metin kabul edilir.',
  inspectTokens: 'Belirteç parçalarını ve kimliklerini inceleyin',
  tools: {
    messages: {
      title: 'LLM istek dönüştürücü: OpenAI, Anthropic ve Gemini',
      task: 'OpenAI Chat Completions, OpenAI Responses, Anthropic Messages ve Gemini generateContent SDK arasında istek JSON’unu dönüştürün; alan denetimlerini ve sağlayıcı uyarılarını görün.',
      scope: 'Metin iletilerini ve tamamlanmış istemci işlev çağrılarını dönüştürür. Örnek, Chat Completions isteğini Gemini’ye çevirir ve stream seçeneğinin atıldığını belirtir. Belirteç sayacı, sağlayıcı faturasını değil ham metindeki tam OpenAI BPE sayısını verir.',
    },
    sse: {
      title: 'SSE kayıt görüntüleyici ve OpenAI/Anthropic metin oynatma',
      task: 'Kaydedilmiş WHATWG Server-Sent Events (SSE) data çerçevelerini oynatın ve tanınan OpenAI veya Anthropic metin parçalarını birleştirin.',
      scope: 'Kayıtlı akışları işler; bir uç noktaya bağlanmaz veya yapılandırılmış tool_calls JSON’unun tamamını oluşturmaz. Bir olayın iletilmesi için sonuna boş satır ekleyin.',
    },
    trace: {
      title: 'JSON ve JSONL günlükleri için LLM iz görüntüleyici',
      task: 'JSON veya JSONL olarak kaydedilen konuşma sıralarını, araç çağrılarını, kullanımı ve zaman bilgili span kayıtlarını filtrelenebilir bir listede inceleyin.',
      scope: 'Ağaç görünümü, yalnızca span ve üst kayıt kimlikleri eşleştiğinde alt kayıtları girintiler. Süre için açık bir süre değeri veya geçerli başlangıç ve bitiş zamanları gerekir.',
    },
    mcp: {
      title: 'Çevrimdışı MCP JSON-RPC günlük inceleyicisi',
      task: 'Kaydedilmiş MCP stdio JSON veya JSONL kayıtlarını inceleyin: tools/list şemalarını ve tools/call bağımsız değişkenlerini okuyun, çağrıları JSON-RPC kimliğine göre eşleştirin ve protokol hatalarını araç hatalarından ayırın.',
      scope: 'Mevcut kayıtları okur. npx ile başlatılan MCP Inspector’dan farklı olarak sunucu başlatmaz, araç çağırmaz veya canlı bağlantı kurmaz.',
    },
    'prompt-diff': {
      title: 'Yan yana istem karşılaştırması ve tam BPE belirteç farkı',
      task: 'İstem sürümlerini satır veya sözcük düzeyinde yan yana karşılaştırın. İsteğe göre iki tarafta OpenAI cl100k_base ve o200k_base BPE belirteçlerini tam sayın; belirteç ve UTF-8 bayt farklarını işaretli görün.',
      scope: 'Ham metni bir tarayıcı iş parçacığında OpenAI cl100k_base ve o200k_base ile sayar. Sonuçlar Claude veya Gemini’nin bire bir fatura sayıları değildir.',
    },
    tokenizer: {
      title: 'Tam OpenAI BPE belirteç sayacı ve belirteç kimlikleri',
      task: 'OpenAI cl100k_base ve o200k_base tam sayılarını, parça sınırlarını ve belirteç kimliklerini karşılaştırmak için ham metin yapıştırın.',
      scope: '128 KiB’ye kadar tüm metni sayar ve her kodlamanın ilk 300 belirteç parçasını gösterir. İsteğin paketlenmesini veya sağlayıcının faturalandırma kurallarını hesaba katmaz.',
    },
    jwt: {
      title: 'Yerel JWT kod çözücü ve JOSE çalışma alanı',
      task: 'JWT kodunu çözün, JWS doğrulayın ve imzalayın, kompakt JWE şifreleyin ve çözün, PEM/X.509 ve JWK/JWKS anahtarlarını dönüştürün ve RFC 7638 SHA-256 JWK parmak izlerini hesaplayın.',
      scope: 'Kod çözme imzayı doğrulamaz. JOSE işlemleri tarayıcıdaki Web Crypto ile yerel çalışır. Yalnızca JWKS URL’sini getirme düğmesi uzak sunucuya bağlanır ve yanıtlar asla önbelleğe alınmaz. Örnekteki belirteç ve gizli anahtar yalnızca test içindir.',
    },
  },
} satisfies GuideMessages;
