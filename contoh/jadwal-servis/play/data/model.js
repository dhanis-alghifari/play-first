// Database untuk "Servis Sejuk". Dibuat oleh siapkan.mjs dari play/aplikasi.json.
// Jangan mengganti ID yang sudah pernah diputuskan pengguna.
(function () {
  'use strict';
  var APLIKASI = {
    "nama": "Servis Sejuk",
    "warna": "#17663f",
    "jenis": "jadwal",
    "ciri": {
      "akun": true,
      "pengelola": true,
      "uang": false,
      "rebutan": true
    },
    "kata": {
      "aksiPengelola": "Pindahkan teknisi",
      "angka": "Rumah hari ini",
      "angkaAsli": "4 rumah",
      "angkaPalsu": "1 rumah"
    },
    "khas": [
      {
        "pola": "urutan",
        "id": "khas-selesai-tanpa-foto",
        "judul": "Ditandai selesai tanpa foto",
        "cerita": "Budi menekan selesai saat masih di jalan ke rumah Ani.",
        "hal": "Servis AC di rumah Ani",
        "gambar": "🔧",
        "orang": [
          "Budi"
        ],
        "tombol": "Tandai selesai",
        "syarat": "Foto hasil servis",
        "aturan": "Servis baru bisa ditandai selesai setelah fotonya ada.",
        "akibat": "Ani mengeluh belum ada yang datang, dan tidak ada bukti pekerjaannya.",
        "wajib": true
      },
      {
        "pola": "batas",
        "id": "khas-teknisi-penuh",
        "judul": "Teknisi mendapat terlalu banyak rumah",
        "cerita": "Budi sudah punya 4 rumah hari Sabtu, lalu satu rumah lagi ditambahkan.",
        "hal": "Rumah untuk Budi hari Sabtu",
        "gambar": "🏠",
        "orang": [
          "Admin"
        ],
        "tombol": "Tambah satu rumah",
        "batas": 4,
        "sudah": 4,
        "minta": 1,
        "satuan": "rumah",
        "aturan": "Satu teknisi paling banyak 4 rumah sehari.",
        "akibat": "Rumah terakhir baru didatangi malam hari, atau tidak didatangi sama sekali."
      }
    ]
  };

  // Alat bantu bersama untuk permainan aplikasi apa saja: aplikasi, aman, dan data.
  // APLIKASI berasal dari play/aplikasi.json. Kata-katanya mengikuti jenis aplikasi, dan bisa diganti lewat "kata".
  var KATA = {
    toko: { benda: 'pesanan', satu: 'Barang terakhir di rak', ambil: 'Beli sekarang', induk: 'Barang', namaInduk: 'Tas anyaman', isian: 'Pesanan Ani', rahasia: 'Alamat rumah', aksiPengelola: 'Ubah harga', angka: 'Harga', angkaAsli: 'Rp250.000', angkaPalsu: 'Rp1' },
    jadwal: { benda: 'jadwal', satu: 'Sabtu pukul 10.00', ambil: 'Pesan jam ini', induk: 'Layanan', namaInduk: 'Cuci AC', isian: 'Jadwal Ani', rahasia: 'Alamat dan nomor telepon', aksiPengelola: 'Tutup hari Sabtu', angka: 'Biaya', angkaAsli: 'Rp250.000', angkaPalsu: 'Rp1' },
    kerja: { benda: 'tugas', satu: 'Mobil kantor hari Senin', ambil: 'Pakai mobil ini', induk: 'Proyek', namaInduk: 'Buka cabang baru', isian: 'Pengajuan Ani', rahasia: 'Alasan cuti sakit', aksiPengelola: 'Setujui pengajuan', angka: 'Sisa cuti', angkaAsli: '3 hari', angkaPalsu: '90 hari' },
    perkenalan: { benda: 'pesan masuk', satu: 'Konsultasi hari Sabtu', ambil: 'Pilih hari ini', induk: 'Layanan', namaInduk: 'Foto acara', isian: 'Pesan dari Ani', rahasia: 'Nomor telepon', aksiPengelola: 'Ubah isi halaman', angka: 'Biaya', angkaAsli: 'Rp900.000', angkaPalsu: 'Rp1' },
    kelas: { benda: 'jawaban', satu: 'Kursi terakhir di kelas Sabtu', ambil: 'Ikut kelas', induk: 'Kelas', namaInduk: 'Menggambar', isian: 'Jawaban Ani', rahasia: 'Nilai dan catatan guru', aksiPengelola: 'Ubah nilai', angka: 'Nilai', angkaAsli: '70', angkaPalsu: '100' },
    lain: { benda: 'catatan', satu: 'Tempat terakhir', ambil: 'Ambil tempat', induk: 'Kelompok', namaInduk: 'Kelompok pertama', isian: 'Catatan Ani', rahasia: 'Isi catatan pribadi', aksiPengelola: 'Hapus anggota', angka: 'Jumlah', angkaAsli: '1', angkaPalsu: '999' },
  };
  // Ciri menentukan kejadian mana yang berlaku. akun: orang masuk dengan akunnya. pengelola: ada yang boleh lebih banyak.
  // uang: menerima pembayaran. rebutan: ada yang jumlahnya terbatas dan diambil orang.
  var CIRI = Object.assign({ akun: true, pengelola: true, uang: false, rebutan: ['toko', 'jadwal', 'kelas'].indexOf(APLIKASI.jenis) >= 0 }, APLIKASI.ciri);
  // Aplikasi yang tidak menerima uang tidak bercerita tentang harga.
  var ANGKA = CIRI.uang || APLIKASI.jenis === 'kerja' || APLIKASI.jenis === 'kelas' ? {} : { angka: KATA.lain.angka, angkaAsli: KATA.lain.angkaAsli, angkaPalsu: KATA.lain.angkaPalsu };
  var AKSI = !CIRI.uang && APLIKASI.jenis === 'toko' ? { aksiPengelola: 'Hapus anggota' } : {};
  var W = Object.assign({}, KATA[APLIKASI.jenis], ANGKA, AKSI, APLIKASI.kata);
  var BANYAK = 100000;

  function tabel(judul, kolom, baris) { return { judul: judul, kolom: kolom, baris: baris }; }
  function awas(teks) { return { teks: teks, bahaya: true }; }
  function sukses(teks) { return { jenis: 'sukses', teks: teks }; }
  function bahaya(teks) { return { jenis: 'bahaya', teks: teks }; }
  function info(teks) { return { jenis: '', teks: teks }; }
  function titik(angka) { return String(angka).replace(/\B(?=(\d{3})+$)/g, '.'); }
  // Batang yang memperlihatkan berapa baris yang dibaca. Batasnya sama untuk semua kejadian cepat.
  function dibaca(baris) { return [{ nama: 'Baris yang dibaca', isi: baris, batas: 100 }]; }
  function terbaca(baris) { return baris > 100 ? awas(titik(baris)) : titik(baris); }

  // Database untuk aplikasi apa saja: tiga kejadian supaya catatannya benar, empat supaya tetap cepat.
  // Kata dan alat bantunya ada di alat-umum.js.

  globalThis.PlayModel = {
    toko: { nama: APLIKASI.nama, warna: APLIKASI.warna },
    tahap: 'Database',
    penutup: 'Ini keputusan untuk aplikasi Anda',
    papan: { kiri: 'Layar aplikasi', kanan: 'Catatan database' },
    pemanasan: { jejak: 'Hari biasa', lanjut: 'Dengan satu orang dan sedikit data, semuanya lancar. Sekarang kita coba kalau ramai.' },
    label: { dicatat: 'Yang disiapkan di database', dicek: 'Cara mengujinya' },
    ceritakan: 'Daftar mana di aplikasi Anda yang akan paling panjang setelah satu tahun, dan siapa yang membukanya?',

    belanjaNormal: {
      judul: 'Menyimpan satu isian',
      cerita: 'Ani baru pertama kali memakai aplikasi Anda. Anda yang menekan tombolnya. Semua isinya karangan.',
      awal: { isi: false, simpan: false },
      aksi: [
        { jenis: 'isi', oleh: 'Ani', tombol: 'Isi formulir' },
        { jenis: 'simpan', oleh: 'Ani', tombol: 'Simpan' },
      ],
      jalankan: function (kondisi, aksi) {
        kondisi[aksi.jenis] = true;
        kondisi.kabar = aksi.jenis === 'isi'
          ? 'Isian Ani masih di layarnya. Database belum mencatat apa-apa.'
          : 'Database menambah satu baris, lengkap dengan nama pemiliknya.';
      },
      hasilWajib: function (kondisi) { return kondisi.simpan; },
      layar: function (kondisi) {
        if (kondisi.simpan) return { judul: 'Tersimpan', gambar: '✅', pesan: sukses('Isian Anda sudah masuk.') };
        return { judul: 'Isian baru', gambar: '📝', baris: kondisi.isi ? [['Nama', 'Ani']] : [] };
      },
      catatan: function (kondisi) { return [tabel('Isian', ['Nomor', 'Pemilik'], kondisi.simpan ? [['1', 'Ani']] : [])]; },
      beres: { judul: 'Tersimpan', isi: 'Satu isian menjadi satu baris di database.' },
    },

    kejadian: [
      {
        id: 'data-rebutan',
        judul: 'Dua orang mengambil satu hal yang sama',
        cerita: 'Hanya tersisa satu, dan Ani serta Budi membukanya bersamaan.',
        wajib: true,
        aturan: 'Satu hal yang terbatas hanya bisa menjadi milik satu orang.',
        alasan: 'Kalau dua orang sama-sama dijanjikan, salah satunya pasti kecewa, dan Anda yang harus menjelaskan.',
        awal: { pemilik: [], layar: { Ani: '', Budi: '' }, tunggu: [] },
        aksi: [
          { jenis: 'ambil', oleh: 'Ani', tombol: W.ambil },
          { jenis: 'ambil', oleh: 'Budi', tombol: W.ambil },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          var orang = aksi.oleh;
          if (aturanAktif && kondisi.pemilik.length) {
            kondisi.layar[orang] = pilihan;
            if (pilihan === 'daftar-tunggu') kondisi.tunggu.push(orang);
            kondisi.kabar = 'Database memeriksa lagi tepat saat menyimpan. Sudah ada pemiliknya, jadi Budi ditolak dengan sopan.';
            return;
          }
          kondisi.pemilik.push(orang);
          kondisi.layar[orang] = 'dapat';
          kondisi.kabar = kondisi.pemilik.length > 1
            ? 'Layar Budi masih menulis tersedia, jadi permintaannya ikut disimpan. Sekarang pemiliknya dua.'
            : 'Permintaan Ani disimpan. Layar Budi belum tahu.';
        },
        hasilWajib: function (kondisi) { return kondisi.pemilik.length === 1; },
        layar: function (kondisi, orang) {
          var hasil = kondisi.layar[orang];
          var dasar = { judul: 'Pilihan Anda', gambar: '📌', nama: W.satu };
          if (hasil === 'dapat') dasar.pesan = sukses('Berhasil. Ini milik Anda.');
          else if (hasil === 'daftar-tunggu') dasar.pesan = info('Baru saja diambil orang lain. Anda masuk daftar tunggu.');
          else if (hasil) dasar.pesan = info('Baru saja diambil orang lain. Silakan pilih yang lain.');
          else dasar.baris = [['Keadaan', 'Tersedia']];
          return dasar;
        },
        catatan: function (kondisi) {
          return [
            tabel('Pemilik', ['Yang terbatas', 'Milik'], kondisi.pemilik.map(function (p, i) { return [W.satu, i ? awas(p) : p]; })),
            tabel('Daftar tunggu', ['Nama'], kondisi.tunggu.map(function (p) { return [p]; })),
          ];
        },
        masalah: { judul: 'Satu hal, dua pemilik', isi: 'Keduanya mendapat tulisan berhasil. Tidak ada tanda salah di layar mana pun.' },
        pertanyaan: 'Apa yang dilihat orang yang terlambat?',
        pilihan: [
          { id: 'tawarkan-lain', judul: 'Tawarkan yang lain', akibat: 'Orangnya langsung bisa memilih lagi. Kekurangannya, ia tidak dikabari kalau yang ini kosong lagi.', saran: true },
          { id: 'daftar-tunggu', judul: 'Masukkan ke daftar tunggu', akibat: 'Orangnya punya kesempatan kedua. Kekurangannya, Anda perlu mengirim kabar dan batas waktu menjawab.' },
        ],
        beres: { judul: 'Pemiliknya tetap satu', isi: 'Budi tahu apa yang terjadi, dan tidak ada janji yang bertabrakan.' },
        pahami: {
          perumpamaan: 'Satu kunci ruangan di meja depan. Siapa yang mengambil lebih dulu, dia yang masuk.',
          istilah: [
            { nama: 'race condition', arti: 'Dua permintaan datang hampir bersamaan, dan hasilnya tergantung siapa yang lebih cepat.' },
            { nama: 'nilai unik', arti: 'Larangan di database supaya tidak ada dua baris dengan isi yang sama.' },
          ],
          dicatat: 'Larangan dua pemilik dipasang di database, bukan hanya di layar.',
          dicek: 'Kirim sepuluh permintaan sekaligus. Yang berhasil harus tepat satu.',
        },
      },

      {
        id: 'data-dobel',
        judul: 'Tombol Simpan ditekan dua kali',
        cerita: 'Internet Ani lambat. Layarnya diam, jadi ia menekan sekali lagi.',
        wajib: true,
        aturan: 'Satu isian yang dikirim berulang kali tetap disimpan satu kali.',
        alasan: 'Internet lambat adalah hal biasa. Orang tidak salah kalau menekan lagi.',
        awal: { kirim: 0, baris: 0 },
        aksi: [
          { jenis: 'kirim', oleh: 'Ani', tombol: 'Simpan' },
          { jenis: 'kirim', oleh: 'Ani', tombol: 'Simpan lagi' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          kondisi.kirim += 1;
          if (aturanAktif && kondisi.baris) {
            kondisi.kabar = 'Kode isiannya sama dengan yang tadi. Database menjawab "sudah ada", tanpa menambah baris.';
            return;
          }
          kondisi.baris += 1;
          kondisi.kabar = kondisi.baris > 1 ? 'Database mengira ini isian baru, lalu mencatatnya lagi.' : 'Isian pertama tersimpan, tetapi jawabannya belum sampai ke Ani.';
        },
        hasilWajib: function (kondisi) { return kondisi.kirim === 2 && kondisi.baris === 1; },
        layar: function (kondisi) {
          if (kondisi.kirim < 2) return { judul: 'Isian baru', gambar: '📝', pesan: kondisi.kirim ? info('Sebentar...') : undefined };
          return kondisi.baris > 1
            ? { judul: 'Milik saya', gambar: '👯', baris: [['Jumlah isian', kondisi.baris]], pesan: bahaya('Isian yang sama muncul dua kali.') }
            : { judul: 'Milik saya', gambar: '✅', baris: [['Jumlah isian', kondisi.baris]], pesan: sukses('Tersimpan satu kali.') };
        },
        catatan: function (kondisi) {
          var baris = [];
          for (var i = 0; i < kondisi.baris; i++) baris.push([String(i + 1), 'Ani', i ? awas('Isian yang sama') : 'Isian pertama']);
          return [tabel('Isian', ['Nomor', 'Pemilik', 'Isi'], baris)];
        },
        masalah: { judul: 'Isiannya jadi dua', isi: 'Kalau ini pembayaran, uangnya ditarik dua kali. Kalau ini laporan, angkanya salah.' },
        beres: { judul: 'Tetap satu', isi: 'Ani boleh menekan berkali-kali. Hasilnya sama.' },
        pahami: {
          perumpamaan: 'Menekan tombol lift dua kali tidak memanggil dua lift.',
          istilah: [{ nama: 'idempoten', arti: 'Dikerjakan sekali atau sepuluh kali, hasilnya sama.' }],
          dicatat: 'Setiap isian membawa kode dari layar, dan kode itu tidak boleh kembar di database.',
          dicek: 'Kirim isian yang sama dua kali bersamaan. Barisnya harus tetap satu.',
        },
      },

      {
        id: 'data-induk-dihapus',
        judul: 'Satu data dihapus, yang lain ikut hilang',
        cerita: 'Admin merapikan daftar dan menghapus "' + W.namaInduk + '". Padahal masih ada tiga catatan lama yang memakainya.',
        wajib: true,
        aturan: 'Menghapus satu data tidak pernah ikut menghapus riwayat orang lain.',
        alasan: 'Riwayat adalah bukti. Setelah hilang, tidak ada tombol untuk mengembalikannya.',
        awal: { induk: 'Tampil', riwayat: 3, dibuka: false, ditekan: false },
        aksi: [
          { jenis: 'hapus', oleh: 'Admin', tombol: 'Hapus' },
          { jenis: 'buka', oleh: 'Ani', tombol: 'Buka riwayat saya' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'buka') {
            kondisi.dibuka = true;
            kondisi.kabar = kondisi.riwayat ? 'Riwayat Ani masih lengkap.' : 'Riwayat Ani kosong, padahal ia tidak menghapus apa-apa.';
            return;
          }
          kondisi.ditekan = true;
          if (!aturanAktif) {
            kondisi.induk = 'Terhapus';
            kondisi.riwayat = 0;
            kondisi.kabar = 'Datanya dihapus, dan tiga catatan yang terhubung ikut terbuang.';
          } else if (pilihan === 'tolak') {
            kondisi.induk = 'Tampil, tidak bisa dihapus';
            kondisi.kabar = 'Database menolak, karena masih ada tiga catatan yang memakainya.';
          } else {
            kondisi.induk = 'Disembunyikan';
            kondisi.kabar = 'Datanya hanya diberi tanda disembunyikan. Tiga catatan lama tetap terhubung.';
          }
        },
        hasilWajib: function (kondisi) { return kondisi.riwayat === 3; },
        layar: function (kondisi, orang) {
          if (orang === 'Admin') {
            return { judul: 'Atur data', gambar: '🗂️', nama: W.namaInduk, baris: [['Keadaan', kondisi.induk]] };
          }
          if (!kondisi.dibuka) return { judul: 'Riwayat saya', gambar: '🧾' };
          return kondisi.riwayat
            ? { judul: 'Riwayat saya', gambar: '🧾', baris: [['Jumlah catatan', kondisi.riwayat]], pesan: sukses('Semua catatan lama masih ada.') }
            : { judul: 'Riwayat saya', gambar: '❔', pesan: bahaya('Belum ada catatan.') };
        },
        catatan: function (kondisi) {
          return [
            tabel(W.induk, ['Nama', 'Keadaan'], [[W.namaInduk, kondisi.induk === 'Terhapus' ? awas('Terhapus') : kondisi.induk]]),
            tabel('Riwayat', ['Yang memakainya'], [[kondisi.riwayat ? kondisi.riwayat : awas('0')]]),
          ];
        },
        masalah: { judul: 'Riwayat Ani ikut hilang', isi: 'Admin hanya ingin merapikan daftar. Tidak ada peringatan sama sekali.' },
        pertanyaan: 'Apa yang terjadi saat Admin menekan Hapus?',
        pilihan: [
          { id: 'sembunyikan', judul: 'Disembunyikan dari daftar', akibat: 'Daftarnya rapi dan riwayatnya aman. Kekurangannya, datanya tetap tersimpan.', saran: true },
          { id: 'tolak', judul: 'Ditolak selama masih dipakai', akibat: 'Paling tegas. Kekurangannya, Admin harus memindahkan catatan lamanya dulu.' },
        ],
        beres: { judul: 'Riwayatnya utuh', isi: 'Daftar bisa dirapikan tanpa merusak catatan lama.' },
        pahami: {
          perumpamaan: 'Mencabut papan nama toko yang tutup tidak membakar nota pelanggannya.',
          istilah: [
            { nama: 'relasi', arti: 'Hubungan antara dua catatan, misalnya riwayat menunjuk ke data yang dipakainya.' },
            { nama: 'soft delete', arti: 'Data diberi tanda terhapus, tetapi barisnya masih ada.' },
          ],
          dicatat: 'Setiap hubungan menyebut apa yang terjadi kalau data yang ditunjuk dihapus.',
          dicek: 'Hapus data yang masih dipakai. Jumlah riwayatnya harus tetap sama.',
        },
      },

      {
        id: 'cepat-cari',
        judul: 'Datanya bertambah menjadi 100.000 baris',
        cerita: 'Aplikasinya laris. Ani hanya ingin melihat miliknya sendiri.',
        wajib: true,
        aturan: 'Mencari sesuatu tidak boleh membaca seluruh catatan.',
        alasan: 'Yang membaca semuanya terasa cepat hari ini, lalu makin lambat setiap bulan.',
        awal: { isi: 100, baris: 0, dicari: false },
        aksi: [
          { jenis: 'tumbuh', oleh: 'Waktu', tombol: 'Maju satu tahun' },
          { jenis: 'cari', oleh: 'Ani', tombol: 'Lihat milik saya' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'tumbuh') {
            kondisi.isi = BANYAK;
            kondisi.kabar = 'Sekarang ada 100.000 baris, milik ribuan orang.';
            return;
          }
          kondisi.dicari = true;
          kondisi.baris = aturanAktif ? 12 : kondisi.isi;
          kondisi.kabar = aturanAktif
            ? 'Database membuka daftar isi menurut pemilik, lalu langsung ke 12 baris milik Ani.'
            : 'Database membaca 100.000 baris satu per satu untuk menemukan 12 milik Ani.';
        },
        hasilWajib: function (kondisi) { return kondisi.dicari && kondisi.baris <= 100; },
        layar: function (kondisi, orang) {
          if (orang === 'Waktu') return { judul: 'Kalender', gambar: '📅', baris: [['Jumlah baris', titik(kondisi.isi)]] };
          if (!kondisi.dicari) return { judul: 'Milik saya', gambar: '🔎' };
          return kondisi.baris > 100
            ? { judul: 'Milik saya', gambar: '⏳', batang: dibaca(kondisi.baris), pesan: bahaya('Masih memuat...') }
            : { judul: 'Milik saya', gambar: '📋', batang: dibaca(kondisi.baris), pesan: sukses('12 milik Anda langsung tampil.') };
        },
        catatan: function (kondisi) {
          return [
            tabel('Isi database', ['Nama catatan', 'Jumlah baris'], [[W.benda, titik(kondisi.isi)]]),
            tabel('Kerja database', ['Baris dibaca', 'Baris terpakai'], kondisi.dicari ? [[terbaca(kondisi.baris), '12']] : []),
          ];
        },
        masalah: { judul: 'Membaca 100.000 untuk mendapat 12', isi: 'Kodenya tidak berubah sejak hari pertama. Yang berubah hanya jumlah datanya.' },
        beres: { judul: 'Hanya membaca yang perlu', isi: 'Dengan 100 baris atau 100.000 baris, kerjanya hampir sama.' },
        pahami: {
          perumpamaan: 'Mencari satu nama di buku telepon yang urut, bukan di tumpukan kertas yang acak.',
          istilah: [
            { nama: 'query', arti: 'Satu permintaan ke database, misalnya "ambil semua milik Ani".' },
            { nama: 'index', arti: 'Daftar isi untuk database. Dibuat menurut hal yang sering dicari, misalnya pemilik.' },
          ],
          dicatat: 'Index untuk setiap hal yang dipakai mencari, dan untuk setiap hubungan antarcatatan.',
          dicek: 'Isi database percobaan dengan 100.000 baris, lalu hitung berapa baris yang dibaca.',
        },
      },

      {
        id: 'cepat-berulang',
        judul: 'Satu daftar, 51 kali bertanya',
        cerita: 'Admin membuka daftar berisi 50 baris. Setiap baris perlu nama pemiliknya.',
        wajib: true,
        aturan: 'Satu daftar diambil dengan beberapa permintaan saja, bukan satu permintaan per baris.',
        alasan: 'Setiap permintaan perlu bolak-balik. Sedikit demi sedikit, layarnya jadi lama terbuka.',
        awal: { tanya: 0, buka: false },
        aksi: [{ jenis: 'buka', oleh: 'Admin', tombol: 'Buka daftar' }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          kondisi.buka = true;
          kondisi.tanya = aturanAktif ? 2 : 51;
          kondisi.kabar = aturanAktif
            ? 'Satu permintaan untuk 50 baris, lalu satu permintaan untuk semua nama pemiliknya.'
            : 'Satu permintaan untuk daftarnya, lalu 50 permintaan lagi untuk nama pemilik satu per satu.';
        },
        hasilWajib: function (kondisi) { return kondisi.buka && kondisi.tanya <= 3; },
        layar: function (kondisi) {
          if (!kondisi.buka) return { judul: 'Semua isian', gambar: '📋' };
          var batang = [{ nama: 'Bolak-balik ke database', isi: kondisi.tanya, batas: 3, satuan: 'kali' }];
          return kondisi.tanya > 3
            ? { judul: 'Semua isian', gambar: '⏳', batang: batang, pesan: bahaya('Nama pemiliknya muncul satu per satu.') }
            : { judul: 'Semua isian', gambar: '📋', batang: batang, pesan: sukses('50 baris tampil sekaligus.') };
        },
        catatan: function (kondisi) {
          return [tabel('Kerja database', ['Baris tampil', 'Permintaan'], kondisi.buka ? [['50', kondisi.tanya > 3 ? awas(kondisi.tanya) : kondisi.tanya]] : [])];
        },
        masalah: { judul: '51 permintaan untuk satu layar', isi: 'Setiap permintaannya cepat, jadi tidak ada yang terlihat salah. Yang lama adalah bolak-baliknya.' },
        beres: { judul: 'Cukup dua kali', isi: 'Daftar 50 baris atau 500 baris tetap dua permintaan.' },
        pahami: {
          perumpamaan: 'Belanja dengan satu daftar, bukan pulang dulu setiap mendapat satu barang.',
          istilah: [{ nama: 'N+1', arti: 'Satu permintaan untuk daftarnya, ditambah satu lagi untuk setiap barisnya.' }],
          dicatat: 'Data yang tampil bersama diambil bersama.',
          dicek: 'Hitung permintaan saat daftar dibuka dengan 5 baris dan 50 baris. Jumlahnya harus sama.',
        },
      },

      {
        id: 'cepat-halaman',
        judul: 'Halaman ke-2.000 lebih lambat dari halaman pertama',
        cerita: 'Admin mencari isian lama, jadi ia melompat jauh ke belakang.',
        aturan: 'Daftar panjang diambil sepotong, dan potongan yang jauh secepat potongan pertama.',
        alasan: 'Data lama tetap dibutuhkan, misalnya saat ada yang bertanya.',
        awal: { hal: 1, baris: 25 },
        aksi: [{ jenis: 'jauh', oleh: 'Admin', tombol: 'Cari yang lama' }],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          kondisi.hal = 2000;
          kondisi.baris = aturanAktif ? 25 : 50000;
          kondisi.kabar = !aturanAktif
            ? 'Database menghitung 50.000 baris dari depan, membuang hampir semuanya, lalu menampilkan 25.'
            : pilihan === 'saring-dulu'
              ? 'Admin memilih bulannya dulu. Database langsung ke bulan itu dan mengambil 25 baris.'
              : 'Database mengingat baris terakhir yang tampil, lalu mengambil 25 baris sesudahnya.';
        },
        hasilWajib: function (kondisi) { return kondisi.hal === 2000 && kondisi.baris <= 100; },
        layar: function (kondisi) {
          return {
            judul: 'Semua isian', gambar: kondisi.baris > 100 ? '⏳' : '📋', batang: dibaca(kondisi.baris),
            pesan: kondisi.hal === 1 ? info('Halaman pertama langsung tampil.')
              : kondisi.baris > 100 ? bahaya('Masih memuat...') : sukses('Isian lama langsung tampil.'),
          };
        },
        catatan: function (kondisi) {
          return [tabel('Kerja database', ['Baris dibaca', 'Baris terpakai'], [[terbaca(kondisi.baris), '25']])];
        },
        masalah: { judul: 'Membaca 50.000 untuk menampilkan 25', isi: 'Halaman pertama selalu cepat, jadi masalah ini baru ketahuan setelah datanya banyak.' },
        pertanyaan: 'Bagaimana orang menemukan isian yang lama?',
        pilihan: [
          { id: 'muat-lagi', judul: 'Tombol "Muat lagi"', akibat: 'Mudah di HP. Kekurangannya, untuk mencapai yang sangat lama perlu banyak menekan.', saran: true },
          { id: 'saring-dulu', judul: 'Pilih bulan atau cari dulu', akibat: 'Cepat sampai ke yang dicari. Kekurangannya, orang harus ingat kira-kira kapan.' },
        ],
        beres: { judul: 'Yang jauh sama cepatnya', isi: 'Database hanya membaca 25 baris yang tampil.' },
        pahami: {
          perumpamaan: 'Memakai pembatas buku, bukan menghitung halaman dari sampul setiap kali membaca.',
          istilah: [{ nama: 'pagination', arti: 'Membagi daftar panjang menjadi potongan kecil.' }],
          dicatat: 'Setiap daftar punya urutan yang pasti dan batas jumlah.',
          dicek: 'Buka bagian paling belakang dari 100.000 baris. Yang dibaca harus sama dengan bagian depan.',
        },
      },

      {
        id: 'cepat-laporan',
        judul: 'Laporan menghitung semuanya dari awal',
        cerita: 'Admin membuka laporan tahun ini tepat saat aplikasinya ramai.',
        aturan: 'Laporan tidak menghitung ulang seluruh catatan setiap kali dibuka.',
        alasan: 'Database dipakai bersama. Satu laporan yang berat membuat semua orang menunggu.',
        awal: { baris: 0, laporan: false, simpan: '' },
        aksi: [
          { jenis: 'laporan', oleh: 'Admin', tombol: 'Buka laporan' },
          { jenis: 'simpan', oleh: 'Ani', tombol: 'Simpan' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'laporan') {
            kondisi.laporan = true;
            kondisi.baris = aturanAktif ? 12 : BANYAK;
            kondisi.kabar = !aturanAktif
              ? 'Database membaca 100.000 baris untuk menjumlahkannya. Selama itu ia sibuk.'
              : pilihan === 'tiap-jam'
                ? 'Laporan membaca 12 angka bulanan yang dihitung satu jam lalu.'
                : 'Laporan membaca 12 angka bulanan. Angkanya ikut bertambah setiap ada isian baru.';
            return;
          }
          kondisi.simpan = kondisi.baris > 100 ? 'menunggu' : 'tersimpan';
          kondisi.kabar = kondisi.baris > 100 ? 'Isian Ani mengantre di belakang laporan.' : 'Isian Ani langsung disimpan.';
        },
        hasilWajib: function (kondisi) { return kondisi.laporan && kondisi.simpan === 'tersimpan'; },
        layar: function (kondisi, orang) {
          if (orang === 'Admin') {
            if (!kondisi.laporan) return { judul: 'Laporan tahun ini', gambar: '📊' };
            return { judul: 'Laporan tahun ini', gambar: '📊', batang: dibaca(kondisi.baris) };
          }
          return {
            judul: 'Isian baru', gambar: '📝',
            pesan: !kondisi.simpan ? undefined : kondisi.simpan === 'menunggu' ? bahaya('Belum tersimpan. Masih menunggu...') : sukses('Tersimpan.'),
          };
        },
        catatan: function (kondisi) {
          return [
            tabel('Kerja database', ['Baris dibaca', 'Baris terpakai'], kondisi.laporan ? [[terbaca(kondisi.baris), '12']] : []),
            tabel('Isian Ani', ['Keadaan'], kondisi.simpan ? [[kondisi.simpan === 'menunggu' ? awas('Mengantre') : 'Tersimpan']] : []),
          ];
        },
        masalah: { judul: 'Satu laporan, semua orang menunggu', isi: 'Ani tidak membuka laporan apa pun, tetapi ia yang merasakan lambatnya.' },
        pertanyaan: 'Seberapa baru angka di laporan harus tampil?',
        pilihan: [
          { id: 'tiap-jam', judul: 'Diperbarui setiap jam', akibat: 'Paling sederhana dan ringan. Kekurangannya, isian satu jam terakhir belum terhitung, jadi waktunya harus ditulis di laporan.', saran: true },
          { id: 'langsung', judul: 'Selalu yang terbaru', akibat: 'Angkanya langsung benar. Kekurangannya, setiap penyimpanan punya pekerjaan tambahan yang harus dites.' },
        ],
        beres: { judul: 'Laporan terbuka, Ani tetap jalan', isi: 'Angkanya sudah disiapkan, jadi laporan hanya membaca 12 baris.' },
        pahami: {
          perumpamaan: 'Kasir menutup buku setiap hari, jadi akhir tahun tidak perlu menghitung semua nota dari Januari.',
          istilah: [{ nama: 'ringkasan', arti: 'Hasil hitungan yang disimpan, supaya tidak dihitung ulang setiap kali dibuka.' }],
          dicatat: 'Catatan ringkasan per bulan, lengkap dengan kapan terakhir dihitung.',
          dicek: 'Buka laporan dengan 100.000 baris, dan simpan isian baru pada saat yang sama. Keduanya harus tetap cepat.',
        },
      },
    ],
  };

})();
