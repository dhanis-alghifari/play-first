// Tahap Tech stack untuk "Toko Benang". Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
// Jangan mengganti ID yang sudah pernah diputuskan pengguna.
(function () {
  'use strict';
  var TOKO = {
    "nama": "Toko Benang",
    "warna": "#27408b",
    "produk": {
      "nama": "Kemeja Linen",
      "varian": "ukuran M",
      "harga": 150000,
      "gambar": "baju"
    },
    "produkLain": [
      {
        "nama": "Kaos Polos",
        "harga": 75000,
        "gambar": "baju"
      },
      {
        "nama": "Kemeja Flanel",
        "harga": 185000,
        "gambar": "baju"
      }
    ]
  };

  // Alat bantu bersama untuk semua tahap. TOKO berasal dari play/toko.json.
  function rupiah(angka) {
    return 'Rp' + String(angka).replace(/\B(?=(\d{3})+$)/g, '.');
  }
  function baju(warna) {
    return '<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="120" height="90" fill="#eef1f8"/>' +
      '<path d="M49 12 L32 21 L25 38 L37 43 L41 37 L41 78 L79 78 L79 37 L83 43 L95 38 L88 21 L71 12 Q60 23 49 12Z" fill="' + warna + '"/>' +
      '<path d="M60 19V78" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/></svg>';
  }
  var WARNA_BARANG = ['#4a67b8', '#2f7d6b', '#a33f3a', '#8a6a1f'];
  function gambarBarang(barang, urutan) {
    return barang.gambar === 'baju' ? baju(WARNA_BARANG[urutan % WARNA_BARANG.length]) : barang.gambar;
  }
  var P = TOKO.produk;
  var NAMA = P.nama;
  var LENGKAP = P.varian ? P.nama + ', ' + P.varian : P.nama;
  var HARGA = P.harga;
  var FOTO = gambarBarang(P, 0);
  var LAIN = TOKO.produkLain.map(function (b, i) {
    return { nama: b.nama, harga: rupiah(b.harga), gambar: gambarBarang(b, i + 1) };
  });
  var RAK = [{ nama: NAMA, harga: rupiah(HARGA), gambar: FOTO }].concat(LAIN);

  function tabel(judul, kolom, baris) { return { judul: judul, kolom: kolom, baris: baris }; }
  function awas(teks) { return { teks: teks, bahaya: true }; }
  function info(teks) { return { jenis: '', teks: teks }; }
  function sukses(teks) { return { jenis: 'sukses', teks: teks }; }
  function bahaya(teks) { return { jenis: 'bahaya', teks: teks }; }

  // Tahap 7: tech stack. Tiga paket melewati kejadian yang sama, baru dipilih.
  // Penilaiannya kualitatif. Harga dan versi terbaru dicari saat tahap ini dijalankan.
  globalThis.PlayPilihan = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    tahap: 'Tech stack',
    papan: 'tech-stack',
    barang: RAK,
    coba: { judul: 'Satu tahun bersama toko Anda', cerita: 'Ada tiga cara membangun toko ini. Jalankan lima kejadian, lalu lihat mana yang mudah dan mana yang berat.' },
    paket: [
      { id: 'toko-siap-pakai', nama: 'Toko siap pakai', contoh: 'Shopify atau WooCommerce' },
      { id: 'satu-aplikasi', nama: 'Satu aplikasi', contoh: 'Next.js, TypeScript, PostgreSQL' },
      { id: 'dua-bagian', nama: 'Dua bagian terpisah', contoh: 'React atau Vue, Fastify, PostgreSQL' },
    ],
    peristiwa: [
      { judul: 'Toko harus buka dua minggu lagi', hasil: {
        'toko-siap-pakai': ['mudah', 'Tinggal mengisi barang dan mengatur pembayaran.'],
        'satu-aplikasi': ['kerja', 'Bisa kalau fiturnya dibatasi yang paling perlu.'],
        'dua-bagian': ['berat', 'Dua proyek harus selesai dan tersambung dulu.'] } },
      { judul: 'Anda ingin aturan promo yang tidak biasa', hasil: {
        'toko-siap-pakai': ['kerja', 'Perlu aplikasi tambahan, dan ada aturan yang tidak bisa dibuat.'],
        'satu-aplikasi': ['mudah', 'Aturannya ditulis sendiri di satu tempat.'],
        'dua-bagian': ['kerja', 'Bisa, tetapi tampilan dan backend diubah terpisah.'] } },
      { judul: 'Promo besar dan ribuan orang datang', hasil: {
        'toko-siap-pakai': ['mudah', 'Kalau memakai layanan yang servernya diurus penyedia.'],
        'satu-aplikasi': ['kerja', 'Perlu salinan sementara dan antrean dari tahap sistem.'],
        'dua-bagian': ['kerja', 'Sama, tetapi backend bisa diperkuat sendiri.'] } },
      { judul: 'Anda ingin punya aplikasi HP', hasil: {
        'toko-siap-pakai': ['kerja', 'Bergantung pada aplikasi yang disediakan penyedia atau pihak lain.'],
        'satu-aplikasi': ['kerja', 'Backend perlu dibuka dulu supaya bisa dipakai aplikasi HP.'],
        'dua-bagian': ['mudah', 'Backend sudah terpisah, jadi tinggal dipakai bersama.'] } },
      { judul: 'Anda ingin pindah atau mengubah semuanya', hasil: {
        'toko-siap-pakai': ['berat', 'Tampilan dan aplikasi tambahannya biasanya terikat ke penyedia.'],
        'satu-aplikasi': ['mudah', 'Kode dan datanya milik Anda.'],
        'dua-bagian': ['mudah', 'Kode dan datanya milik Anda, tetapi ada dua yang dipindah.'] } },
    ],
    pertanyaan: [
      {
        id: 'yang-penting', judul: 'Apa yang paling penting sekarang?', cerita: 'Jawaban ini mengubah saran di pertanyaan berikutnya.', saran: 'bebas-diubah',
        opsi: [
          { id: 'cepat-jualan', judul: 'Cepat berjualan', akibat: 'Anda ingin tahu dulu apakah barangnya laku. Kekurangannya, kebebasan mengubah toko lebih sempit.' },
          { id: 'bebas-diubah', judul: 'Bebas diubah dan ikut belajar', akibat: 'Anda ingin aturan sendiri dan paham isinya. Kekurangannya, butuh waktu lebih lama sebelum buka.' },
          { id: 'banyak-orang', judul: 'Dikerjakan banyak orang atau butuh aplikasi HP', akibat: 'Setiap tim bisa bekerja sendiri. Kekurangannya, lebih banyak yang harus dijaga sejak hari pertama.' },
        ],
      },
      {
        id: 'paket', judul: 'Paket mana untuk toko Anda?', cerita: 'Sarannya mengikuti jawaban sebelumnya. Anda tetap boleh memilih yang lain.',
        saran: function (jawaban) {
          return { 'cepat-jualan': 'toko-siap-pakai', 'banyak-orang': 'dua-bagian' }[jawaban['yang-penting']] || 'satu-aplikasi';
        },
        opsi: [
          { id: 'toko-siap-pakai', judul: 'Toko siap pakai', akibat: 'Paling cepat buka dan pembayarannya sudah tersedia. Kekurangannya, ada biaya langganan atau aplikasi tambahan, dan aturannya mengikuti penyedia.' },
          { id: 'satu-aplikasi', judul: 'Satu aplikasi', akibat: 'Tampilan dan backend dalam satu proyek, jadi lebih sedikit yang harus dipahami. Kekurangannya, keamanan dan servernya tanggung jawab Anda.' },
          { id: 'dua-bagian', judul: 'Dua bagian terpisah', akibat: 'Siap untuk tim besar dan aplikasi HP. Kekurangannya, pekerjaan menyambungkannya terasa berat untuk satu orang.' },
        ],
      },
      {
        id: 'pengurus-database', judul: 'Siapa yang mengurus database-nya?', cerita: 'Untuk toko siap pakai, ini biasanya sudah diurus penyedia. Pilih yang pertama.', saran: 'layanan-terkelola',
        opsi: [
          { id: 'layanan-terkelola', judul: 'Layanan yang mengurusnya', akibat: 'Cadangan dan pembaruan dibantu penyedia. Kekurangannya, ada biaya bulanan, dan cadangannya tetap harus Anda uji.' },
          { id: 'urus-sendiri', judul: 'Dipasang di server sendiri', akibat: 'Biayanya bisa lebih rendah dan bebas diatur. Kekurangannya, pembaruan, cadangan, dan perbaikan malam hari jadi tugas Anda.' },
        ],
      },
    ],
    akhir: { judul: 'Pilihannya sudah punya alasan', cerita: 'Tidak ada teknologi terbaik untuk semua orang. Yang ada adalah yang cocok dengan keadaan Anda sekarang.' },
    pahami: [
      ['Perumpamaannya', 'Menyewa ruko siap pakai, membangun satu rumah toko, atau membangun toko dan gudang terpisah.'],
      ['Istilahnya: tech stack', 'Kumpulan teknologi yang dipakai bersama untuk membuat aplikasi.'],
      ['Istilahnya: framework', 'Kerangka siap pakai supaya tidak mulai dari nol, misalnya Next.js atau Fastify.'],
      ['Istilahnya: utang teknis', 'Jalan pintas hari ini yang harus dibayar nanti. Boleh diambil, asalkan dicatat.'],
      ['Yang ditulis di rancangan', 'Pilihannya, alasannya, versi yang dipakai, dan tanda kapan harus pindah.'],
    ],
    ceritakan: 'Kenapa Anda memilih paket itu, dan keadaan apa yang membuat Anda berubah pikiran?',
  };

  globalThis.PlayPilihan.peta = '../peta.html';
})();
