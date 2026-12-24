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

  // Tahap 3 bagian 2: keadaan komponen. Setiap kejadian memperlihatkan satu komponen yang lupa diberi keadaan.
  // rupa: nama gambar yang dikenal desain.html. Jangan mengganti ID yang sudah diputuskan.
  globalThis.PlayDesain = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    papan: 'keadaan',
    tahap: 'Design system',
    barang: RAK,
    kejadian: [
      {
        id: 'keadaan-tombol', komponen: 'Tombol', judul: 'Tombol yang diam saja', cerita: 'Ani menekan Bayar. Sinyalnya lambat, jadi butuh 4 detik.', rupa: 'bayar',
        tombol: 'Tekan Bayar', masalah: ['Ani menekan lagi, dan lagi', 'Tombolnya tidak berubah sama sekali, jadi Ani mengira tekanannya tidak masuk.'],
        tanya: 'Apa yang harus terlihat selama 4 detik itu?',
        opsi: [
          { id: 'tulisan', judul: 'Tulisannya berubah dan tombolnya mati', akibat: 'Jelas dan tidak bisa ditekan dua kali. Kekurangannya, tulisannya harus ditulis untuk setiap tombol.', saran: true },
          { id: 'putar', judul: 'Lingkaran berputar di dalam tombol', akibat: 'Sama untuk semua tombol. Kekurangannya, tidak menjelaskan apa yang sedang terjadi.' },
        ],
      },
      {
        id: 'keadaan-habis', komponen: 'Pilihan ukuran', judul: 'Ukuran yang sudah habis', cerita: 'Ukuran L habis, tetapi rupanya sama dengan yang lain.', rupa: 'ukuran',
        tombol: 'Tekan ukuran L', masalah: ['Ani baru tahu setelah menekan', 'Ani sudah memilih L, lalu ditolak di halaman bayar. Rasanya seperti dipermainkan.'],
        tanya: 'Bagaimana rupa ukuran yang habis?',
        opsi: [
          { id: 'coret', judul: 'Dicoret dan tidak bisa ditekan', akibat: 'Ani langsung tahu. Kekurangannya, Ani tidak bisa minta dikabari dari sini.', saran: true },
          { id: 'kabari', judul: 'Dicoret, tetapi bisa ditekan untuk minta kabar', akibat: 'Anda tahu ukuran yang dicari orang. Kekurangannya, perlu membuat daftar tunggu.' },
          { id: 'sembunyi', judul: 'Tidak ditampilkan', akibat: 'Paling rapi. Kekurangannya, Ani mengira toko ini memang tidak menjual L.' },
        ],
      },
      {
        id: 'keadaan-salah', komponen: 'Kolom isian', judul: 'Isian yang salah', cerita: 'Ani lupa mengisi nomor rumah.', rupa: 'isian',
        tombol: 'Tekan Lanjut', masalah: ['"Data tidak valid"', 'Hanya itu tulisannya. Ani tidak tahu kolom mana yang salah.'],
        tanya: 'Bagaimana memberi tahu Ani?',
        opsi: [
          { id: 'di-kolom', judul: 'Kolomnya ditandai, alasannya di bawahnya', akibat: 'Ani langsung tahu apa yang harus dibetulkan. Kekurangannya, setiap kolom butuh kalimat sendiri.', saran: true },
          { id: 'di-atas', judul: 'Satu daftar kesalahan di atas halaman', akibat: 'Semua kesalahan terlihat sekaligus. Kekurangannya, Ani harus mencari kolomnya.' },
        ],
      },
      {
        id: 'keadaan-kosong', komponen: 'Daftar', judul: 'Halaman yang masih kosong', cerita: 'Ani baru mendaftar, lalu membuka Pesanan saya.', rupa: 'kosong',
        tombol: 'Buka Pesanan saya', masalah: ['Layarnya putih', 'Ani tidak tahu apakah memang kosong, masih memuat, atau rusak.'],
        tanya: 'Apa yang tampil saat belum ada isinya?',
        opsi: [
          { id: 'ajak', judul: 'Kalimat pendek dan tombol ke langkah berikutnya', akibat: 'Ani tahu harus ke mana. Kekurangannya, setiap daftar butuh kalimat sendiri.', saran: true },
          { id: 'kalimat', judul: 'Kalimat pendek saja', akibat: 'Paling sederhana. Kekurangannya, Ani berhenti di sini.' },
        ],
      },
      {
        id: 'keadaan-memuat', komponen: 'Kartu barang', judul: 'Rak yang masih memuat', cerita: 'Fotonya butuh 3 detik untuk tampil di sinyal yang lambat.', rupa: 'memuat',
        tombol: 'Buka rak', masalah: ['Tiga detik tanpa tanda apa pun', 'Beberapa orang sudah menutup tokonya sebelum barangnya tampil.'],
        tanya: 'Apa yang tampil sambil menunggu?',
        opsi: [
          { id: 'kerangka', judul: 'Kotak abu-abu seukuran kartu', akibat: 'Terasa lebih cepat, dan isinya tidak meloncat saat datang. Kekurangannya, bentuknya harus mengikuti kartu.', saran: true },
          { id: 'putar', judul: 'Lingkaran berputar di tengah', akibat: 'Mudah dibuat. Kekurangannya, layarnya tetap terasa kosong.' },
        ],
      },
      {
        id: 'keadaan-gagal', komponen: 'Pesan', judul: 'Rak yang gagal dibuka', cerita: 'Database toko sedang mati selama dua menit.', rupa: 'gagal',
        tombol: 'Buka rak', masalah: ['"Error 500"', 'Itu bahasa komputer. Ani tidak tahu harus menunggu, mengulang, atau pergi.'],
        tanya: 'Apa yang dibaca Ani?',
        opsi: [
          { id: 'coba-lagi', judul: 'Penjelasan singkat dan tombol Coba lagi', akibat: 'Ani tahu apa yang bisa dilakukan. Kekurangannya, raknya tetap belum bisa dilihat.', saran: true },
          { id: 'data-lama', judul: 'Rak terakhir, dengan tanda "belum diperbarui"', akibat: 'Ani tetap bisa melihat-lihat. Kekurangannya, sisa stoknya bisa sudah berubah.' },
        ],
      },
      {
        id: 'keadaan-status', komponen: 'Penanda status', judul: 'Warna yang tidak terlihat semua orang', cerita: 'Lunas hijau, batal merah. Raka sulit membedakan merah dan hijau.', rupa: 'status',
        tombol: 'Lihat seperti Raka', masalah: ['Semua pesanan terlihat sama', 'Untuk Raka, titik hijau dan titik merah hampir sama warnanya.'],
        tanya: 'Bagaimana supaya statusnya terbaca semua orang?',
        opsi: [
          { id: 'tulisan', judul: 'Warna dan tulisan', akibat: 'Terbaca semua orang, juga oleh alat pembaca layar. Kekurangannya, butuh sedikit ruang.', saran: true },
          { id: 'tanda', judul: 'Warna, tanda, dan tulisan', akibat: 'Paling cepat dikenali di daftar panjang. Kekurangannya, terlihat lebih ramai.' },
        ],
      },
    ],
    pahami: [
      ['Perumpamaannya', 'Lampu lalu lintas. Tiangnya satu, tetapi rupanya berubah supaya orang tahu harus apa.'],
      ['Istilahnya: keadaan (state)', 'Rupa komponen yang sama pada saat yang berbeda: biasa, ditekan, mati, memuat, salah, atau kosong.'],
      ['Istilahnya: varian (variant)', 'Sebutan Figma untuk keadaan-keadaan itu, yang disimpan dalam satu komponen.'],
      ['Istilahnya: aksesibilitas', 'Tetap bisa dipakai orang yang sulit melihat warna, memakai keyboard, atau dibantu alat pembaca layar.'],
      ['Yang ditulis di rancangan', 'Lembar komponen di atas, ditulis sebagai tabel. Desainer dan AI memakai daftar yang sama.'],
    ],
    ceritakan: 'Komponen mana yang paling sering lupa diberi keadaan, dan apa akibatnya di toko Anda?',
  };

  globalThis.PlayDesain.peta = '../peta.html';
})();
