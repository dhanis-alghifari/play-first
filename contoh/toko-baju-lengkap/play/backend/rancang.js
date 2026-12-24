// Tahap Backend dan keamanan untuk "Toko Benang". Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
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

  // Tahap 5 bagian 2: merancang backend. Pengguna menentukan siapa boleh apa, lalu mencoba melanggarnya.
  // Langkah yang punya id adalah keputusan. Jangan mengganti ID yang sudah diputuskan.
  globalThis.PlayRancang = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    papan: 'backend',
    tahap: 'Backend',
    kelompok: ['Izin', 'Status', 'Gangguan', 'Pintu', 'Selesai'],
    orang: [
      { id: 'tamu', nama: 'Tamu', siapa: 'Belum masuk akun' },
      { id: 'pemilik', nama: 'Ani', siapa: 'Pembeli, pemilik pesanan 101' },
      { id: 'lain', nama: 'Budi', siapa: 'Pembeli lain' },
      { id: 'penjual', nama: 'Anda', siapa: 'Penjual' },
    ],
    langkah: [
      {
        id: 'izin-lihat-barang', jenis: 'izin', kelompok: 0, pintu: 'Melihat daftar barang', cerita: 'Pintu adalah permintaan yang bisa dikirim layar ke backend. Setiap pintu harus tahu siapa yang boleh lewat. Kita mulai dari yang paling mudah.',
        pilihan: [
          { id: 'semua', judul: 'Semua orang', boleh: ['tamu', 'pemilik', 'lain', 'penjual'], akibat: 'Orang bisa melihat-lihat dulu sebelum mendaftar.', saran: true },
          { id: 'harus-masuk', judul: 'Hanya yang sudah masuk akun', boleh: ['pemilik', 'lain', 'penjual'], akibat: 'Cocok untuk toko khusus anggota. Kekurangannya, banyak orang pergi kalau harus mendaftar dulu.' },
        ],
        kurang: { pemilik: 'Pembeli tidak bisa melihat apa yang dijual.', lain: 'Budi juga pembeli, dan raknya kosong untuknya.', penjual: 'Anda tidak bisa memeriksa rak Anda sendiri.' },
      },
      {
        id: 'izin-lihat-pesanan', jenis: 'izin', kelompok: 0, pintu: 'Membuka pesanan 101', cerita: 'Pesanan ini milik Ani. Di dalamnya ada alamat rumah dan nomor teleponnya.', wajib: true,
        aturan: 'Pesanan hanya bisa dibuka pemiliknya dan penjual, dan dicek setiap kali dibuka.',
        boleh: ['pemilik', 'penjual'],
        lebih: { tamu: 'Siapa pun yang menebak nomornya bisa membaca alamat Ani, bahkan tanpa akun.', lain: 'Budi memang pembeli, tetapi ini bukan pesanannya. Punya akun saja tidak cukup.' },
        kurang: { pemilik: 'Ani tidak bisa melihat pesanannya sendiri.', penjual: 'Anda tidak tahu harus mengirim ke mana.' },
      },
      {
        id: 'izin-ubah-harga', jenis: 'izin', kelompok: 0, pintu: 'Mengubah harga ' + NAMA, cerita: 'Tombolnya hanya terlihat di halaman penjual. Tetapi pintunya tetap ada, dan bisa diketuk siapa saja.', wajib: true,
        aturan: 'Harga, stok, dan barang hanya bisa diubah penjual, walaupun permintaannya dikirim tanpa lewat tombol.',
        boleh: ['penjual'],
        lebih: { tamu: 'Orang yang tidak dikenal bisa mengubah harganya menjadi Rp1.', pemilik: 'Ani bisa memberi dirinya diskon sendiri.', lain: 'Budi bisa memberi dirinya diskon sendiri.' },
        kurang: { penjual: 'Anda tidak bisa mengubah harga barang Anda sendiri.' },
      },
      {
        id: 'izin-batalkan', jenis: 'izin', kelompok: 0, pintu: 'Membatalkan pesanan 101', cerita: 'Pesanannya belum dibayar, dan stoknya sedang ditahan untuk Ani.',
        pilihan: [
          { id: 'pemilik-saja', judul: 'Hanya pemilik pesanan', boleh: ['pemilik'], akibat: 'Tidak ada pesanan yang tiba-tiba hilang. Pesanan yang tidak dibayar batal sendiri setelah batas waktunya.', saran: true },
          { id: 'dengan-penjual', judul: 'Pemilik pesanan dan penjual', boleh: ['pemilik', 'penjual'], akibat: 'Anda bisa membatalkan pesanan yang mencurigakan. Kekurangannya, harus ada alasan yang dikirim ke pembeli.' },
        ],
        lebih: { tamu: 'Orang iseng bisa membatalkan semua pesanan di toko Anda.', lain: 'Budi bisa membatalkan pesanan Ani supaya barangnya jatuh ke tangannya.' },
        kurang: { pemilik: 'Ani berubah pikiran, tetapi harus menghubungi Anda dulu.' },
      },
      {
        id: 'izin-tandai-kirim', jenis: 'izin', kelompok: 0, pintu: 'Menandai pesanan 101 sudah dikirim', cerita: 'Setelah ditandai, Ani mendapat kabar bahwa paketnya sedang di jalan.', wajib: true,
        aturan: 'Status kirim hanya bisa diubah oleh yang mengirim, yaitu penjual atau orang yang ditugaskan.',
        boleh: ['penjual'],
        lebih: { tamu: 'Pembeli mendapat kabar palsu dari orang yang tidak dikenal.', pemilik: 'Ani tidak tahu apakah paketnya sudah dikirim. Hanya pengirim yang tahu.', lain: 'Budi bisa membuat Ani menunggu paket yang belum dikirim.' },
        kurang: { penjual: 'Tidak ada yang bisa mengabari Ani.' },
      },
      {
        jenis: 'status', kelompok: 1, dari: 'Menunggu bayar', ke: 'Dikirim', boleh: false, cerita: 'Tombol "Tandai dikirim" tertekan sebelum uangnya masuk.', kenapa: 'Barangnya pergi, uangnya belum ada. Backend harus menolak lompatan ini.',
      },
      {
        jenis: 'status', kelompok: 1, dari: 'Lunas', ke: 'Dikirim', boleh: true, cerita: 'Uangnya sudah masuk dan paketnya diserahkan ke kurir.', kenapa: 'Ini jalan yang biasa: Menunggu bayar, Lunas, lalu Dikirim.',
      },
      {
        jenis: 'status', kelompok: 1, dari: 'Batal', ke: 'Dikirim', boleh: false, cerita: 'Pesanannya sudah batal, tetapi masih ada di daftar yang akan dikirim.', kenapa: 'Stoknya sudah kembali ke rak dan mungkin sudah dibeli orang lain. Pesanan batal tidak hidup lagi.',
      },
      {
        id: 'status-batal-lunas', jenis: 'kejadian', kelompok: 1, judul: 'Ani ingin batal, padahal sudah bayar', cerita: 'Pesanan 101 sudah lunas dan belum dikirim. Belum ada yang memutuskan aturannya.',
        sebelum: [tabel('Pesanan', ['Nomor', 'Status', 'Uang'], [['101', 'Lunas', rupiah(HARGA)]])],
        tombol: 'Batalkan pesanan 101', masalah: ['Pesanannya batal, uangnya tertahan', 'Statusnya berubah, tetapi tidak ada yang mengurus uang Ani.'],
        sesudah: [tabel('Pesanan', ['Nomor', 'Status', 'Uang'], [['101', 'Batal', awas(rupiah(HARGA) + ' masih di toko')]])],
        tanya: 'Apa yang bisa dilakukan Ani setelah lunas?',
        pilihan: [
          { id: 'hubungi-penjual', judul: 'Tidak bisa sendiri, harus menghubungi penjual', akibat: 'Paling aman untuk mulai, karena Anda yang mengurus uangnya. Kekurangannya, Anda harus membalas pesannya.', saran: true },
          { id: 'minta-disetujui', judul: 'Bisa meminta, lalu penjual menyetujui', akibat: 'Permintaannya tercatat rapi. Kekurangannya, perlu halaman dan status tambahan.' },
          { id: 'langsung', judul: 'Bisa langsung, uangnya kembali otomatis', akibat: 'Paling nyaman untuk Ani. Kekurangannya, layanan pembayarannya harus mendukung, dan paketnya mungkin sudah telanjur disiapkan.' },
        ],
        hasil: {
          'hubungi-penjual': [tabel('Pesanan', ['Nomor', 'Status', 'Uang'], [['101', 'Lunas', rupiah(HARGA)]])],
          'minta-disetujui': [tabel('Pesanan', ['Nomor', 'Status', 'Uang'], [['101', 'Minta batal', 'Menunggu persetujuan Anda']])],
          langsung: [tabel('Pesanan', ['Nomor', 'Status', 'Uang'], [['101', 'Batal', 'Dikembalikan ' + rupiah(HARGA)]])],
        },
        beres: ['Status dan uangnya selalu cocok', 'Tidak ada pesanan batal yang uangnya terlupa.'],
      },
      {
        id: 'berhasil-semua', jenis: 'kejadian', kelompok: 2, judul: 'Server mati di tengah pekerjaan', cerita: 'Saat Ani membayar, backend mengerjakan dua hal: menandai lunas, lalu mengurangi stok.', wajib: true,
        aturan: 'Langkah yang saling bergantung berhasil semuanya atau batal semuanya.', alasan: 'Catatan yang setengah jadi lebih berbahaya daripada yang gagal, karena terlihat seperti benar.',
        sebelum: [tabel('Pesanan', ['Nomor', 'Status'], [['101', 'Menunggu bayar']]), tabel('Barang', ['Nama', 'Sisa'], [[NAMA, '1']])],
        tombol: 'Bayar, lalu server mati', masalah: ['Lunas, tetapi stoknya masih 1', 'Server mati setelah langkah pertama. Barang yang sudah dibeli Ani masih bisa dibeli orang lain.'],
        sesudah: [tabel('Pesanan', ['Nomor', 'Status'], [['101', 'Lunas']]), tabel('Barang', ['Nama', 'Sisa'], [[NAMA, awas('1')]])],
        hasil: { umum: [tabel('Pesanan', ['Nomor', 'Status'], [['101', 'Menunggu bayar']]), tabel('Barang', ['Nama', 'Sisa'], [[NAMA, '1']])] },
        beres: ['Tidak ada yang setengah jadi', 'Langkah pertama ikut dibatalkan. Setelah server menyala, pembayarannya diproses lagi dari awal.'],
      },
      {
        id: 'pesan-ulang', jenis: 'kejadian', kelompok: 2, judul: 'Internet putus setelah menekan Pesan', cerita: 'Layar Ani diam saja. Sebenarnya pesanannya sudah masuk, hanya jawabannya yang tidak sampai.', wajib: true,
        aturan: 'Permintaan yang sama membawa tanda yang sama, dan hanya dikerjakan sekali.', alasan: 'Orang selalu menekan lagi kalau layarnya diam.',
        sebelum: [tabel('Pesanan', ['Nomor', 'Pembeli', 'Isi'], [['101', 'Ani', NAMA]])],
        tombol: 'Ani menekan Pesan lagi', masalah: ['Ani punya dua pesanan', 'Backend mengira ini pesanan baru.'],
        sesudah: [tabel('Pesanan', ['Nomor', 'Pembeli', 'Isi'], [['101', 'Ani', NAMA], [awas('102'), 'Ani', NAMA]])],
        hasil: { umum: [tabel('Pesanan', ['Nomor', 'Pembeli', 'Tanda permintaan'], [['101', 'Ani', 'k7-ani']])] },
        beres: ['Tetap satu pesanan', 'Tandanya sudah pernah diterima, jadi backend hanya menjawab lagi: pesanan 101 sudah dibuat.'],
      },
      { jenis: 'pintu', kelompok: 3 },
      { jenis: 'arti', kelompok: 3 },
    ],

    // Pintu untuk setiap kebutuhan: [yang dilakukan, siapa yang boleh, catatan yang dibaca atau diubah].
    // Siapa yang boleh bisa mengikuti keputusan: { id, pilihan: { ... } }.
    perlu: {
      'pilah-lihat-barang': [['Lihat daftar barang', { id: 'izin-lihat-barang', pilihan: { semua: 'Semua orang', 'harus-masuk': 'Yang sudah masuk akun' } }, 'Membaca Barang']],
      'pilah-pesan-bayar': [['Buat pesanan', 'Pembeli', 'Menulis Pesanan dan Isi pesanan'], ['Bayar pesanan', 'Pemilik pesanan', 'Menulis Pembayaran, mengubah stok']],
      'pilah-status-pesanan': [['Buka pesanan', 'Pemilik pesanan dan penjual', 'Membaca Pesanan']],
      'pilah-batalkan': [['Batalkan pesanan', { id: 'izin-batalkan', pilihan: { 'pemilik-saja': 'Pemilik pesanan', 'dengan-penjual': 'Pemilik pesanan dan penjual' } }, 'Mengubah Pesanan dan stok']],
      'pilah-lupa-password': [['Minta tautan lewat email', 'Semua orang, dibatasi jumlahnya', 'Menulis Tautan sekali pakai'], ['Ganti password', 'Pemegang tautan', 'Mengubah Pembeli']],
      'pilah-ulasan': [['Tulis ulasan', 'Pembeli yang sudah menerima barangnya', 'Menulis Ulasan']],
      'pilah-favorit': [['Simpan favorit', 'Pembeli', 'Menulis Favorit']],
      'pilah-aplikasi-hp': [['Pintu yang sama dengan toko web', 'Mengikuti pintunya', 'Tidak ada catatan baru']],
      'pilah-atur-barang': [['Tambah barang', 'Penjual', 'Menulis Barang'], ['Ubah harga dan stok', 'Penjual', 'Mengubah Barang']],
      'pilah-kirim-pesanan': [['Lihat semua pesanan', 'Penjual', 'Membaca Pesanan'], ['Tandai dikirim', 'Penjual', 'Mengubah Pesanan']],
      'pilah-kode-diskon': [['Buat kode diskon', 'Penjual', 'Menulis Kode diskon'], ['Pakai kode diskon', 'Pembeli', 'Membaca Kode diskon']],
      'pilah-banyak-penjual': [['Daftar menjadi penjual', 'Yang sudah masuk akun', 'Menulis Penjual']],
      'pilah-kabar-otomatis': [['Terima kabar pembayaran', 'Layanan pembayaran, setelah tanda tangannya dicek', 'Mengubah Pembayaran dan Pesanan']],
    },
    peta_judul: ['Ini daftar pintu toko Anda', 'Setiap kebutuhan membutuhkan pintu. Pintu yang tidak ada di daftar ini berarti tertutup.'],
    arti: [
      ['Perumpamaannya', 'Kantor dengan resepsionis. Tamu boleh melihat brosur, pelanggan boleh mengambil dokumennya sendiri, dan hanya pegawai yang boleh masuk gudang. Resepsionis selalu memeriksa, walaupun orangnya terlihat meyakinkan.'],
      ['Istilahnya: endpoint (API)', 'Satu pintu di daftar tadi. Layar mengetuk, dan backend menjawab.'],
      ['Istilahnya: autentikasi dan otorisasi', 'Autentikasi menjawab "Anda siapa?". Otorisasi menjawab "Anda boleh apa?". Budi lolos yang pertama, tetapi tidak yang kedua.'],
      ['Istilahnya: status', 'Posisi pesanan sekarang. Backend hanya mengizinkan perpindahan yang masuk akal.'],
      ['Istilahnya: transaksi', 'Beberapa langkah yang dianggap satu: semuanya jadi, atau semuanya batal.'],
      ['Istilahnya: kunci idempoten', 'Tanda di setiap permintaan, supaya permintaan yang terkirim dua kali hanya dikerjakan sekali.'],
    ],
    akhir: ['Ini rancangan backend toko Anda', 'Claude memakai daftar ini untuk menulis pintu backend. Yang tidak Anda izinkan akan ditolak.'],
  };

  globalThis.PlayRancang.peta = '../peta.html';
})();
