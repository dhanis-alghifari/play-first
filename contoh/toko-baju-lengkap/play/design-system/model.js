// Tahap Design system untuk "Toko Benang". Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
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

  // Tahap 3: design system. Ganti satu warna tanpa dan dengan satu sumber, lalu atur gaya toko.
  globalThis.PlayPilihan = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    tahap: 'Design system',
    papan: 'design-system',
    berikutnya: { alamat: 'desain.html', teks: 'Lanjut ke bagian 2', cerita: 'Masih ada satu bagian: melihat tombol, kolom, dan kartu Anda saat memuat, habis, salah, atau kosong.' },
    barang: RAK,
    coba: { judul: 'Penjual minta warna tombol diganti', cerita: 'Tokonya punya empat layar. Coba ganti warnanya dengan dua cara, lalu bandingkan.' },
    pertanyaan: [
      {
        id: 'warna-utama', warna: true, judul: 'Apa warna utama toko Anda?', cerita: 'Tulisan di tombol berwarna putih, jadi warnanya harus cukup gelap. Satu warna di bawah sengaja tidak lolos.', saran: TOKO.warna,
        opsi: [{ id: TOKO.warna, judul: 'Warna toko sekarang' }].concat([
          { id: '#17663f', judul: 'Hijau daun' }, { id: '#8a2f2b', judul: 'Merah bata' }, { id: '#5b3a8c', judul: 'Ungu tua' }, { id: '#1f2937', judul: 'Arang' }, { id: '#f2c230', judul: 'Kuning cerah' },
        ].filter(function (o) { return o.id !== TOKO.warna; })),
      },
      {
        id: 'huruf', judul: 'Hurufnya mau terasa seperti apa?', cerita: 'Lihat nama barang dan harganya.', saran: 'bersih',
        opsi: [
          { id: 'bersih', judul: 'Bersih', akibat: 'Mudah dibaca di semua ukuran. Kekurangannya, mirip banyak toko lain.' },
          { id: 'klasik', judul: 'Klasik', akibat: 'Terasa hangat dan berkelas. Kekurangannya, tulisan kecil sedikit lebih sulit dibaca di HP.' },
          { id: 'ramah', judul: 'Ramah', akibat: 'Terasa santai, cocok untuk makanan atau barang anak. Kekurangannya, kurang cocok untuk kesan serius.' },
        ],
      },
      {
        id: 'sudut', judul: 'Sudut tombol dan kartunya bagaimana?', cerita: 'Hal kecil yang diulang di semua layar.', saran: 'lembut',
        opsi: [
          { id: 'tegas', judul: 'Tegas', akibat: 'Terasa rapi dan serius. Kekurangannya, bisa terkesan kaku.' },
          { id: 'lembut', judul: 'Lembut', akibat: 'Aman untuk hampir semua toko. Kekurangannya, tidak terlalu khas.' },
          { id: 'bulat', judul: 'Bulat', akibat: 'Terasa ceria. Kekurangannya, tidak pas untuk tabel dan data yang padat.' },
        ],
      },
      {
        id: 'jarak', judul: 'Isinya mau lega atau rapat?', cerita: 'Jarak menentukan berapa banyak barang yang terlihat sekali buka.', saran: 'lega',
        opsi: [
          { id: 'lega', judul: 'Lega', akibat: 'Nyaman ditekan dan enak dilihat. Kekurangannya, lebih banyak menggulir.' },
          { id: 'rapat', judul: 'Rapat', akibat: 'Lebih banyak barang terlihat. Kekurangannya, mudah salah tekan kalau tombolnya terlalu dekat.' },
        ],
      },
    ],
    akhir: { judul: 'Empat layar, satu gaya', cerita: 'Semuanya membaca dari pilihan Anda. Mengganti satu nilai nanti cukup di satu tempat.' },
    pahami: [
      ['Perumpamaannya', 'Seragam toko. Kalau warnanya berganti, Anda mengubah satu contoh, bukan menjahit ulang satu per satu tanpa patokan.'],
      ['Istilahnya: design system', 'Kesepakatan gaya beserta potongan siap pakai, supaya semua layar terlihat satu keluarga.'],
      ['Istilahnya: token', 'Nama untuk satu nilai, misalnya "warna utama". Layar menyebut namanya, bukan kode warnanya.'],
      ['Istilahnya: komponen', 'Potongan yang dipakai berulang: tombol, kartu barang, kolom isian, pesan.'],
      ['Istilahnya: kontras', 'Beda terang antara tulisan dan latarnya. Tulisan biasa butuh minimal 4,5 supaya terbaca banyak orang.'],
      ['Yang ditulis di rancangan', 'Daftar token dan komponen, termasuk bentuknya saat ditekan, mati, memuat, dan salah. File yang sama dipakai Figma dan kode.'],
    ],
    ceritakan: 'Kenapa warna sebaiknya diberi nama dan disimpan di satu tempat?',
  };

  globalThis.PlayPilihan.peta = '../peta.html';
})();
