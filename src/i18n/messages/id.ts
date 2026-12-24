import ai from '../workbenches/ai/id';
import core from '../workbenches/core/id';
import crypto from '../workbenches/crypto/id';
import type { AppMessages } from './en';

const id: AppMessages = {
  seo: {
    siteTitle: 'tools.fogapps.com — Alat Developer Lokal di Browser',
    siteDescription:
      'Utilitas developer lokal di browser untuk Base64, JWT & JOSE, stream SSE, diff prompt, JSON/YAML/TOML, timestamp/cron, ID, Pydantic/JSON Schema, trace agen, log MCP, token BPE, dan konversi permintaan LLM.',
    ogTitle: 'tools.fogapps.com — Alat Developer Lokal di Browser',
    ogDescription:
      'Alat developer cepat yang berjalan lokal di browser dengan Web API dan Web Crypto bawaan. Data Anda tetap di perangkat Anda.',
    twitterDescription:
      'Alat developer lokal buatan Wh1isper: Base64, JWT/JOSE, format data, cron, token, dan protokol LLM.',
  },
  nav: {
    skipToContent: 'Lewati ke konten utama',
    allTools: 'Semua alat',
    chooseTool: 'Pilih alat',
    toolNavigation: 'Navigasi alat',
    localOnly: 'Hanya Lokal',
    localOnlyTitle:
      'Memproses input secara lokal melalui Web API dan Web Crypto (pengambilan URL JWKS secara eksplisit di JWT adalah satu-satunya permintaan jarak jauh)',
    languageLabel: 'Ganti bahasa',
    followBrowser: 'Ikuti browser ({language})',
    loadError: 'Gagal memuat paket bahasa. Silakan coba lagi.',
    retry: 'Coba lagi',
    loading: 'Memuat…',
  },
  hub: {
    headline: 'Alat developer langsung di browser',
    description:
      'Bandingkan konfigurasi, putar ulang stream, dan periksa token atau pemanggilan alat secara lokal. Input Anda tetap di perangkat ini.',
    filterPlaceholder: 'Cari alat: JSON, Cron, Gemini…',
    filterClear: 'Hapus',
    noMatches: 'Tidak ada alat yang cocok dengan filter ini.',
    countLabel: '{shown} dari {total} alat',
    quickAccess: 'Akses cepat',
    favorites: 'Favorit',
    recent: 'Terakhir dibuka',
    availableTools: 'Alat tersedia',
    addFavorite: 'Tambahkan {tool} ke favorit',
    removeFavorite: 'Hapus {tool} dari favorit',
    openTool: 'Buka {tool}',
    staticRuntimeNote:
      'Berjalan secara lokal di browser Anda melalui Web API bawaan dan Web Crypto. Aktifkan JavaScript untuk menggunakan ruang kerja interaktif.',
    staticJwtRuntimeNote:
      'Berjalan secara lokal di browser Anda melalui Web Crypto. Hanya mengeklik “Ambil URL JWKS” yang membuat permintaan jaringan langsung secara eksplisit dari browser Anda; respons tidak pernah disimpan di cache.',
  },
  categories: {
    encoding: 'Pengodean & token',
    data: 'Data & skema',
    time: 'Waktu & ID',
    streaming: 'Stream & trace',
    ai: 'Alat AI',
  },
  tools: {
    base64: {
      title: 'Ruang Kerja Base64',
      navLabel: 'Base64',
      shortDescription:
        'Encode atau decode teks, heksadesimal, file, dan Data URL. Beralih antara Base64 standar dan Base64URL.',
      metaTitle: 'Ruang Kerja Base64 — tools.fogapps.com',
      metaDescription:
        'Ruang kerja lokal RFC 4648 Base64 & Base64URL untuk teks UTF-8, byte heksadesimal, file, dan Data URL.',
      highlights: ['Standar & URL-Safe', 'UTF-8 & byte hex', 'File & Data URL'],
      capabilities: [
        'Pengodean dan pendekodean RFC 4648 Standar (+ / =) dan Base64URL (- _)',
        'Konversi dua arah teks UTF-8 dan byte hex dengan opsi pemotongan baris 64 karakter PEM atau 76 karakter MIME',
        'Pendekodean dengan auto-padding yang fleksibel plus validasi ketat bit akhir kanonik RFC 4648',
        'Pengodean file lokal ke Base64 / Data URL lengkap dengan pratinjau gambar dan deteksi MIME magic-byte',
      ],
      searchTerms: ['kode', 'dekode', 'berkas', 'gambar'],
    },
    jwt: {
      title: 'Ruang Kerja JWT & JOSE',
      navLabel: 'JWT',
      shortDescription:
        'Periksa, tanda tangani, dan verifikasi JWS, enkripsi atau dekripsi JWE, serta konversi kunci antara PEM dan JWK.',
      metaTitle: 'Ruang Kerja JWT & JOSE — tools.fogapps.com',
      metaDescription:
        'Ruang kerja lokal sesuai RFC untuk JWT, JWS, JWE, dan JWK dengan Web Crypto browser, plus opsi eksplisit ambil URL JWKS.',
      highlights: ['Verifikasi & tanda tangan JWS', 'Enkripsi & dekripsi JWE', 'Studio Kunci & JWK'],
      capabilities: [
        'Periksa dan verifikasi token JWS ringkas (HS*, RS*, PS*, ES*, EdDSA) dengan kunci PEM, X.509, JWK, atau JWKS',
        'Tabel klaim RFC 7519 dan OIDC beranotasi dengan pemeriksaan tanda tangan dan klaim secara terpisah',
        'Tanda tangani JWS serta enkripsi/dekripsi token JWE ringkas secara lokal lewat Web Crypto browser',
        'Studio Kunci & JWK untuk membuat kunci, mengonversi PEM/JWK, dan menghitung thumbprint SHA-256 RFC 7638',
        'Pengecualian jarak jauh eksplisit: hanya mengeklik “Ambil URL JWKS” yang menghubungi server jarak jauh langsung dari browser Anda',
      ],
      searchTerms: ['tanda tangan', 'verifikasi', 'enkripsi', 'kunci'],
    },
    sse: {
      title: 'Penampil Stream SSE',
      navLabel: 'SSE',
      shortDescription:
        'Putar ulang tangkapan SSE event demi event dan susun kembali teks streaming dari OpenAI atau Anthropic.',
      metaTitle: 'Penampil Stream SSE — tools.fogapps.com',
      metaDescription:
        'Periksa dan putar ulang tangkapan stream Server-Sent Events secara lokal di browser Anda.',
      highlights: ['Linimasa event', 'Putar ulang lokal', 'Delta teks'],
      capabilities: [
        'Urai tangkapan UTF-8 Server-Sent Events yang ditempel atau diimpor sesuai pembingkaian WHATWG SSE',
        'Periksa event yang dikirim serta blok komentar/kontrol tanpa membuka koneksi jaringan aktif',
        'Telusuri langkah demi langkah atau putar ulang linimasa dan susun ulang delta teks OpenAI atau Anthropic secara lokal',
      ],
      searchTerms: ['event', 'putar ulang', 'linimasa'],
    },
    'prompt-diff': {
      title: 'Diff Prompt',
      navLabel: 'Diff Prompt',
      shortDescription:
        'Bandingkan prompt atau teks lain per baris atau per kata dengan sorotan lokal dan pengaturan spasi.',
      metaTitle: 'Diff Prompt — tools.fogapps.com',
      metaDescription:
        'Bandingkan perubahan prompt dan teks per baris atau kata secara lokal di browser Anda.',
      highlights: ['Diff baris & kata', 'Kontrol spasi', 'Salin hasil'],
      capabilities: [
        'Bandingkan dua prompt atau draf teks secara lokal per baris atau per kata dengan sorotan warna',
        'Atur pengabaian spasi di tepi baris atau antar kata lalu salin keluaran diff yang terformat',
        'Anggaran komputasi diff terbatas di browser agar input besar tidak pernah membekukan tab',
      ],
      searchTerms: ['perbandingan', 'teks', 'spasi'],
    },
    data: {
      title: 'Konverter JSON, YAML & TOML',
      navLabel: 'Konverter Data',
      shortDescription:
        'Konversi antara JSON, YAML, dan TOML, atau bandingkan dua dokumen untuk melihat nilai yang berubah secara persis.',
      metaTitle: 'Konverter JSON, YAML & TOML — tools.fogapps.com',
      metaDescription:
        'Konversi konfigurasi JSON, YAML, dan TOML serta bandingkan nilai terstruktur secara lokal di browser.',
      highlights: ['Format', 'Minifikasi JSON', 'Bandingkan nilai'],
      capabilities: [
        'Konversi rapi antara JSON, YAML, dan TOML serta format atau minifikasi JSON secara lokal',
        'Bandingkan dua dokumen terstruktur menurut jalur objek dan indeks array untuk menemukan perubahan nilai atau urutan kunci',
        'Berjalan sepenuhnya di memori tanpa mengunggah file konfigurasi atau rahasia',
      ],
      searchTerms: ['format', 'minifikasi', 'konverter'],
    },
    time: {
      title: 'Timestamp & Cron',
      navLabel: 'Waktu & Cron',
      shortDescription:
        'Konversi timestamp Unix ke waktu lokal atau pratinjau jadwal eksekusi cron di zona waktu IANA mana pun.',
      metaTitle: 'Timestamp & Cron — tools.fogapps.com',
      metaDescription:
        'Konversi detik/milidetik Unix dan ISO 8601, cek transisi DST, dan pratinjau jadwal cron secara lokal.',
      highlights: ['Waktu Unix', 'ISO 8601', 'Zona waktu'],
      capabilities: [
        'Konversi detik Unix, milidetik Unix, ISO 8601 dengan offset, dan tanggal/waktu lokal lintas zona waktu IANA',
        'Deteksi celah dan tumpang tindih ambigu waktu musim panas (DST) secara akurat',
        'Pratinjau lima jadwal berjalan berikutnya untuk ekspresi cron standar lima bidang di zona waktu pilihan',
      ],
      searchTerms: ['tanggal', 'zona waktu', 'jam'],
    },
    ids: {
      title: 'Generator & Inspektor ID',
      navLabel: 'ID',
      shortDescription:
        'Buat batch UUID v4/v7, ULID, atau NanoID. Periksa formatnya dan baca timestamp yang tertanam.',
      metaTitle: 'Generator & Inspektor ID — tools.fogapps.com',
      metaDescription:
        'Buat batch UUID v4, UUID v7, ULID, dan NanoID serta periksa timestamp tertanam secara lokal di browser.',
      highlights: ['UUID v4 & v7', 'ULID', 'NanoID'],
      capabilities: [
        'Buat batch 1 hingga 1.000 UUID v4, UUID v7, ULID, atau NanoID 21 karakter memakai CSPRNG browser',
        'Periksa bentuk pengenal, bit versi/varian, dan ekstrak timestamp pembuatan dari UUID v7 dan ULID',
        'Tanpa permintaan server dan tanpa pencatatan pengenal',
      ],
      searchTerms: ['acak', 'pengenal', 'batch'],
    },
    schema: {
      title: 'JSON Schema ↔ Pydantic',
      navLabel: 'Skema',
      shortDescription:
        'Ubah JSON Schema menjadi model Pydantic v2 atau ekstrak skema dari deklarasi Python statis.',
      metaTitle: 'JSON Schema ↔ Pydantic — tools.fogapps.com',
      metaDescription:
        'Konversi antara model objek JSON Schema dan deklarasi Python Pydantic v2 statis secara lokal tanpa menjalankan Python.',
      highlights: ['Model bersarang', 'Alias', 'Batasan bidang'],
      capabilities: [
        'Hasilkan deklarasi Pydantic v2 BaseModel dari definisi objek JSON Schema dan referensi $defs',
        'Ekstrak JSON Schema dari deklarasi kelas Python statis memakai parser Lezer di browser tanpa menjalankan Python',
        'Tandai catatan semantik terkait koersi tipe, nilai bawaan opsional, dan penanganan bidang tambahan',
      ],
      searchTerms: ['model', 'validasi', 'skema'],
    },
    trace: {
      title: 'Penampil Trace Agen',
      navLabel: 'Trace Agen',
      shortDescription:
        'Ikuti percakapan melalui pemanggilan alat, hasil, dan span. Filter galat dan periksa penggunaan token.',
      metaTitle: 'Penampil Trace Agen — tools.fogapps.com',
      metaDescription:
        'Impor trace agen JSON atau JSONL secara lokal untuk memasangkan panggilan alat, memeriksa span, menyaring galat, dan mengecek penggunaan.',
      highlights: ['Panggilan alat', 'Span', 'Penggunaan'],
      capabilities: [
        'Impor log JSON atau JSONL berisi pesan obrolan, pemanggilan alat, hasil, dan span secara lokal',
        'Filter menurut jenis entri, status galat, atau teks pencarian serta tampilkan indentasi span induk/anak',
        'Periksa payload terstruktur lengkap dan laporan penggunaan token tanpa mengunggah log',
      ],
      searchTerms: ['agen', 'debug', 'percakapan'],
    },
    mcp: {
      title: 'Inspektor Log MCP',
      navLabel: 'Log MCP',
      shortDescription:
        'Periksa lalu lintas MCP terekam. Pasangkan permintaan dengan balasan dan bedakan galat alat dari galat protokol.',
      metaTitle: 'Inspektor Log MCP — tools.fogapps.com',
      metaDescription:
        'Periksa log JSON-RPC Model Context Protocol terekam secara lokal dengan memasangkan permintaan, respons, dan skema alat.',
      highlights: ['tools/list', 'tools/call', 'Skema input'],
      capabilities: [
        'Impor lalu lintas MCP terekam dalam JSON atau JSONL secara lokal tanpa terhubung ke server MCP aktif',
        'Pasangkan permintaan dan respons JSON-RPC menurut ID serta pisahkan galat protokol dari galat eksekusi alat',
        'Cocokkan pemanggilan tools/call dengan skema input yang ditemukan di tools/list',
      ],
      searchTerms: ['protokol', 'server', 'panggilan'],
    },
    tokenizer: {
      title: 'Penghitung Token',
      navLabel: 'Tokenizer',
      shortDescription:
        'Bandingkan jumlah token cl100k_base dan o200k_base serta lihat cara tiap pengodean memecah teks yang sama.',
      metaTitle: 'Penghitung Token — tools.fogapps.com',
      metaDescription:
        'Bandingkan jumlah token BPE, potongan, dan ID token cl100k_base dan o200k_base secara lokal di Web Worker.',
      highlights: ['ID Token', 'Byte UTF-8', 'Bandingkan'],
      capabilities: [
        'Jalankan tokenisasi BPE cl100k_base dan o200k_base secara lokal di dalam Web Worker khusus',
        'Bandingkan jumlah token, panjang byte, dan batas potongan dengan penanda spasi yang terlihat',
        'Salin daftar lengkap ID token hingga batas 128 KiB UTF-8 tanpa memanggil API model apa pun',
      ],
      searchTerms: ['hitung', 'token', 'prompt'],
    },
    messages: {
      title: 'Konverter Permintaan LLM',
      navLabel: 'Permintaan LLM',
      shortDescription:
        'Konversi permintaan antara OpenAI Chat Completions, Responses, Anthropic Messages, dan format SDK Gemini.',
      metaTitle: 'Konverter Permintaan LLM — tools.fogapps.com',
      metaDescription:
        'Konversi JSON permintaan LLM secara lokal antara OpenAI Chat Completions, Responses, Anthropic Messages, dan Gemini generateContent.',
      highlights: ['Teks', 'Panggilan alat', 'Pemeriksaan bidang'],
      capabilities: [
        'Konversi pesan teks dan panggilan fungsi klien yang selesai secara lokal ke seluruh 12 arah format',
        'Validasi pasangan ID panggilan/hasil alat dan tolak bidang yang tidak didukung sebelum konversi',
        'Tampilkan peringatan khusus penyedia untuk ID model, instruksi sistem, batas token, dan opsi streaming',
      ],
      searchTerms: ['chat completions', 'protokol', 'konversi'],
    },
  },
  pwa: {
    install: 'Pasang',
    installIos: 'Pasang (iOS)',
    iosGuideRegion: 'Panduan pemasangan iOS',
    iosGuideTitle: 'Pasang sebagai aplikasi mandiri di iOS',
    iosGuideBody:
      'Di Safari, ketuk Bagikan → Tambah ke Layar Utama. Setelah terpasang, buka aplikasi dari Layar Utama sekali saat online agar semua alat dapat berjalan offline.',
    close: 'Tutup',
    updateReady:
      'Versi baru sudah siap tanpa mengganggu pekerjaan Anda. Simpan pekerjaan Anda, tutup semua tab atau jendela tools.fogapps.com, lalu buka kembali untuk memperbarui.',
  },
  errorBoundary: {
    badge: 'GAGAL MEMUAT ALAT',
    offlineTitle: 'Anda sedang offline',
    onlineTitle: 'Modul alat ini tidak dapat dimuat',
    offlineBody: 'Alat ini memerlukan koneksi jaringan untuk dimuat. Sambungkan kembali lalu coba lagi.',
    onlineBody:
      'Permintaan gagal karena gangguan jaringan atau versi baru yang baru diterbitkan. Coba muat ulang alat ini atau muat ulang halaman.',
    retry: 'Coba lagi',
    reload: 'Muat ulang halaman',
    backToAll: 'Kembali ke Semua Alat',
  },
  notFound: {
    metaTitle: '404 — Alat Tidak Ditemukan | tools.fogapps.com',
    title: 'Alat tidak ditemukan',
    description:
      'Tidak ada utilitas yang tersedia di jalur ini. Kembali ke beranda alat untuk memilih ruang kerja yang tersedia.',
    backButton: 'Kembali ke Semua Alat',
  },
  footer: {
    note: 'Pemrosesan lokal · Tanpa login',
    blogLink: 'Blog',
  },
  workbenches: {
    ...core,
    ...ai,
    ...crypto,
  },
};

export default id;
