// Tahap Uji desain dengan orang untuk "Toko Benang". Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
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

  // Uji desain dengan orang sungguhan. Tugasnya ikut kartu "Wajib sekarang" di kebutuhan/pilah.js.
  // Yang boleh disesuaikan adalah teksnya. ID tugas, kata, dan perbaikan dipakai mesin di orang.html, jadi jangan diganti.
  var UKURAN = (/^ukuran\s+(S|M|L|XL)$/i.exec(P.varian || '') || [])[1];
  globalThis.PlayOrang = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    barang: RAK,
    ukuran: UKURAN ? UKURAN.toUpperCase() : null,

    // kartu: tugas hanya muncul kalau salah satu kartunya wajib.
    tugas: [
      { id: 'beli', nama: 'Membeli barang', kartu: ['pilah-pesan-bayar'], perintah: 'Beli ' + LENGKAP + ', sampai lunas.' },
      {
        id: 'status', nama: 'Mencari kabar kiriman', kartu: ['pilah-status-pesanan'], perintah: 'Anda sudah membeli ' + NAMA + '. Cari tahu kirimannya sudah sampai mana.',
        jawab: { tanya: 'Kirimannya sudah sampai mana?', opsi: ['Belum dibayar', 'Sedang dikirim', 'Sudah diterima'], benar: 'Sedang dikirim' },
      },
      { id: 'batal', nama: 'Membatalkan pesanan', kartu: ['pilah-batalkan'], perintah: 'Anda tidak jadi membeli ' + LAIN[0].nama + ', dan belum membayarnya. Batalkan pesanannya.' },
      { id: 'lupa', nama: 'Mengganti password yang lupa', kartu: ['pilah-lupa-password'], perintah: 'Anda lupa password. Minta tautan untuk menggantinya.' },
    ],

    kesan: {
      nama: 'Kesan 5 detik', tanya: 'Apa yang bisa Anda lakukan di halaman tadi?',
      opsi: ['Melihat pesanan yang sudah dibayar', 'Memilih dan membeli barang', 'Mendaftar menjadi penjual'], benar: 'Memilih dan membeli barang',
      jual: 'Menurut Anda, toko ini menjual apa?',
    },

    // Arti tulisan. Contohnya digambar oleh mesin sesuai pilihan pemilik toko.
    kata: [
      { id: 'kata-batal', nama: 'Arti "Batalkan pesanan"', kartu: ['pilah-batalkan'], tanya: 'Kalau tombol ini ditekan, apa yang terjadi?', opsi: ['Barangnya keluar dari keranjang', 'Uang saya dikembalikan', 'Pesanannya tidak jadi dibeli'], benar: 'Pesanannya tidak jadi dibeli' },
      { id: 'kata-menunggu', nama: 'Arti "Menunggu bayar"', kartu: ['pilah-status-pesanan', 'pilah-batalkan'], tanya: 'Siapa yang harus melakukan sesuatu sekarang?', opsi: ['Saya, harus membayar', 'Penjual, harus mengirim', 'Tidak ada, tinggal ditunggu'], benar: 'Saya, harus membayar' },
      { id: 'kata-habis', nama: 'Arti ukuran yang habis', kartu: ['pilah-pesan-bayar'], tanya: 'Ada satu ukuran yang rupanya berbeda. Artinya apa?', opsi: ['Paling banyak dibeli', 'Sedang habis', 'Tidak cocok untuk saya'], benar: 'Sedang habis' },
    ],

    // Setiap perbaikan benar-benar mengubah toko yang dicoba orang berikutnya. halaman: yang diperlihatkan sebelum dan sesudahnya.
    perbaikan: {
      kesan: [{ id: 'kalimat', halaman: 'rak', judul: 'Tulis isi tokonya dalam satu kalimat di atas rak', akibat: 'Orang langsung tahu tokonya. Kekurangannya, barangnya turun sedikit.', saran: true }],
      beli: [
        { id: 'langkah', halaman: 'detail', judul: 'Tulis langkahnya di atas: Pilih, Alamat, Bayar', akibat: 'Orang tahu sedang di mana dan apa berikutnya. Kekurangannya, memakan satu baris.', saran: true },
        { id: 'langsung', halaman: 'detail', judul: 'Tombolnya menjadi "Beli sekarang"', akibat: 'Lebih jelas untuk yang membeli satu barang. Kekurangannya, orang bisa ragu cara membeli dua barang.' },
      ],
      status: [
        { id: 'pintasan', halaman: 'rak', judul: 'Tautan ke pesanan di atas rak', akibat: 'Terlihat begitu toko dibuka. Kekurangannya, orang yang belum pernah membeli ikut melihatnya.', saran: true },
        { id: 'nama-pesanan', halaman: 'rak', judul: 'Menu "Pesanan" diganti "Lacak pesanan"', akibat: 'Menunya menjawab pertanyaan orang. Kekurangannya, tulisannya lebih panjang.' },
      ],
      batal: [
        { id: 'pintasan', halaman: 'rak', judul: 'Tautan ke pesanan di atas rak', akibat: 'Terlihat begitu toko dibuka. Kekurangannya, orang yang belum pernah membeli ikut melihatnya.', saran: true },
        { id: 'nama-pesanan', halaman: 'rak', judul: 'Menu "Pesanan" diganti "Lacak pesanan"', akibat: 'Menunya menjawab pertanyaan orang. Kekurangannya, tulisannya lebih panjang.' },
      ],
      lupa: [
        { id: 'bantuan', halaman: 'akun', judul: 'Tombol "Tidak bisa masuk?" di atas kolom', akibat: 'Terlihat sebelum orang mencoba berkali-kali. Kekurangannya, kolom masuk turun sedikit.', saran: true },
        { id: 'nama-akun', halaman: 'rak', judul: 'Menu "Akun" diganti "Masuk akun"', akibat: 'Cocok untuk yang belum masuk. Kekurangannya, tulisannya harus berganti setelah orang masuk.' },
      ],
      'kata-batal': [{ id: 'kata-batal', halaman: 'pesanan', judul: 'Tombolnya menjadi "Tidak jadi beli"', akibat: 'Memakai kata yang biasa diucapkan. Kekurangannya, terasa kurang resmi.', saran: true }],
      'kata-menunggu': [{ id: 'kata-menunggu', halaman: 'pesanan', judul: 'Tulisannya menjadi "Belum Anda bayar"', akibat: 'Jelas siapa yang harus bergerak. Kekurangannya, terasa sedikit menagih.', saran: true }],
      'kata-habis': [{ id: 'kata-habis', halaman: 'detail', judul: 'Tulis "habis" di samping ukurannya', akibat: 'Tidak perlu ditebak. Kekurangannya, tombol ukurannya lebih lebar.', saran: true }],
    },
  };

  globalThis.PlayOrang.peta = '../peta.html';
})();
