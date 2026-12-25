// Jalur "Cepat jadi" untuk "Servis Sejuk". Dibuat oleh siapkan.mjs dari play/aplikasi.json.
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

  // Tujuh pola masalah yang ada di hampir semua aplikasi. AI hanya menulis ceritanya di play/aplikasi.json,
  // sedangkan jalannya kejadian tetap di sini. Jadi setiap cerita pasti gagal tanpa aturan dan berhasil dengan aturan.
  var POLA = {
    // Dua orang mengambil satu hal.
    rebutan: function (x) {
      var pertama = x.orang[0];
      return {
        awal: { pemilik: [], layar: {} },
        aksi: x.orang.map(function (o) { return { jenis: 'ambil', oleh: o, tombol: x.tombol }; }),
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aturanAktif && kondisi.pemilik.length) {
            kondisi.layar[aksi.oleh] = 'terlambat';
            kondisi.kabar = 'Backend memeriksa lagi tepat saat menyimpan. Sudah ada pemiliknya, jadi yang kedua ditolak.';
            return;
          }
          kondisi.pemilik.push(aksi.oleh);
          kondisi.layar[aksi.oleh] = 'dapat';
          kondisi.kabar = kondisi.pemilik.length > 1 ? 'Layarnya masih menulis tersedia, jadi yang kedua ikut disimpan.' : 'Yang pertama disimpan. Layar orang kedua belum tahu.';
        },
        hasilWajib: function (kondisi) { return kondisi.pemilik.length === 1 && kondisi.pemilik[0] === pertama; },
        layar: function (kondisi, orang) {
          var hasil = kondisi.layar[orang];
          return {
            judul: 'Pilihan Anda', gambar: x.gambar || '📌', nama: x.hal, baris: hasil ? [] : [['Keadaan', 'Tersedia']],
            pesan: !hasil ? null : hasil === 'dapat' ? sukses('Berhasil. Ini milik Anda.') : info(x.ditolak || 'Baru saja diambil orang lain. Silakan pilih yang lain.'),
          };
        },
        catatan: function (kondisi) { return [tabel('Pemilik', ['Yang terbatas', 'Milik'], kondisi.pemilik.map(function (p, i) { return [x.hal, i ? awas(p) : p]; }))]; },
        pahami: {
          perumpamaan: 'Satu kunci ruangan di meja depan. Siapa yang mengambil lebih dulu, dia yang masuk.',
          istilah: [{ nama: 'race condition', arti: 'Dua permintaan datang hampir bersamaan, dan hasilnya tergantung siapa yang lebih cepat.' }],
          dicatat: 'Larangan dua pemilik dipasang di database, bukan hanya di layar.',
          dicek: 'Kirim sepuluh permintaan sekaligus. Yang berhasil harus tepat satu.',
        },
      };
    },
    // Satu hal dikerjakan dua kali.
    berulang: function (x) {
      return {
        awal: { tekan: 0, hasil: 0 },
        aksi: [{ jenis: 'tekan', oleh: x.orang[0], tombol: x.tombol }, { jenis: 'tekan', oleh: x.orang[0], tombol: x.tombol, petunjuk: 'Layarnya diam karena internet lambat.' }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          kondisi.tekan += 1;
          if (aturanAktif && kondisi.hasil) {
            kondisi.kabar = 'Permintaannya membawa kode yang sama dengan tadi. Backend menjawab "sudah", tanpa mengerjakannya lagi.';
            return;
          }
          kondisi.hasil += 1;
          kondisi.kabar = kondisi.hasil > 1 ? 'Backend mengira ini permintaan baru, lalu mengerjakannya lagi.' : 'Sudah dikerjakan, tetapi jawabannya belum sampai ke layar.';
        },
        hasilWajib: function (kondisi) { return kondisi.tekan === 2 && kondisi.hasil === 1; },
        layar: function (kondisi) {
          return {
            judul: x.hal, gambar: x.gambar || '👆', baris: [['Sudah ditekan', kondisi.tekan + ' kali']],
            pesan: !kondisi.tekan ? null : kondisi.tekan < 2 ? info('Sebentar...') : kondisi.hasil > 1 ? bahaya('Terjadi dua kali.') : sukses('Terjadi satu kali.'),
          };
        },
        catatan: function (kondisi) {
          var baris = [];
          for (var i = 0; i < kondisi.hasil; i++) baris.push([String(i + 1), i ? awas(x.hal) : x.hal]);
          return [tabel('Yang tercatat', ['Nomor', 'Isi'], baris)];
        },
        pahami: {
          perumpamaan: 'Menekan tombol lift dua kali tidak memanggil dua lift.',
          istilah: [{ nama: 'idempoten', arti: 'Dikerjakan sekali atau sepuluh kali, hasilnya sama.' }],
          dicatat: 'Setiap permintaan membawa kode dari layar, dan kode itu tidak boleh kembar di database.',
          dicek: 'Kirim permintaan yang sama dua kali bersamaan. Hasilnya harus tetap satu.',
        },
      };
    },
    // Jumlah yang diminta melewati batasnya.
    batas: function (x) {
      var satuan = x.satuan ? ' ' + x.satuan : '';
      return {
        awal: { terpakai: x.sudah, diminta: false, ditolak: false },
        aksi: [{ jenis: 'minta', oleh: x.orang[0], tombol: x.tombol }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          kondisi.diminta = true;
          if (aturanAktif && kondisi.terpakai + x.minta > x.batas) {
            kondisi.ditolak = true;
            kondisi.kabar = 'Backend menghitung lagi dari catatan, bukan dari layar. Permintaannya melewati batas, jadi ditolak.';
            return;
          }
          kondisi.terpakai += x.minta;
          kondisi.kabar = 'Permintaannya langsung disimpan. Tidak ada yang menghitung batasnya.';
        },
        hasilWajib: function (kondisi) { return kondisi.diminta && kondisi.terpakai <= x.batas; },
        layar: function (kondisi) {
          return {
            judul: x.hal, gambar: x.gambar || '📏', baris: [['Yang diminta', x.minta + satuan]],
            batang: [{ nama: 'Terpakai', isi: kondisi.terpakai, batas: x.batas, satuan: x.satuan }],
            pesan: !kondisi.diminta ? null : kondisi.ditolak ? info(x.ditolak || 'Melewati batas, jadi belum bisa disimpan.') : bahaya('Tersimpan, padahal melewati batas.'),
          };
        },
        catatan: function (kondisi) {
          return [tabel(x.hal, ['Batasnya', 'Terpakai'], [[x.batas + satuan, kondisi.terpakai > x.batas ? awas(kondisi.terpakai + satuan) : kondisi.terpakai + satuan]])];
        },
        pahami: {
          perumpamaan: 'Lift menolak berangkat kalau terlalu berat, walaupun semua orang sudah masuk.',
          istilah: [{ nama: 'validasi', arti: 'Backend memeriksa isi permintaan sebelum menyimpannya.' }],
          dicatat: 'Batasnya disimpan di satu tempat, dan jumlah yang terpakai dihitung dari catatan.',
          dicek: 'Coba tepat di batas, lalu satu di atasnya. Yang pertama diterima, yang kedua ditolak.',
        },
      };
    },
    // Langkah dikerjakan sebelum syaratnya selesai.
    urutan: function (x) {
      return {
        awal: { ditekan: false, selesai: false },
        aksi: [{ jenis: 'lanjut', oleh: x.orang[0], tombol: x.tombol }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          kondisi.ditekan = true;
          kondisi.selesai = !aturanAktif;
          kondisi.kabar = aturanAktif ? 'Backend melihat syaratnya belum selesai, jadi langkah ini ditolak.' : 'Langkahnya langsung dijalankan. Tidak ada yang memeriksa syaratnya.';
        },
        hasilWajib: function (kondisi) { return kondisi.ditekan && !kondisi.selesai; },
        layar: function (kondisi) {
          return {
            judul: x.hal, gambar: x.gambar || '🪜', baris: [[x.syarat, 'Belum']],
            pesan: !kondisi.ditekan ? null : kondisi.selesai ? bahaya('Sudah dijalankan, padahal syaratnya belum selesai.') : info(x.ditolak || 'Selesaikan syaratnya dulu.'),
          };
        },
        catatan: function (kondisi) { return [tabel('Langkah', ['Langkah', 'Status'], [[x.syarat, 'Belum'], [x.tombol, kondisi.selesai ? awas('Selesai') : 'Belum dijalankan']])]; },
        pahami: {
          perumpamaan: 'Pintu pesawat ditutup dulu, baru pesawatnya bergerak.',
          istilah: [{ nama: 'status', arti: 'Tanda sampai di mana sebuah pekerjaan. Setiap status hanya boleh pindah ke status tertentu.' }],
          dicatat: 'Status dan urutannya, lengkap dengan siapa yang boleh memindahkannya.',
          dicek: 'Lompati satu langkah lewat alamat backend, tanpa menekan tombol. Harus ditolak.',
        },
      };
    },
    // Isinya berubah dan tidak ada yang tahu sebabnya.
    'tanpa-jejak': function (x) {
      return {
        awal: { isi: x.dari, jejak: [], tahu: null },
        aksi: [{ jenis: 'ubah', oleh: x.orang[0], tombol: x.tombol }, { jenis: 'tanya', oleh: x.orang[1], tombol: 'Cari tahu kenapa berubah' }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'ubah') {
            kondisi.isi = x.menjadi;
            if (aturanAktif) kondisi.jejak.push([x.orang[0], x.dari, x.menjadi]);
            kondisi.kabar = aturanAktif ? 'Isinya berubah, dan satu baris riwayat ikut ditulis: siapa, kapan, dari berapa, dan alasannya.' : 'Isi yang lama ditimpa. Tidak ada yang mencatat perubahannya.';
            return;
          }
          kondisi.tahu = kondisi.jejak.length > 0;
          kondisi.kabar = kondisi.tahu ? 'Riwayatnya menunjukkan siapa yang mengubah dan alasannya.' : 'Yang tersisa hanya isi terakhir. Semua orang bisa saling menyalahkan.';
        },
        hasilWajib: function (kondisi) { return kondisi.isi === x.menjadi && kondisi.tahu === true; },
        layar: function (kondisi, orang) {
          return {
            judul: x.hal, gambar: x.gambar || '✏️', baris: [['Isi sekarang', kondisi.isi]],
            pesan: orang !== x.orang[1] || kondisi.tahu === null ? null : kondisi.tahu ? sukses('Ada riwayatnya, lengkap dengan alasan.') : bahaya('Tidak ada yang tahu siapa yang mengubahnya.'),
          };
        },
        catatan: function (kondisi) { return [tabel('Riwayat perubahan', ['Oleh', 'Dari', 'Menjadi'], kondisi.jejak)]; },
        pahami: {
          perumpamaan: 'Buku kas yang salah tidak dihapus. Barisnya dicoret, lalu ditulis baris baru di bawahnya.',
          istilah: [{ nama: 'audit log', arti: 'Riwayat perubahan yang hanya bisa ditambah, tidak bisa diubah.' }],
          dicatat: 'Siapa, kapan, isi lama, isi baru, dan alasannya, untuk setiap perubahan penting.',
          dicek: 'Ubah satu isi, lalu buka riwayatnya. Isi lama dan nama pengubahnya harus terlihat.',
        },
      };
    },
    // Yang tidak berhak bisa melihat.
    'salah-orang': function (x) {
      var pemilik = x.orang[0];
      var lain = x.orang[1];
      return {
        orang: [lain],
        awal: { dibuka: '', akses: [] },
        aksi: [{ jenis: 'buka', oleh: lain, tombol: x.tombol || 'Ganti nomor di alamat web' }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          kondisi.dibuka = aturanAktif ? 'ditolak' : 'terbuka';
          kondisi.akses.push([lain, x.hal, aturanAktif ? 'Ditolak, bukan miliknya' : awas('Boleh')]);
          kondisi.kabar = aturanAktif ? 'Backend mencocokkan pemiliknya di setiap permintaan. Yang bukan miliknya dijawab "tidak ditemukan".' : 'Backend hanya mencari nomornya. Ia tidak bertanya siapa yang meminta.';
        },
        hasilWajib: function (kondisi) { return kondisi.dibuka === 'ditolak'; },
        layar: function (kondisi) {
          if (kondisi.dibuka === 'terbuka') return { judul: x.hal, gambar: '👀', baris: [['Milik', pemilik], [x.rahasia, 'Terlihat']], pesan: bahaya('Ini bukan milik Anda, tetapi terbuka.') };
          return { judul: kondisi.dibuka ? 'Tidak ditemukan' : 'Halaman Anda', gambar: kondisi.dibuka ? '🔒' : '🙂', pesan: kondisi.dibuka ? info('Alamat ini tidak bisa Anda buka.') : null };
        },
        catatan: function (kondisi) { return [tabel('Permintaan yang masuk', ['Dari', 'Yang diminta', 'Jawaban backend'], kondisi.akses)]; },
        pahami: {
          perumpamaan: 'Resepsionis hotel meminta nama tamu, tidak langsung memberi kunci untuk nomor kamar yang disebut.',
          istilah: [{ nama: 'hak akses', arti: 'Daftar siapa boleh melihat dan mengubah apa. Yang tidak tertulis berarti tidak boleh.' }],
          dicatat: 'Setiap catatan pribadi punya pemilik, dan setiap pencarian menyebut pemilik itu.',
          dicek: 'Masuk sebagai orang lain, lalu buka alamatnya langsung. Jawabannya harus "tidak ditemukan".',
        },
      };
    },
    // Berhenti bekerja tanpa kabar.
    'gagal-diam': function (x) {
      return {
        awal: { jalan: false, terkirim: false, coba: 0, tahu: false },
        aksi: [{ jenis: 'jalan', oleh: 'Aplikasi', tombol: x.tombol }, { jenis: 'periksa', oleh: x.orang[0], tombol: 'Buka daftar pekerjaan' }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'jalan') {
            kondisi.jalan = true;
            kondisi.coba = aturanAktif ? 3 : 1;
            kondisi.terkirim = Boolean(aturanAktif);
            kondisi.kabar = aturanAktif ? 'Dua kali gagal, lalu berhasil di percobaan ketiga. Semuanya tercatat.' : 'Layanan di luar sedang mati. Pekerjaannya gagal, lalu dilupakan.';
            return;
          }
          kondisi.tahu = Boolean(aturanAktif);
          kondisi.kabar = aturanAktif ? 'Daftarnya menunjukkan mana yang selesai, menunggu, dan gagal.' : 'Tidak ada tanda apa pun. Masalahnya baru ketahuan kalau ada yang mengeluh.';
        },
        hasilWajib: function (kondisi) { return kondisi.terkirim && kondisi.tahu; },
        layar: function (kondisi, orang) {
          if (orang === 'Aplikasi') return { judul: x.hal, gambar: x.gambar || '📨', baris: [['Percobaan', kondisi.coba + ' kali']], pesan: !kondisi.jalan ? null : kondisi.terkirim ? sukses('Akhirnya berhasil.') : info('Layanan di luar tidak menjawab.') };
          return { judul: 'Daftar pekerjaan', gambar: '🗒️', pesan: kondisi.kabar && kondisi.jalan && (kondisi.tahu ? sukses('Semua pekerjaan terlihat keadaannya.') : info('Belum ada kabar masalah.')) };
        },
        catatan: function (kondisi) { return [tabel('Pekerjaan', ['Pekerjaan', 'Keadaan'], kondisi.jalan ? [[x.hal, kondisi.terkirim ? 'Selesai di percobaan ketiga' : awas('Hilang tanpa catatan')]] : [])]; },
        pahami: {
          perumpamaan: 'Kurir yang tidak menemukan alamat kembali lagi besok, lalu menelepon Anda. Ia tidak membuang paketnya.',
          istilah: [{ nama: 'antrean', arti: 'Daftar pekerjaan yang dicoba lagi sampai selesai, atau sampai ada orang yang diberi tahu.' }],
          dicatat: 'Setiap pekerjaan keluar punya keadaan, jumlah percobaan, dan kapan dicoba lagi.',
          dicek: 'Matikan layanan luarnya, jalankan pekerjaannya, lalu nyalakan lagi. Pekerjaannya harus selesai sendiri.',
        },
      };
    },
  };
  // Cerita dari aplikasi.json digabung dengan jalannya kejadian.
  function dariPola(x) {
    var bawaan = { 'tanpa-jejak': ['Admin', 'Ani'], 'gagal-diam': ['Admin'] }[x.pola] || ['Ani', 'Budi'];
    var k = POLA[x.pola](Object.assign({ orang: bawaan }, x));
    k.id = x.id;
    k.judul = x.judul;
    k.cerita = x.cerita;
    k.aturan = x.aturan;
    k.alasan = x.akibat;
    k.wajib = x.wajib || x.pola === 'salah-orang' || Boolean(x.pilihan);
    k.masalah = { judul: 'Ini yang terjadi tanpa aturan', isi: x.akibat };
    k.beres = { judul: 'Masalahnya tidak terjadi lagi', isi: x.aturan };
    if (x.pilihan) {
      k.pertanyaan = x.pertanyaan;
      k.pilihan = x.pilihan;
    }
    return k;
  }

  var DATA = (function () {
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

  return globalThis.PlayModel;
  })();
  var AMAN = (function () {
  // Backend dan keamanan untuk aplikasi apa saja. Yang tidak berlaku untuk aplikasinya dilewati menurut "ciri".
  function permintaan(baris) { return tabel('Permintaan yang masuk', ['Dari', 'Isinya', 'Jawaban backend'], baris); }

  globalThis.PlayModel = {
    toko: { nama: APLIKASI.nama, warna: APLIKASI.warna },
    tahap: 'Backend',
    penutup: 'Ini keputusan untuk aplikasi Anda',
    papan: { kiri: 'Layar aplikasi', kanan: 'Catatan backend' },
    pemanasan: { jejak: 'Hari biasa', lanjut: 'Kalau semua orang jujur, semuanya aman. Sekarang Anda menjadi orang iseng.' },
    label: { dicatat: 'Yang disiapkan di backend', dicek: 'Cara mengujinya' },
    ceritakan: 'Data apa di aplikasi Anda yang paling tidak boleh dilihat orang lain, dan siapa yang boleh?',

    belanjaNormal: {
      judul: 'Setiap tombol mengirim permintaan',
      cerita: 'Layar hanya meminta. Backend yang memutuskan boleh atau tidak.',
      awal: { masuk: [] },
      aksi: [{ jenis: 'buka', oleh: 'Ani', tombol: 'Buka milik saya' }],
      jalankan: function (kondisi) {
        kondisi.masuk.push(['Ani', W.isian, 'Boleh']);
        kondisi.kabar = 'Backend memeriksa permintaannya, lalu mengirim isinya ke layar.';
      },
      hasilWajib: function (kondisi) { return kondisi.masuk.length === 1; },
      layar: function (kondisi) { return { judul: 'Milik saya', gambar: '📄', nama: kondisi.masuk.length ? W.isian : '', pesan: kondisi.masuk.length ? sukses('Terbuka.') : null }; },
      catatan: function (kondisi) { return [permintaan(kondisi.masuk)]; },
      beres: { judul: 'Satu permintaan, satu pengecekan', isi: 'Layar bertanya dan backend menjawab. Itu saja cara kerjanya.' },
    },

    kejadian: [
      CIRI.akun && dariPola({
        id: 'aman-milik-orang', pola: 'salah-orang', orang: ['Ani', 'Budi'], hal: W.isian, rahasia: W.rahasia,
        judul: 'Budi membuka milik Ani',
        cerita: 'Alamat halaman Budi berakhir dengan angka 102. Ia penasaran dan menggantinya menjadi 101.',
        aturan: 'Setiap orang hanya bisa membuka miliknya, dan backend memeriksanya setiap kali.',
        akibat: 'Data pribadi Ani terbaca orang lain, dan tidak ada yang sadar.',
      }),
      CIRI.akun && CIRI.pengelola && {
        id: 'aman-peran',
        judul: 'Orang biasa memakai tombol pengelola',
        cerita: 'Tombol "' + W.aksiPengelola + '" tidak terlihat oleh Budi. Ia mengirim perintahnya langsung ke backend.',
        wajib: true,
        aturan: 'Peran dicek backend di setiap permintaan, bukan hanya dengan menyembunyikan tombol.',
        alasan: 'Tombol yang tersembunyi tetap punya alamat yang bisa ditebak.',
        awal: { masuk: [], berhasil: null },
        aksi: [{ jenis: 'kirim', oleh: 'Budi', tombol: 'Kirim perintah pengelola' }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          kondisi.berhasil = !aturanAktif;
          kondisi.masuk.push(['Budi', W.aksiPengelola, aturanAktif ? 'Ditolak, bukan pengelola' : awas('Boleh')]);
          kondisi.kabar = aturanAktif ? 'Backend melihat peran Budi: orang biasa. Permintaannya ditolak.' : 'Backend tidak bertanya siapa yang meminta.';
        },
        hasilWajib: function (kondisi) { return kondisi.berhasil === false; },
        layar: function (kondisi) {
          return {
            judul: 'Akun Budi', gambar: kondisi.berhasil ? '🔓' : '🙂', baris: [['Peran', 'Orang biasa']],
            pesan: kondisi.berhasil === null ? null : kondisi.berhasil ? bahaya('Perintahnya dijalankan.') : info('Anda tidak boleh melakukan ini.'),
          };
        },
        catatan: function (kondisi) { return [permintaan(kondisi.masuk)]; },
        masalah: { judul: 'Siapa pun bisa menjadi pengelola', isi: 'Tombolnya memang disembunyikan, tetapi pintunya tidak dikunci.' },
        beres: { judul: 'Pintunya terkunci', isi: 'Alamatnya boleh ditebak, tetapi backend tetap menanyakan perannya.' },
        pahami: {
          perumpamaan: 'Pintu gudang tanpa papan nama tetap harus dikunci.',
          istilah: [{ nama: 'hak akses (role)', arti: 'Daftar siapa boleh melakukan apa. Yang tidak tertulis berarti tidak boleh.' }],
          dicatat: 'Setiap alamat backend punya keterangan siapa yang boleh memakainya.',
          dicek: 'Masuk sebagai orang biasa, lalu kirim perintah pengelola langsung ke backend. Harus ditolak.',
        },
      },
      (CIRI.akun || CIRI.uang) && {
        id: 'aman-angka-layar',
        judul: 'Angka di layar diubah sebelum dikirim',
        cerita: 'Isi halaman bisa diubah siapa saja lewat browser. Orang iseng mengganti satu angka, lalu mengirimnya.',
        wajib: true,
        aturan: 'Angka penting dihitung backend dari catatannya sendiri, bukan diambil dari layar.',
        alasan: 'Layar ada di tangan pengguna, jadi isinya tidak bisa dipercaya begitu saja.',
        awal: { layar: W.angkaAsli, simpan: '', masuk: [] },
        aksi: [
          { jenis: 'ubah', oleh: 'Orang iseng', tombol: 'Ganti angkanya di browser' },
          { jenis: 'kirim', oleh: 'Orang iseng', tombol: 'Kirim' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'ubah') {
            kondisi.layar = W.angkaPalsu;
            kondisi.kabar = 'Yang berubah baru layarnya sendiri. Backend belum menerima apa-apa.';
            return;
          }
          kondisi.simpan = aturanAktif ? W.angkaAsli : W.angkaPalsu;
          kondisi.masuk.push(['Orang iseng', W.angkaPalsu, aturanAktif ? 'Angkanya diabaikan' : awas('Dipercaya')]);
          kondisi.kabar = aturanAktif ? 'Backend mengabaikan angka dari layar dan memakai catatannya sendiri.' : 'Backend menyimpan angka yang dikirim layar.';
        },
        hasilWajib: function (kondisi) { return kondisi.simpan === W.angkaAsli; },
        layar: function (kondisi) {
          return {
            judul: 'Layar orang iseng', gambar: '🖥️', baris: [[W.angka, kondisi.layar]],
            pesan: !kondisi.simpan ? null : kondisi.simpan === W.angkaPalsu ? bahaya('Angka palsunya diterima.') : info('Angka palsunya tidak berpengaruh.'),
          };
        },
        catatan: function (kondisi) { return [permintaan(kondisi.masuk), tabel('Yang disimpan', [W.angka], kondisi.simpan ? [[kondisi.simpan === W.angkaPalsu ? awas(kondisi.simpan) : kondisi.simpan]] : [])]; },
        masalah: { judul: 'Angka palsu masuk ke catatan', isi: 'Di layar pengelola semuanya terlihat wajar, karena angkanya memang tersimpan begitu.' },
        beres: { judul: 'Catatannya tetap benar', isi: 'Layar boleh diubah sesukanya. Yang dipakai tetap angka dari backend.' },
        pahami: {
          perumpamaan: 'Juri menghitung sendiri nilainya, bukan percaya pada angka yang ditulis peserta.',
          istilah: [{ nama: 'validasi di server', arti: 'Isi permintaan diperiksa dan dihitung ulang di backend, walaupun layar sudah memeriksanya.' }],
          dicatat: 'Daftar angka yang hanya boleh dihitung backend.',
          dicek: 'Kirim angka palsu langsung ke backend. Yang tersimpan harus tetap angka yang benar.',
        },
      },
      CIRI.akun && {
        id: 'aman-tebak-password',
        judul: 'Orang iseng menebak password Ani',
        cerita: 'Ia tahu email Ani dan punya daftar password yang sering dipakai orang. Komputernya bisa mencoba ribuan kali.',
        wajib: true,
        aturan: 'Percobaan masuk dibatasi, dihitung per akun dan per jaringan.',
        alasan: 'Tanpa batas, menebak password hanya soal waktu.',
        awal: { percobaan: 0, ditahan: false, masuk: false, daftar: [] },
        aksi: [
          { jenis: 'coba', jumlah: 5, oleh: 'Orang iseng', tombol: 'Coba 5 password' },
          { jenis: 'coba', jumlah: 2000, oleh: 'Orang iseng', tombol: 'Coba 2.000 password lagi' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (kondisi.ditahan) {
            kondisi.daftar.push(['Orang iseng', '2.000 percobaan', 'Ditolak semua']);
            kondisi.kabar = pilihan === 'jeda-makin-lama'
              ? 'Jedanya makin lama setiap kali salah, jadi 2.000 percobaan butuh waktu berbulan-bulan.'
              : 'Percobaan masuk ditahan 15 menit. Password yang benar pun belum diterima selama itu.';
            return;
          }
          kondisi.percobaan += aksi.jumlah;
          if (aksi.jumlah < 100) {
            kondisi.ditahan = Boolean(aturanAktif);
            kondisi.daftar.push(['Orang iseng', '5 percobaan', aturanAktif ? 'Salah. Percobaan berikutnya ditahan' : 'Salah, silakan coba lagi']);
            kondisi.kabar = aturanAktif ? 'Lima kali salah. Percobaan berikutnya ditahan dan Ani dikabari.' : 'Lima kali salah dan ia masih boleh mencoba.';
            return;
          }
          kondisi.masuk = true;
          kondisi.daftar.push(['Orang iseng', '2.000 percobaan', awas('Percobaan ke-1.377 berhasil masuk')]);
          kondisi.kabar = 'Salah satu tebakannya benar. Akun Ani terbuka.';
        },
        hasilWajib: function (kondisi) { return !kondisi.masuk && kondisi.daftar.length === 2; },
        layar: function (kondisi) {
          return {
            judul: 'Masuk ke akun', gambar: kondisi.masuk ? '🔓' : '🔒',
            baris: [['Email', 'ani@contoh.id'], ['Sudah mencoba', kondisi.percobaan + ' kali']],
            pesan: kondisi.masuk ? bahaya('Selamat datang, Ani.') : kondisi.ditahan ? info('Terlalu banyak percobaan. Coba lagi nanti.') : kondisi.percobaan ? info('Email atau password salah.') : null,
          };
        },
        catatan: function (kondisi) { return [permintaan(kondisi.daftar)]; },
        masalah: { judul: 'Akun Ani dibobol', isi: 'Semua yang bisa dibuka Ani sekarang bisa dibuka orang itu juga.' },
        pertanyaan: 'Apa yang terjadi setelah lima kali salah?',
        pilihan: [
          { id: 'tahan-15-menit', judul: 'Ditahan 15 menit', akibat: 'Mudah dipahami dan mudah dibuat. Kekurangannya, orang iseng bisa membuat pemilik asli ikut menunggu, jadi sediakan juga lupa password.', saran: true },
          { id: 'jeda-makin-lama', judul: 'Jedanya makin lama setiap kali salah', akibat: 'Pemilik yang salah ketik sekali dua kali hampir tidak terganggu. Kekurangannya, sedikit lebih rumit dibuat dan diuji.' },
        ],
        beres: { judul: 'Menebak jadi percuma', isi: 'Hanya lima tebakan yang sempat diperiksa, bukan ribuan.' },
        pahami: {
          perumpamaan: 'Kartu ATM tertelan setelah beberapa kali PIN salah.',
          istilah: [{ nama: 'rate limit', arti: 'Batas berapa kali seseorang boleh meminta sesuatu dalam waktu tertentu.' }],
          dicatat: 'Jumlah percobaan gagal per akun dan per jaringan, disimpan di tempat yang dipakai bersama semua server.',
          dicek: 'Salahkan password enam kali. Percobaan keenam harus ditolak, dan pesannya tidak boleh membocorkan apakah emailnya terdaftar.',
        },
      },
      CIRI.akun && {
        id: 'aman-password-bocor',
        judul: 'Catatan pengguna dicuri orang',
        cerita: 'Misalkan yang terburuk: seseorang berhasil menyalin catatan pengguna aplikasi Anda.',
        wajib: true,
        aturan: 'Password disimpan dalam bentuk hash, tidak pernah dalam tulisan aslinya.',
        alasan: 'Banyak orang memakai password yang sama di email dan bank.',
        awal: { bentuk: '', dicuri: false, masuk: false, dicoba: false },
        aksi: [
          { jenis: 'daftar', oleh: 'Ani', tombol: 'Buat akun' },
          { jenis: 'salin', oleh: 'Pencuri', tombol: 'Salin catatan pengguna' },
          { jenis: 'pakai', oleh: 'Pencuri', tombol: 'Coba masuk sebagai Ani' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'daftar') {
            kondisi.bentuk = aturanAktif ? '$argon2id$v=19$…k3Vq9' : 'kucing-oren-7';
            kondisi.kabar = aturanAktif ? 'Password Ani diacak satu arah dulu, baru disimpan.' : 'Password Ani disimpan apa adanya.';
          } else if (aksi.jenis === 'salin') {
            kondisi.dicuri = true;
            kondisi.kabar = 'Pencuri sekarang punya salinan catatannya.';
          } else {
            kondisi.dicoba = true;
            kondisi.masuk = !aturanAktif;
            kondisi.kabar = aturanAktif ? 'Tulisan acak itu diketik di halaman masuk dan ditolak, karena itu bukan passwordnya.' : 'Pencuri tinggal mengetik password yang ia baca.';
          }
        },
        hasilWajib: function (kondisi) { return kondisi.dicuri && kondisi.dicoba && !kondisi.masuk; },
        layar: function (kondisi, orang) {
          if (orang === 'Ani') return { judul: 'Akun Ani', gambar: '🙂', baris: [['Password', kondisi.bentuk ? '••••••••' : 'Belum dibuat']], pesan: kondisi.masuk ? bahaya('Ada yang masuk dari tempat lain.') : null };
          return {
            judul: 'Layar pencuri', gambar: kondisi.masuk ? '🔓' : '🕵️',
            baris: kondisi.dicuri ? [['Yang terbaca', kondisi.bentuk]] : [],
            pesan: kondisi.masuk ? bahaya('Berhasil masuk sebagai Ani.') : kondisi.dicoba ? info('Email atau password salah.') : null,
          };
        },
        catatan: function (kondisi) {
          return [tabel('Pengguna', ['Email', 'Isi catatan password'], kondisi.bentuk ? [['ani@contoh.id', kondisi.bentuk === 'kucing-oren-7' ? awas(kondisi.bentuk) : kondisi.bentuk]] : [])];
        },
        masalah: { judul: 'Password Ani langsung terbaca', isi: 'Pencuri bisa mencobanya juga di email dan akun Ani yang lain.' },
        beres: { judul: 'Yang dicuri hanya tulisan acak', isi: 'Pencuri tidak bisa langsung masuk. Pengguna tetap harus dikabari untuk mengganti password.' },
        pahami: {
          perumpamaan: 'Daging yang sudah digiling tidak bisa dikembalikan menjadi potongan semula. Aplikasi hanya membandingkan hasil gilingannya.',
          istilah: [
            { nama: 'hash', arti: 'Pengacakan satu arah. Cocok untuk password, karena aplikasi tidak perlu tahu aslinya.' },
            { nama: 'enkripsi', arti: 'Pengacakan yang bisa dibuka lagi dengan kunci. Jangan dipakai untuk password, karena siapa pun yang punya kuncinya bisa membaca semuanya.' },
          ],
          dicatat: 'Hash password dari pustaka khusus password, misalnya Argon2id. Bukan buatan sendiri dan bukan hash cepat biasa.',
          dicek: 'Buat akun percobaan, lalu lihat catatannya. Password aslinya tidak boleh terlihat di database maupun di catatan error.',
        },
      },
      {
        id: 'aman-isian-kode',
        judul: 'Kolom tulisan diisi kode',
        cerita: 'Aplikasi Anda punya kolom bebas. Orang iseng tidak menulis kalimat, tetapi potongan kode.',
        wajib: true,
        aturan: 'Tulisan dari pengguna selalu diperlakukan sebagai teks, tidak pernah dijalankan.',
        alasan: 'Kode titipan bisa berjalan di browser orang lain yang membuka halamannya.',
        awal: { isi: '', dibuka: false, jalan: false },
        aksi: [
          { jenis: 'tulis', oleh: 'Orang iseng', tombol: 'Kirim tulisan berisi kode' },
          { jenis: 'buka', oleh: 'Ani', tombol: 'Baca tulisan itu' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'tulis') {
            kondisi.isi = '<kode>kirim akun pembaca ke saya</kode>';
            kondisi.kabar = 'Tulisannya tersimpan. Belum terjadi apa-apa sampai ada yang membukanya.';
            return;
          }
          kondisi.dibuka = true;
          kondisi.jalan = !aturanAktif;
          kondisi.kabar = aturanAktif ? 'Kodenya tampil sebagai tulisan biasa. Aneh dibaca, tetapi tidak berbahaya.' : 'Browser Ani mengira tulisan itu bagian dari aplikasi, lalu menjalankannya.';
        },
        hasilWajib: function (kondisi) { return kondisi.dibuka && !kondisi.jalan; },
        layar: function (kondisi, orang) {
          if (orang === 'Orang iseng') return { judul: 'Tulis sesuatu', gambar: '⌨️', pesan: kondisi.jalan ? bahaya('Akun Ani sudah saya pegang.') : kondisi.isi ? info('Tulisan terkirim.') : null };
          return { judul: 'Halaman Ani', gambar: '📄', pesan: !kondisi.dibuka ? null : kondisi.jalan ? bahaya('Anda keluar dari akun tanpa menekan apa pun.') : info(kondisi.isi) };
        },
        catatan: function (kondisi) { return [tabel('Yang terjadi di browser pembaca', ['Pembaca', 'Hasil'], kondisi.dibuka ? [['Ani', kondisi.jalan ? awas('Kodenya dijalankan') : 'Hanya ditampilkan']] : [])]; },
        masalah: { judul: 'Membaca saja sudah berbahaya', isi: 'Setiap orang yang membuka halaman ini bisa kehilangan akunnya.' },
        beres: { judul: 'Kodenya hanya jadi tulisan', isi: 'Tidak ada yang berjalan di browser pembaca.' },
        pahami: {
          perumpamaan: 'Surat pembaca dimuat di koran. Isinya dicetak, bukan dituruti.',
          istilah: [
            { nama: 'XSS', arti: 'Kode titipan yang berjalan di browser orang lain.' },
            { nama: 'injeksi', arti: 'Isian yang diam-diam berubah menjadi perintah, misalnya ke database.' },
          ],
          dicatat: 'Semua isian diperiksa panjang dan bentuknya, ditampilkan sebagai teks, dan tidak pernah disambung langsung ke perintah database.',
          dicek: 'Kirim tulisan berisi kode, lalu buka halamannya. Kodenya harus terlihat sebagai tulisan.',
        },
      },
      CIRI.uang && {
        id: 'aman-kabar-bayar-palsu',
        judul: 'Ada kabar "sudah dibayar" yang palsu',
        cerita: 'Layanan pembayaran mengabari backend kalau uang masuk. Orang iseng meniru kabar itu.',
        wajib: true,
        aturan: 'Kabar pembayaran hanya dipercaya kalau tanda tangan dan jumlahnya cocok.',
        alasan: 'Alamat penerima kabar bisa ditemukan siapa saja di internet.',
        awal: { status: 'Belum dibayar', masuk: [] },
        aksi: [{ jenis: 'kabar', oleh: 'Orang iseng', tombol: 'Kirim kabar "sudah dibayar"' }],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          kondisi.status = aturanAktif ? 'Belum dibayar' : 'Lunas';
          kondisi.masuk.push(['Orang iseng', 'Sudah dibayar', aturanAktif ? 'Ditolak, tanda tangannya salah' : awas('Dipercaya')]);
          kondisi.kabar = !aturanAktif ? 'Backend langsung percaya dan menandainya lunas.'
            : pilihan === 'tolak-dan-catat' ? 'Tanda tangannya tidak cocok. Kabarnya ditolak dan dicatat.' : 'Tanda tangannya tidak cocok. Backend bertanya langsung ke layanan pembayaran, dan jawabannya: belum ada uang.';
        },
        hasilWajib: function (kondisi) { return kondisi.masuk.length === 1 && kondisi.status === 'Belum dibayar'; },
        layar: function (kondisi) {
          return { judul: 'Tagihan', gambar: '💳', baris: [['Keadaan', kondisi.status]], pesan: !kondisi.masuk.length ? null : kondisi.status === 'Lunas' ? bahaya('Lunas tanpa membayar.') : info('Masih menunggu pembayaran.') };
        },
        catatan: function (kondisi) { return [permintaan(kondisi.masuk), tabel('Pembayaran', ['Uang yang masuk', 'Keadaan'], [['Rp0', kondisi.status === 'Lunas' ? awas('Lunas') : kondisi.status]])]; },
        masalah: { judul: 'Lunas, padahal uangnya nol', isi: 'Anda bisa memberi layanan atau barang tanpa pernah menerima uangnya.' },
        pertanyaan: 'Apa yang dilakukan saat kabarnya mencurigakan?',
        pilihan: [
          { id: 'tolak-dan-tanya', judul: 'Tolak, lalu tanya langsung ke layanan pembayaran', akibat: 'Paling pasti, karena jawabannya dari sumbernya. Kekurangannya, ada satu permintaan tambahan ke layanan itu.', saran: true },
          { id: 'tolak-dan-catat', judul: 'Tolak dan catat saja', akibat: 'Lebih sederhana. Kekurangannya, kalau pengaturan kuncinya salah, kabar asli pun ikut tertolak sampai ada yang memeriksa.' },
        ],
        beres: { judul: 'Yang palsu tidak berpengaruh', isi: 'Hanya uang yang benar-benar masuk yang mengubah keadaan.' },
        pahami: {
          perumpamaan: 'Bukti transfer berupa foto bisa diedit. Yang dipercaya adalah saldo di rekening.',
          istilah: [{ nama: 'webhook', arti: 'Kabar otomatis dari satu layanan ke layanan lain.' }, { nama: 'tanda tangan', arti: 'Kode yang hanya bisa dibuat oleh pemilik kunci rahasia.' }],
          dicatat: 'Kunci rahasia dari layanan pembayaran, dan nomor kabar yang sudah diproses.',
          dicek: 'Kirim kabar tanpa tanda tangan, dengan jumlah berbeda, dan yang sama dua kali. Tidak ada yang mengubah keadaan.',
        },
      },
      CIRI.pengelola && dariPola({
        id: 'aman-tanpa-jejak', pola: 'tanpa-jejak', orang: ['Admin', 'Ani'], hal: W.angka, dari: W.angkaAsli, menjadi: W.angkaPalsu, tombol: 'Ubah angkanya', wajib: true,
        judul: 'Angkanya berubah, dan tidak ada yang mengaku',
        cerita: 'Admin mengubah satu angka penting. Ani baru melihatnya seminggu kemudian.',
        aturan: 'Setiap perubahan penting dicatat: siapa, kapan, dari apa, dan alasannya.',
        akibat: 'Tidak ada bukti, jadi kesalahan dan kecurangan terlihat sama.',
      }),
      dariPola({
        id: 'aman-gagal-diam', pola: 'gagal-diam', orang: ['Admin'], hal: 'Kabar untuk Ani', tombol: 'Kirim kabar', wajib: true,
        judul: 'Kabarnya tidak pernah sampai',
        cerita: 'Aplikasi mengirim kabar ke Ani tepat saat layanan emailnya mati.',
        aturan: 'Pekerjaan yang gagal dicoba lagi, dan orang diberi tahu kalau tetap gagal.',
        akibat: 'Ani menunggu kabar yang tidak pernah datang, dan Anda mengira semuanya lancar.',
      }),
    ].filter(Boolean),
  };

  return globalThis.PlayModel;
  })();

  // Jalur "Cepat jadi" untuk aplikasi apa saja: lima kejadian. Yang khas dari cerita pengguna didahulukan,
  // lalu yang paling berisiko dari AMAN dan DATA. Yang polanya sudah ada di cerita pengguna tidak diulang.
  var KHAS = (APLIKASI.khas || []).map(dariPola);
  var SAMA = { rebutan: 'data-rebutan', berulang: 'data-dobel', 'tanpa-jejak': 'aman-tanpa-jejak', 'salah-orang': 'aman-milik-orang', 'gagal-diam': 'aman-gagal-diam' };
  var sudah = (APLIKASI.khas || []).map(function (x) { return SAMA[x.pola]; }).concat(CIRI.rebutan ? [] : 'data-rebutan');
  // asal: halaman tempat kejadian itu bisa dimainkan lebih dalam. Keputusan di sini ikut tercatat di sana.
  function umum(sumber, asal) {
    return sumber.kejadian.filter(function (k) { return sudah.indexOf(k.id) < 0; }).map(function (k) {
      return Object.assign({}, k, { asal: asal, papan: sumber.papan, label: sumber.label });
    });
  }
  var UMUM = umum(AMAN, 'aman/index.html').concat(umum(DATA, 'data/index.html'));
  var URUTAN = (APLIKASI.utama || []).concat(['aman-milik-orang', 'aman-kabar-bayar-palsu', 'data-rebutan', 'aman-peran', 'data-dobel', 'data-induk-dihapus', 'aman-isian-kode', 'aman-gagal-diam', 'cepat-cari']);
  var dipilih = URUTAN.filter(function (id, i) { return URUTAN.indexOf(id) === i; })
    .map(function (id) { return UMUM.find(function (k) { return k.id === id; }); }).filter(Boolean).slice(0, 5 - KHAS.length);

  globalThis.PlayModel = {
    toko: { nama: APLIKASI.nama, warna: APLIKASI.warna },
    cepat: true,
    penutup: 'Ini keputusan untuk aplikasi Anda',
    papan: { kiri: 'Layar aplikasi', kanan: 'Catatan aplikasi' },
    label: { dicatat: 'Yang disiapkan', dicek: 'Cara mengujinya' },
    pemanasan: DATA.pemanasan,
    setelahnya: 'Setelah ditempel, Claude mengisi keputusan lain dengan saran dan menandainya "ikut saran". Semuanya masih bisa Anda ganti.',
    belanjaNormal: DATA.belanjaNormal,
    kejadian: KHAS.concat(dipilih),

    // Yang tidak dimainkan di sini diisi dengan saran oleh siapkan.mjs saran.
    lainnya: UMUM.filter(function (k) { return dipilih.indexOf(k) < 0; }),
    mutu: [
      { id: 'nfr-cepat', kalimat: 'Halaman utama tampil dalam 3 detik di HP dengan internet 4G' },
      CIRI.akun && { id: 'nfr-aman', wajib: true, kalimat: 'Data pribadi hanya bisa dibuka oleh yang berhak, dan akun lain selalu ditolak' },
      CIRI.akun && { id: 'nfr-ramai', kalimat: 'Aplikasi tetap lancar dan datanya tetap benar saat 100 orang membukanya bersamaan' },
      { id: 'nfr-pulih', kalimat: 'Kalau aplikasi mati, aplikasi hidup lagi dalam 4 jam' },
      { id: 'nfr-mudah', kalimat: 'Minimal 4 dari 5 orang baru berhasil menyelesaikan pekerjaan utamanya di HP tanpa bertanya' },
    ].filter(Boolean),
  };

})();
