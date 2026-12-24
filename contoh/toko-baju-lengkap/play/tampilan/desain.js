// Tahap Tampilan untuk "Toko Benang". Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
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

  // Tahap 2 bagian 2: galeri halaman. Halamannya berasal dari kartu "Wajib sekarang" di kebutuhan/pilah.js.
  // Kalau kartunya ditambah, sesuaikan potongan dan keadaannya di sini. Yang tidak disebut tetap tampil sebagai kotak bernama.
  globalThis.PlayDesain = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    papan: 'galeri',
    tahap: 'Tampilan',
    barang: RAK,

    // Potongan layar untuk setiap kartu. Pilihannya: rak, keranjang, status, batal, lupa, ulasan, favorit, atur, kirim, nota.
    potongan: {
      'pilah-lihat-barang': 'rak', 'pilah-pesan-bayar': 'keranjang', 'pilah-status-pesanan': 'status', 'pilah-batalkan': 'batal',
      'pilah-lupa-password': 'lupa', 'pilah-ulasan': 'ulasan', 'pilah-favorit': 'favorit', 'pilah-atur-barang': 'atur',
      'pilah-kirim-pesanan': 'kirim', 'pilah-kabar-otomatis': 'nota',
    },

    // Yang tampil saat halamannya kosong, memuat, atau gagal: [kalimat, tombol]. null = halaman ini tidak punya keadaan itu.
    keadaan: {
      'Rak toko': { kosong: ['Belum ada barang di kategori ini', 'Lihat semua'], memuat: ['', ''], gagal: ['Daftar barang belum bisa dibuka', 'Coba lagi'] },
      'Keranjang dan bayar': { kosong: ['Keranjang masih kosong', 'Lihat barang'], memuat: ['Menghitung ongkir...', ''], gagal: ['Pembayaran sedang gangguan. Uang Anda tidak ditarik.', 'Coba lagi'] },
      'Pesanan saya': { kosong: ['Belum ada pesanan', 'Lihat barang'], memuat: ['', ''], gagal: ['Daftar pesanan belum bisa dibuka. Pesanan Anda tetap aman.', 'Coba lagi'] },
      'Daftar dan masuk': { kosong: null, memuat: ['Sebentar...', ''], gagal: ['Email atau password salah', 'Coba lagi'] },
      'Atur barang': { kosong: ['Rak Anda masih kosong', 'Tambah barang pertama'], memuat: ['Menyimpan...', ''], gagal: ['Belum tersimpan. Harga lama masih dipakai.', 'Coba lagi'] },
      'Semua pesanan': { kosong: ['Tidak ada yang perlu dikirim', ''], memuat: ['', ''], gagal: ['Daftar pesanan belum bisa dibuka', 'Coba lagi'] },
      'Email nota': { kosong: null, memuat: null, gagal: null },
    },
    keadaanUmum: { kosong: ['Belum ada isinya', ''], memuat: ['', ''], gagal: ['Halaman ini belum bisa dibuka', 'Coba lagi'] },

    pahami: [
      ['Perumpamaannya', 'Denah sebelum membangun rumah. Memindahkan pintu di denah cukup dengan penghapus.'],
      ['Istilahnya: wireframe', 'Gambar kasar sebuah halaman: apa isinya dan di mana letaknya, belum soal cantiknya.'],
      ['Istilahnya: keadaan (state)', 'Rupa halaman yang sama saat kosong, memuat, atau gagal. Pembeli melihat semuanya, bukan hanya yang penuh barang.'],
      ['Yang Anda lakukan tadi', 'Mencari satu hal di beberapa halaman disebut uji coba menemukan (findability test). Kalau Anda bingung, pembeli juga.'],
    ],
    ceritakan: 'Halaman mana yang paling sering dibuka pembeli Anda, dan apa yang harus langsung terlihat di sana?',
  };

  globalThis.PlayDesain.peta = '../peta.html';
})();
