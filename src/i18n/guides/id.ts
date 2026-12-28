import type { GuideMessages } from './types';

export default {
  workflowTitle: 'Debug rekaman API LLM secara lokal',
  referenceTitle: 'Panduan alat',
  sampleInput: 'Contoh masukan sintetis',
  visibleOutput: 'Keluaran yang terlihat (cuplikan)',
  scopeTitle: 'Cakupan dan privasi',
  nextTools: 'Lanjutkan dengan',
  local: 'Gratis, tanpa akun. Pemrosesan dilakukan di peramban.',
  offline: 'Untuk membuka kembali tanpa koneksi, instal aplikasi dan buka sekali saat terhubung agar aset luring siap. Kunjungan pertama biasa tidak mendaftarkan Service Worker.',
  countTokens: 'Hitung token BPE (A/B Δ)',
  countSizeLimit: 'Setiap sisi dapat memuat maksimal 128 KiB teks UTF-8.',
  inspectTokens: 'Periksa potongan dan ID token',
  tools: {
    messages: {
      title: 'Konverter permintaan LLM: OpenAI, Anthropic, dan Gemini',
      task: 'Konversi JSON permintaan antara OpenAI Chat Completions, OpenAI Responses, Anthropic Messages, dan SDK Gemini generateContent, dengan pemeriksaan kolom dan peringatan penyedia.',
      scope: 'Mengonversi pesan teks dan panggilan fungsi klien yang sudah selesai. Contoh mengonversi Chat Completions ke Gemini dan menandai opsi stream yang dibuang. Tokenizer menghitung BPE OpenAI dengan tepat untuk teks mentah, bukan biaya permintaan penyedia.',
    },
    sse: {
      title: 'Penampil rekaman SSE dan pemutaran ulang teks OpenAI/Anthropic',
      task: 'Putar ulang bingkai data yang direkam menurut WHATWG Server-Sent Events (SSE) dan gabungkan delta teks OpenAI atau Anthropic yang dikenali.',
      scope: 'Bekerja dengan aliran yang sudah direkam, tanpa terhubung ke endpoint atau menyusun ulang seluruh JSON tool_calls yang terstruktur. Akhiri setiap peristiwa dengan baris kosong agar dikirim.',
    },
    trace: {
      title: 'Penampil jejak LLM untuk log JSON dan JSONL',
      task: 'Periksa giliran percakapan, panggilan alat, pemakaian, dan span dengan catatan waktu dari JSON atau JSONL dalam daftar yang dapat difilter.',
      scope: 'Mode pohon hanya menjorokkan rekaman anak bila ID span dan induknya cocok. Durasi memerlukan nilai eksplisit atau waktu mulai dan selesai yang valid.',
    },
    mcp: {
      title: 'Inspektur luring untuk log MCP JSON-RPC',
      task: 'Periksa rekaman MCP stdio dalam JSON atau JSONL: baca skema tools/list dan argumen tools/call, pasangkan panggilan lewat ID JSON-RPC, dan bedakan galat protokol dengan galat alat.',
      scope: 'Membaca rekaman yang sudah ada. Berbeda dengan MCP Inspector yang dijalankan lewat npx, alat ini tidak memulai server, memanggil alat, atau membuka koneksi langsung.',
    },
    'prompt-diff': {
      title: 'Perbandingan prompt berdampingan dan selisih token BPE yang tepat',
      task: 'Bandingkan revisi prompt berdampingan per baris atau kata. Jika diminta, hitung token BPE OpenAI cl100k_base dan o200k_base di kedua sisi, lalu tampilkan selisih bertanda untuk token dan bita UTF-8.',
      scope: 'Menghitung teks mentah dengan OpenAI cl100k_base dan o200k_base dalam worker peramban. Angka ini bukan jumlah yang digunakan untuk tagihan Claude atau Gemini.',
    },
    tokenizer: {
      title: 'Penghitung token BPE OpenAI yang tepat dengan ID token',
      task: 'Tempel teks mentah untuk membandingkan jumlah pasti, batas potongan, dan ID token menurut OpenAI cl100k_base dan o200k_base.',
      scope: 'Menghitung seluruh teks hingga 128 KiB dan menampilkan 300 potongan token pertama per pengodean. Pembungkus permintaan dan aturan tagihan penyedia tidak dihitung.',
    },
    jwt: {
      title: 'Dekoder JWT lokal dan peralatan JOSE',
      task: 'Urai JWT, verifikasi dan tandatangani JWS, enkripsi dan dekripsi JWE ringkas, konversi kunci PEM/X.509 dan JWK/JWKS, serta hitung sidik jari JWK SHA-256 sesuai RFC 7638.',
      scope: 'Dekode saja tidak memverifikasi tanda tangan. Operasi JOSE memakai Web Crypto lokal. Hanya klik tombol ambil URL JWKS yang menghubungi server jarak jauh, dan responsnya tidak pernah disimpan di cache. Token dan rahasia pada contoh hanya untuk pengujian.',
    },
  },
} satisfies GuideMessages;
