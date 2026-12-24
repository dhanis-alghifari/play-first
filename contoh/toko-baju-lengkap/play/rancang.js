// Tahap Database untuk "Toko Benang". Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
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

  // Tahap 4 bagian 2: merancang catatan. Pengguna membongkar satu nota, menghubungkan catatannya, lalu memutuskan.
  // Langkah yang punya id adalah keputusan. Jangan mengganti ID yang sudah diputuskan.
  var LAIN_SATU = LAIN[0].nama;
  var CATATAN = ['Pembeli', 'Barang', 'Pesanan', 'Isi pesanan'];
  function taruh(potongan, ke, petunjuk, sebab) {
    return { jenis: 'taruh', kelompok: 0, potongan: potongan, ke: ke, petunjuk: petunjuk, sebab: sebab };
  }
  globalThis.PlayRancang = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    papan: 'database',
    tahap: 'Database',
    kelompok: ['Bongkar', 'Hubungkan', 'Putuskan', 'Peta', 'Selesai'],
    tempat: CATATAN,
    taruh: {
      judul: 'Potongan ini ditulis di catatan mana?',
      cerita: 'Bukunya dibongkar menjadi empat catatan. Setiap potongan cukup ditulis di satu tempat.',
      ajakan: 'Tekan salah satu catatan. Kalau salah, coba lagi saja.',
    },
    langkah: [
      {
        jenis: 'lihat', kelompok: 0, judul: 'Semua ditulis di satu buku', cerita: 'Setiap barang yang terjual ditulis satu baris, lengkap dengan alamat pembelinya. Sekarang Ani pindah rumah.',
        sebelum: [tabel('Buku penjualan', ['Pembeli', 'Alamat', 'Barang'], [['Ani', 'Jl. Melati 5', NAMA], ['Ani', 'Jl. Melati 5', LAIN_SATU], ['Budi', 'Jl. Kenanga 2', NAMA]])],
        tombol: 'Ganti alamat Ani', masalah: ['Ani sekarang punya dua alamat', 'Yang diganti baru satu baris, dan baris lainnya terlewat. Tidak ada yang tahu mana yang benar.'],
        sesudah: [tabel('Buku penjualan', ['Pembeli', 'Alamat', 'Barang'], [['Ani', 'Jl. Anggrek 9', NAMA], ['Ani', awas('Jl. Melati 5'), LAIN_SATU], ['Budi', 'Jl. Kenanga 2', NAMA]])],
        lanjut: 'Bongkar bukunya', ajakan: 'Hal yang sama sebaiknya ditulis di satu tempat saja.',
      },
      taruh('Ani, ani@contoh.id', 'Pembeli', 'Tulisan ini tetap sama walaupun Ani belanja sepuluh kali.', 'Data orangnya ditulis sekali. Kalau emailnya berubah, cukup diganti di sini.'),
      taruh(LENGKAP + ', harga di rak ' + rupiah(HARGA), 'Barang', 'Ini tetap ada walaupun belum ada yang membeli.', 'Barang punya catatannya sendiri, jadi harganya cukup diganti di satu tempat.'),
      taruh('Nomor 101, hari Senin, sudah lunas', 'Pesanan', 'Ini tentang satu kali belanja, bukan tentang orangnya.', 'Setiap kali belanja menjadi satu pesanan, dengan tanggal dan statusnya sendiri.'),
      taruh('2 buah ' + NAMA, 'Isi pesanan', 'Satu kali belanja bisa berisi beberapa macam barang. Baris mana yang menyebut jumlahnya?', 'Pesanan 101 bisa berisi beberapa barang. Setiap barang menjadi satu baris isi.'),
      taruh('Harga saat dibeli: ' + rupiah(HARGA), 'Isi pesanan', 'Harga di rak bisa naik besok. Harga di nota lama tidak boleh ikut berubah.', 'Harganya disalin ke isi pesanan, seperti angka di nota. Jadi memang ada dua harga, dan artinya berbeda.'),
      {
        jenis: 'hubung', kelompok: 1, judul: 'Berapa pesanan yang bisa dibuat Ani?', cerita: 'Ani belanja hari ini, dan mungkin belanja lagi bulan depan.', benar: 'banyak', garis: 'Satu pembeli punya banyak pesanan',
        kenapa: 'Kalau hanya boleh satu, Ani tidak bisa belanja lagi. Setiap pesanan menyebut siapa pembelinya.',
      },
      {
        jenis: 'hubung', kelompok: 1, judul: 'Berapa macam barang dalam satu pesanan?', cerita: 'Ani memasukkan ' + NAMA + ' dan ' + LAIN_SATU + ' ke keranjang yang sama.', benar: 'banyak', garis: 'Satu pesanan punya banyak isi pesanan',
        kenapa: 'Kalau hanya boleh satu, Ani harus memesan dan membayar ongkir dua kali.',
      },
      {
        jenis: 'hubung', kelompok: 1, judul: 'Satu baris isi pesanan menunjuk ke berapa barang?', cerita: 'Barisnya berbunyi "2 buah ' + NAMA + '".', benar: 'satu', garis: 'Satu baris isi pesanan menunjuk satu barang',
        kenapa: 'Dua buah tetap satu macam barang. Barang yang lain mendapat barisnya sendiri.',
      },
      {
        id: 'catatan-nomor', jenis: 'kejadian', kelompok: 2, judul: 'Dua pembeli bernama Ani', cerita: 'Pesanan hanya menulis "Ani". Hari ini ada Ani lain yang mendaftar.', wajib: true,
        aturan: 'Setiap catatan punya nomor unik, dan catatan lain menunjuk nomornya, bukan namanya.', alasan: 'Nama bisa sama dan bisa berubah. Nomor tidak.',
        sebelum: [tabel('Pembeli', ['Nama', 'Alamat'], [['Ani', 'Jl. Anggrek 9'], ['Ani', 'Jl. Mawar 1']]), tabel('Pesanan', ['Nomor', 'Pembeli'], [['101', 'Ani']])],
        tombol: 'Kirim pesanan 101', masalah: ['Paketnya sampai ke Ani yang salah', 'Ada dua Ani, dan pesanannya tidak menyebut Ani yang mana.'],
        hasil: { umum: [tabel('Pembeli', ['Nomor', 'Nama', 'Alamat'], [['7', 'Ani', 'Jl. Anggrek 9'], ['12', 'Ani', 'Jl. Mawar 1']]), tabel('Pesanan', ['Nomor', 'Pembeli'], [['101', 'Nomor 7']])] },
        beres: ['Pesanan 101 milik pembeli nomor 7', 'Walaupun namanya sama atau diganti, pesanannya tetap menunjuk orang yang benar.'],
      },
      {
        id: 'catatan-jenis', jenis: 'kejadian', kelompok: 2, judul: 'Stoknya ada, tetapi ukurannya habis', cerita: 'Rak menulis sisa ' + NAMA + ' 5 buah. Semuanya besar, dan Ani memesan yang kecil.',
        sebelum: [tabel('Barang', ['Nama', 'Sisa'], [[NAMA, '5']])],
        tombol: 'Pesan yang kecil', masalah: ['Pesanan diterima, barangnya tidak ada', 'Toko hanya tahu ada 5 buah, bukan jenis yang mana.'],
        tanya: 'Bagaimana stoknya dicatat?',
        pilihan: [
          { id: 'per-jenis', judul: 'Satu angka untuk setiap jenis', akibat: 'Yang habis langsung ketahuan, misalnya ukuran atau rasa tertentu. Kekurangannya, Anda mengisi stok lebih banyak baris.', saran: true },
          { id: 'per-barang', judul: 'Satu angka untuk satu barang', akibat: 'Paling ringkas, cocok kalau barangnya tidak punya ukuran, warna, atau rasa. Kekurangannya, jenis yang berbeda harus dibuat menjadi barang terpisah.' },
        ],
        hasil: {
          'per-jenis': [tabel('Barang', ['Nama'], [[NAMA]]), tabel('Jenis barang', ['Barang', 'Jenis', 'Sisa'], [[NAMA, 'Kecil', '0'], [NAMA, 'Besar', '5']])],
          'per-barang': [tabel('Barang', ['Nama', 'Sisa'], [[NAMA + ' kecil', '0'], [NAMA + ' besar', '5']])],
        },
        beres: ['Yang kecil terlihat habis', 'Ani tahu sebelum memesan, jadi uangnya tidak perlu dikembalikan.'],
      },
      {
        id: 'catatan-alamat', jenis: 'kejadian', kelompok: 2, judul: 'Kado untuk Ibu', cerita: 'Ani mengirim kado ke rumah ibunya. Pesanan lamanya masih dalam perjalanan ke rumahnya sendiri.',
        sebelum: [tabel('Pembeli', ['Nama', 'Alamat'], [['Ani', 'Jl. Anggrek 9']]), tabel('Pesanan', ['Nomor', 'Dikirim ke'], [['101', 'Alamat Ani'], ['102', 'Alamat Ani']])],
        tombol: 'Ganti alamat ke rumah Ibu', masalah: ['Pesanan 101 ikut pindah ke rumah Ibu', 'Alamatnya hanya ditulis di catatan Ani, jadi semua pesanannya ikut berubah.'],
        tanya: 'Di mana alamat kirimnya ditulis?',
        pilihan: [
          { id: 'di-pesanan', judul: 'Di setiap pesanan', akibat: 'Alamat terakhir ditawarkan lagi saat memesan. Sederhana dan cukup untuk mulai. Kekurangannya, Ani mengetik lagi kalau sering berganti alamat.', saran: true },
          { id: 'buku-alamat', judul: 'Di setiap pesanan, ditambah buku alamat', akibat: 'Ani memilih "Rumah" atau "Rumah Ibu". Kekurangannya, ada satu catatan dan satu halaman lagi yang harus dibuat.' },
        ],
        hasil: {
          'di-pesanan': [tabel('Pesanan', ['Nomor', 'Dikirim ke'], [['101', 'Jl. Anggrek 9'], ['102', 'Jl. Dahlia 3']])],
          'buku-alamat': [tabel('Pesanan', ['Nomor', 'Dikirim ke'], [['101', 'Jl. Anggrek 9'], ['102', 'Jl. Dahlia 3']]), tabel('Buku alamat', ['Milik', 'Nama', 'Alamat'], [['Nomor 7', 'Rumah', 'Jl. Anggrek 9'], ['Nomor 7', 'Rumah Ibu', 'Jl. Dahlia 3']])],
        },
        beres: ['Setiap paket punya alamatnya sendiri', 'Alamatnya disalin ke pesanan, jadi pesanan lama tidak ikut berubah.'],
      },
      {
        id: 'catatan-riwayat', jenis: 'kejadian', kelompok: 2, judul: 'Dua barang menghilang', cerita: 'Di rak ada 7 buah, padahal menurut hitungan Anda seharusnya 9.',
        sebelum: [tabel('Barang', ['Nama', 'Sisa'], [[NAMA, '7']])],
        tombol: 'Cari penyebabnya', masalah: ['Tidak ada jejaknya', 'Yang tersimpan hanya angka terakhir. Bisa terjual, rusak, atau salah ketik.'],
        tanya: 'Apa yang disimpan saat stok berubah?',
        pilihan: [
          { id: 'riwayat', judul: 'Setiap perubahannya', akibat: 'Setiap selisih bisa ditelusuri. Kekurangannya, catatannya bertambah terus dan Anda harus menulis alasannya.', saran: true },
          { id: 'angka-saja', judul: 'Angka terakhirnya saja', akibat: 'Paling sederhana. Kekurangannya, kalau ada selisih, Anda hanya bisa menghitung ulang barangnya.' },
        ],
        hasil: {
          riwayat: [tabel('Riwayat stok', ['Perubahan', 'Sebabnya'], [['+10', 'Barang masuk'], ['-1', 'Pesanan 101'], ['-2', 'Rusak, dicatat Sari']])],
          'angka-saja': [tabel('Barang', ['Nama', 'Sisa'], [[NAMA, '7']])],
        },
        beresPilihan: {
          riwayat: ['Ketahuan: dua barang rusak', 'Jumlah semua perubahan selalu sama dengan sisa stoknya.'],
          'angka-saja': ['Anda memilih cara yang sederhana', 'Selisih seperti ini tetap tidak bisa ditelusuri. Riwayatnya bisa ditambah nanti, tetapi hanya untuk perubahan setelah itu.'],
        },
      },
      {
        id: 'catatan-hapus-akun', jenis: 'kejadian', kelompok: 2, judul: 'Ani ingin akunnya dihapus', cerita: 'Bulan lalu Ani belanja sekali, dan Budi sekali.',
        sebelum: [tabel('Pembeli', ['Nomor', 'Nama'], [['7', 'Ani'], ['8', 'Budi']]), tabel('Pesanan', ['Nomor', 'Pembeli', 'Total'], [['101', 'Nomor 7', rupiah(HARGA)], ['103', 'Nomor 8', rupiah(HARGA)]])],
        tombol: 'Hapus semua tentang Ani', masalah: ['Penjualan bulan lalu ikut berkurang', 'Pesanan 101 ikut hilang, jadi uang di rekening tidak cocok lagi dengan catatan toko.'],
        tanya: 'Apa yang terjadi pada pesanan lamanya?',
        pilihan: [
          { id: 'samarkan', judul: 'Nama dan alamatnya dihapus, angkanya tetap', akibat: 'Data pribadinya hilang dan laporan tetap cocok. Kekurangannya, Anda tidak bisa lagi mencari pesanan lama Ani lewat namanya.', saran: true },
          { id: 'tutup-dulu', judul: 'Akunnya ditutup dulu, datanya dihapus 30 hari kemudian', akibat: 'Ani masih bisa berubah pikiran. Kekurangannya, datanya disimpan lebih lama, dan harus ada tugas yang menghapusnya.' },
        ],
        hasil: {
          samarkan: [tabel('Pembeli', ['Nomor', 'Nama'], [['7', 'Dihapus'], ['8', 'Budi']]), tabel('Pesanan', ['Nomor', 'Pembeli', 'Total'], [['101', 'Nomor 7', rupiah(HARGA)], ['103', 'Nomor 8', rupiah(HARGA)]])],
          'tutup-dulu': [tabel('Pembeli', ['Nomor', 'Nama', 'Keadaan'], [['7', 'Ani', 'Ditutup, dihapus dalam 30 hari'], ['8', 'Budi', 'Aktif']]), tabel('Pesanan', ['Nomor', 'Pembeli', 'Total'], [['101', 'Nomor 7', rupiah(HARGA)], ['103', 'Nomor 8', rupiah(HARGA)]])],
        },
        beres: ['Laporannya tetap cocok', 'Pesanannya masih ada. Setelah data Ani dihapus, tidak ada lagi nama dan alamatnya.'],
      },
      { jenis: 'peta', kelompok: 3 },
      { jenis: 'arti', kelompok: 3 },
    ],

    // Catatan di peta. kalau: hanya muncul untuk pilihan tertentu.
    catatan: [
      { nama: 'Pembeli', isi: ['Nomor', 'Nama', 'Email'], ke: [] },
      { nama: 'Buku alamat', isi: ['Nama tempat', 'Alamat'], ke: ['Pembeli'], kalau: ['catatan-alamat', 'buku-alamat'] },
      { nama: 'Barang', isi: ['Nomor', 'Nama', 'Harga di rak'], ke: [] },
      { nama: 'Jenis barang', isi: ['Ukuran atau rasa', 'Sisa stok'], ke: ['Barang'], kalau: ['catatan-jenis', 'per-jenis'] },
      { nama: 'Riwayat stok', isi: ['Perubahan', 'Sebabnya'], ke: ['Barang'], kalau: ['catatan-riwayat', 'riwayat'] },
      { nama: 'Pesanan', isi: ['Nomor', 'Alamat kirim', 'Status'], ke: ['Pembeli'] },
      { nama: 'Isi pesanan', isi: ['Jumlah', 'Harga saat dibeli'], ke: ['Pesanan', 'Barang'] },
      { nama: 'Pembayaran', isi: ['Jumlah uang', 'Status'], ke: ['Pesanan'] },
      { nama: 'Tautan sekali pakai', isi: ['Berlaku sampai'], ke: ['Pembeli'], hanya: ['pilah-lupa-password'] },
      { nama: 'Email keluar', isi: ['Isi kabar', 'Sudah terkirim atau belum'], ke: ['Pesanan'], hanya: ['pilah-kabar-otomatis'] },
      { nama: 'Ulasan', isi: ['Bintang', 'Tulisan'], ke: ['Pembeli', 'Barang'], hanya: ['pilah-ulasan'] },
      { nama: 'Favorit', isi: ['Kapan disimpan'], ke: ['Pembeli', 'Barang'], hanya: ['pilah-favorit'] },
      { nama: 'Kode diskon', isi: ['Kode', 'Potongan', 'Berlaku sampai'], ke: [], hanya: ['pilah-kode-diskon'] },
      { nama: 'Penjual', isi: ['Nama toko', 'Rekening'], ke: [], hanya: ['pilah-banyak-penjual'] },
    ],
    // Catatan yang dipakai setiap kebutuhan. Kartu buatan sendiri yang belum ada di sini ditandai di peta.
    perlu: {
      'pilah-lihat-barang': ['Barang', 'Jenis barang'],
      'pilah-pesan-bayar': ['Pembeli', 'Buku alamat', 'Jenis barang', 'Barang', 'Pesanan', 'Isi pesanan', 'Pembayaran', 'Riwayat stok'],
      'pilah-status-pesanan': ['Pesanan', 'Isi pesanan'],
      'pilah-batalkan': ['Pesanan', 'Jenis barang', 'Riwayat stok'],
      'pilah-lupa-password': ['Pembeli', 'Tautan sekali pakai'],
      'pilah-ulasan': ['Ulasan', 'Isi pesanan'],
      'pilah-favorit': ['Favorit'],
      'pilah-aplikasi-hp': ['Pembeli', 'Pesanan'],
      'pilah-atur-barang': ['Barang', 'Jenis barang', 'Riwayat stok'],
      'pilah-kirim-pesanan': ['Pesanan', 'Isi pesanan', 'Pembeli'],
      'pilah-kode-diskon': ['Kode diskon', 'Pesanan'],
      'pilah-banyak-penjual': ['Penjual', 'Barang'],
      'pilah-kabar-otomatis': ['Pembayaran', 'Pesanan', 'Email keluar'],
    },
    peta_judul: ['Ini peta catatan toko Anda', 'Setiap kotak adalah satu jenis catatan. Tekan satu kebutuhan untuk melihat catatan yang dipakainya.'],
    arti: [
      ['Perumpamaannya', 'Lemari arsip. Setiap laci berisi satu jenis kertas, dan setiap kertas punya nomor. Nota cukup menulis nomor pembelinya, tidak perlu menyalin seluruh datanya.'],
      ['Istilahnya: tabel', 'Satu kotak di peta tadi. Isinya baris (satu pembeli) dan kolom (nama, email).'],
      ['Istilahnya: kunci utama (primary key)', 'Nomor unik setiap baris, seperti nomor 7 untuk Ani.'],
      ['Istilahnya: relasi (foreign key)', 'Nomor yang menunjuk ke catatan lain. Pesanan 101 menunjuk pembeli nomor 7.'],
      ['Istilahnya: normalisasi', 'Menulis satu hal di satu tempat saja, supaya tidak ada dua versi yang berbeda. Harga dan alamat di nota lama adalah pengecualian yang disengaja.'],
    ],
    akhir: ['Ini rancangan catatan toko Anda', 'Claude memakai peta ini untuk menulis rancangan database. Berikutnya, backend yang menjaga siapa boleh mengubahnya.'],
  };

  globalThis.PlayRancang.peta = 'peta.html';
})();
