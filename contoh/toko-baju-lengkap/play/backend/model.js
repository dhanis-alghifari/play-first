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

  // Tahap 5: backend. Pengguna menjadi orang iseng yang mencoba mencurangi tokonya sendiri.
  // Semua kejadian di sini soal keamanan, jadi aturannya wajib. Yang dipilih hanya sisi bisnisnya.
  function permintaan(baris) { return tabel('Permintaan yang masuk', ['Dari', 'Isinya', 'Jawaban backend'], baris); }

  globalThis.PlayModel = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    tahap: 'Backend',
    papan: { kiri: 'Layar', kanan: 'Catatan backend' },
    pemanasan: { jejak: 'Hari biasa', lanjut: 'Kalau semua orang jujur, toko aman. Sekarang Anda menjadi orang iseng.' },
    label: { dicatat: 'Yang disiapkan di backend', dicek: 'Cara mengujinya' },
    ceritakan: 'Kenapa harga tidak boleh diambil dari browser pembeli?',

    belanjaNormal: {
      judul: 'Setiap tombol mengirim permintaan',
      cerita: 'Layar hanya meminta. Backend yang memutuskan boleh atau tidak. Coba lihat dua permintaan Ani.',
      awal: { masuk: [], status: '' },
      aksi: [
        { jenis: 'pesan', oleh: 'Ani', tombol: 'Pesan ' + NAMA },
        { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar ' + rupiah(HARGA) },
      ],
      jalankan: function (kondisi, aksi) {
        if (aksi.jenis === 'pesan') {
          kondisi.status = 'Menunggu bayar';
          kondisi.masuk.push(['Ani', 'Pesan ' + NAMA, 'Boleh, pesanan 101 dibuat']);
          kondisi.kabar = 'Layar Ani mengirim permintaan. Backend mengecek stok, lalu mencatat pesanannya.';
        } else {
          kondisi.status = 'Lunas';
          kondisi.masuk.push(['Ani', 'Bayar pesanan 101', 'Boleh, sudah lunas']);
          kondisi.kabar = 'Backend memastikan pesanan itu milik Ani dan belum dibayar.';
        }
      },
      hasilWajib: function (kondisi) { return kondisi.status === 'Lunas' && kondisi.masuk.length === 2; },
      layar: function (kondisi) {
        return { gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA), pesan: kondisi.status === 'Lunas' ? sukses('Lunas.') : kondisi.status ? info(kondisi.status + '.') : null };
      },
      catatan: function (kondisi) { return [permintaan(kondisi.masuk)]; },
      beres: { judul: 'Dua permintaan, dua pengecekan', isi: 'Layar bertanya dan backend menjawab. Itu saja cara kerjanya.' },
    },

    kejadian: [
      {
        id: 'harga-dari-browser',
        judul: 'Harga diubah dari browser menjadi Rp1',
        cerita: 'Setiap orang bisa mengubah tampilan halaman di browsernya sendiri. Orang iseng mengubah harganya sebelum memesan.',
        wajib: true,
        aturan: 'Harga dan total selalu dihitung backend dari database.',
        alasan: 'Apa pun yang dikirim browser bisa diubah orang.',
        awal: { terlihat: HARGA, total: 0, masuk: [] },
        aksi: [
          { jenis: 'ubah', oleh: 'Orang iseng', tombol: 'Ubah harga jadi Rp1' },
          { jenis: 'pesan', oleh: 'Orang iseng', tombol: 'Pesan dan bayar' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'ubah') {
            kondisi.terlihat = 1;
            kondisi.kabar = 'Tulisan harga di browsernya berubah. Database belum tahu apa-apa.';
            return;
          }
          kondisi.total = aturanAktif ? HARGA : kondisi.terlihat;
          kondisi.masuk.push(['Orang iseng', 'Pesan ' + NAMA + ', harga ' + rupiah(kondisi.terlihat), aturanAktif ? 'Harga dari browser diabaikan. Total ' + rupiah(HARGA) : awas('Boleh, total ' + rupiah(kondisi.terlihat))]);
          kondisi.kabar = aturanAktif ? 'Backend hanya membaca barang apa dan berapa jumlahnya. Harganya diambil dari database.' : 'Backend percaya angka dari browser.';
        },
        hasilWajib: function (kondisi) { return kondisi.total === HARGA; },
        layar: function (kondisi) {
          return {
            gambar: FOTO, nama: LENGKAP, harga: rupiah(kondisi.terlihat),
            baris: kondisi.total ? [['Yang harus dibayar', rupiah(kondisi.total)]] : [],
            pesan: !kondisi.total ? null : kondisi.total === HARGA ? info('Totalnya tetap harga asli.') : bahaya('Barang terjual seharga Rp1.'),
          };
        },
        catatan: function (kondisi) {
          return [permintaan(kondisi.masuk), tabel('Harga di database', ['Barang', 'Harga'], [[NAMA, rupiah(HARGA)]])];
        },
        masalah: { judul: 'Barang Anda terjual Rp1', isi: 'Tidak ada yang meretas database. Backend hanya terlalu percaya pada browser.' },
        beres: { judul: 'Angka palsunya tidak berguna', isi: 'Tampilannya boleh diubah, tetapi totalnya tetap dihitung backend.' },
        pahami: {
          perumpamaan: 'Pembeli menulis sendiri angka di label harga. Kasir tetap melihat daftar harga toko.',
          istilah: [
            { nama: 'frontend', arti: 'Bagian yang tampil di HP atau browser pembeli. Orang bisa mengubahnya.' },
            { nama: 'validasi', arti: 'Memeriksa isi permintaan sebelum dipercaya.' },
          ],
          dicatat: 'Permintaan pesanan hanya menerima barang dan jumlahnya. Harga, ongkir, diskon, dan total dihitung sendiri.',
          dicek: 'Kirim permintaan pesanan dengan harga Rp1. Totalnya harus tetap harga asli.',
        },
      },
      {
        id: 'tebak-password',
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
        masalah: { judul: 'Akun Ani dibobol', isi: 'Alamat, riwayat belanja, dan pesanannya sekarang terbuka.' },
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
      {
        id: 'password-bocor',
        judul: 'Catatan pengguna dicuri orang',
        cerita: 'Misalkan yang terburuk: seseorang berhasil menyalin catatan pengguna toko Anda.',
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
        beres: { judul: 'Yang dicuri hanya tulisan acak', isi: 'Pencuri tidak bisa langsung masuk. Pembeli tetap harus dikabari untuk mengganti password.' },
        pahami: {
          perumpamaan: 'Daging yang sudah digiling tidak bisa dikembalikan menjadi potongan semula. Toko hanya membandingkan hasil gilingannya.',
          istilah: [
            { nama: 'hash', arti: 'Pengacakan satu arah. Cocok untuk password, karena toko tidak perlu tahu aslinya.' },
            { nama: 'enkripsi', arti: 'Pengacakan yang bisa dibuka lagi dengan kunci. Jangan dipakai untuk password, karena siapa pun yang punya kuncinya bisa membaca semuanya.' },
          ],
          dicatat: 'Hash password dari pustaka khusus password, misalnya Argon2id. Bukan buatan sendiri dan bukan hash cepat biasa.',
          dicek: 'Buat akun percobaan, lalu lihat catatannya. Password aslinya tidak boleh terlihat di database maupun di catatan error.',
        },
      },
      {
        id: 'pembeli-jadi-penjual',
        judul: 'Pembeli biasa membuka halaman penjual',
        cerita: 'Tombol "Atur produk" tidak terlihat oleh pembeli. Orang iseng mengetik alamat halamannya langsung.',
        wajib: true,
        aturan: 'Peran dicek backend di setiap permintaan, bukan hanya dengan menyembunyikan tombol.',
        alasan: 'Tombol yang tersembunyi tetap punya alamat yang bisa ditebak.',
        awal: { buka: '', harga: HARGA, masuk: [] },
        aksi: [
          { jenis: 'buka', oleh: 'Orang iseng', tombol: 'Ketik alamat /atur-produk' },
          { jenis: 'ubah', oleh: 'Orang iseng', tombol: 'Kirim perintah ubah harga ke Rp100' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          var isi = aksi.jenis === 'buka' ? 'Buka halaman penjual' : 'Ubah harga ke Rp100';
          kondisi.masuk.push(['Orang iseng (pembeli)', isi, aturanAktif ? 'Ditolak, bukan penjual' : awas('Boleh')]);
          kondisi.buka = aturanAktif ? 'ditolak' : 'terbuka';
          if (aksi.jenis === 'ubah' && !aturanAktif) kondisi.harga = 100;
          kondisi.kabar = aturanAktif ? 'Backend melihat perannya: pembeli. Permintaannya ditolak.' : 'Backend tidak bertanya siapa yang meminta.';
        },
        hasilWajib: function (kondisi) { return kondisi.harga === HARGA && kondisi.buka === 'ditolak'; },
        layar: function (kondisi) {
          if (kondisi.buka === 'terbuka') return { judul: 'Atur produk', gambar: FOTO, nama: NAMA, harga: rupiah(kondisi.harga), pesan: bahaya('Anda bisa mengubah semua barang di toko ini.') };
          return { judul: kondisi.buka ? 'Halaman tidak ditemukan' : 'Akun pembeli', gambar: kondisi.buka ? '🔒' : '🙂', pesan: kondisi.buka ? info('Alamat ini tidak bisa Anda buka.') : info('Tidak ada tombol Atur produk di sini.') };
        },
        catatan: function (kondisi) {
          return [permintaan(kondisi.masuk), tabel('Produk', ['Barang', 'Harga'], [[NAMA, kondisi.harga === HARGA ? rupiah(HARGA) : awas(rupiah(kondisi.harga))]])];
        },
        masalah: { judul: 'Pembeli bisa mengatur toko Anda', isi: 'Tombolnya memang disembunyikan, tetapi pintunya tidak dikunci.' },
        beres: { judul: 'Pintunya terkunci', isi: 'Alamatnya boleh ditebak, tetapi backend tetap menanyakan perannya.' },
        pahami: {
          perumpamaan: 'Pintu gudang tanpa papan nama tetap harus dikunci.',
          istilah: [{ nama: 'hak akses (role)', arti: 'Daftar siapa boleh melakukan apa. Yang tidak tertulis berarti tidak boleh.' }],
          dicatat: 'Setiap alamat backend punya keterangan siapa yang boleh memakainya.',
          dicek: 'Masuk sebagai pembeli, lalu kirim perintah ubah harga langsung ke backend. Harus ditolak dan harganya tidak berubah.',
        },
      },
      {
        id: 'ulasan-berisi-kode',
        judul: 'Kolom ulasan diisi kode',
        cerita: 'Pembeli boleh menulis ulasan. Orang iseng tidak menulis kalimat, tetapi potongan kode.',
        wajib: true,
        aturan: 'Tulisan dari pengguna selalu diperlakukan sebagai teks, tidak pernah dijalankan.',
        alasan: 'Kode di ulasan bisa berjalan di browser semua orang yang membuka halamannya.',
        awal: { ulasan: '', dibuka: false, dicuri: false },
        aksi: [
          { jenis: 'tulis', oleh: 'Orang iseng', tombol: 'Kirim ulasan berisi kode' },
          { jenis: 'buka', oleh: 'Ani', tombol: 'Baca ulasan barang ini' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'tulis') {
            kondisi.ulasan = '<kode>kirim akun pembaca ke saya</kode>';
            kondisi.kabar = 'Ulasannya tersimpan. Belum terjadi apa-apa sampai ada yang membukanya.';
            return;
          }
          kondisi.dibuka = true;
          kondisi.dicuri = !aturanAktif;
          kondisi.kabar = aturanAktif ? 'Ulasannya tampil sebagai tulisan biasa. Aneh dibaca, tetapi tidak berbahaya.' : 'Browser Ani mengira ulasan itu bagian dari toko, lalu menjalankannya.';
        },
        hasilWajib: function (kondisi) { return kondisi.dibuka && !kondisi.dicuri; },
        layar: function (kondisi, orang) {
          if (orang === 'Orang iseng') return { judul: 'Tulis ulasan', gambar: '⌨️', pesan: kondisi.dicuri ? bahaya('Akun Ani sudah saya pegang.') : kondisi.ulasan ? info('Ulasan terkirim.') : null };
          return {
            judul: 'Ulasan ' + NAMA, gambar: FOTO,
            pesan: !kondisi.dibuka ? null : kondisi.dicuri ? bahaya('Anda keluar dari akun tanpa menekan apa pun.') : info(kondisi.ulasan),
          };
        },
        catatan: function (kondisi) {
          return [tabel('Ulasan', ['Dari', 'Isi'], kondisi.ulasan ? [['Orang iseng', kondisi.ulasan]] : []), tabel('Yang terjadi di browser pembaca', ['Pembaca', 'Hasil'], kondisi.dibuka ? [['Ani', kondisi.dicuri ? awas('Kodenya dijalankan') : 'Hanya ditampilkan']] : [])];
        },
        masalah: { judul: 'Membaca ulasan saja sudah berbahaya', isi: 'Setiap pembeli yang membuka halaman ini bisa kehilangan akunnya.' },
        beres: { judul: 'Kodenya hanya jadi tulisan', isi: 'Tidak ada yang berjalan di browser pembaca.' },
        pahami: {
          perumpamaan: 'Surat pembaca dimuat di koran. Isinya dicetak, bukan dituruti.',
          istilah: [
            { nama: 'XSS', arti: 'Kode titipan yang berjalan di browser orang lain.' },
            { nama: 'injeksi', arti: 'Isian yang diam-diam berubah menjadi perintah, misalnya ke database.' },
          ],
          dicatat: 'Semua isian diperiksa panjang dan bentuknya, ditampilkan sebagai teks, dan tidak pernah disambung langsung ke perintah database.',
          dicek: 'Kirim ulasan berisi kode, lalu buka halamannya. Kodenya harus terlihat sebagai tulisan.',
        },
      },
      {
        id: 'kabar-bayar-palsu',
        judul: 'Kabar "sudah dibayar" yang palsu',
        cerita: 'Layanan pembayaran memberi kabar otomatis ke toko. Orang iseng mengirim kabar tiruan ke alamat yang sama.',
        wajib: true,
        aturan: 'Kabar pembayaran hanya dipercaya kalau tanda tangannya cocok dan jumlahnya sama.',
        alasan: 'Alamat penerima kabar bisa diketahui orang lain.',
        awal: { status: '', masuk: [], paket: '' },
        aksi: [
          { jenis: 'pesan', oleh: 'Orang iseng', tombol: 'Buat pesanan' },
          { jenis: 'palsu', oleh: 'Orang iseng', tombol: 'Kirim kabar palsu "sudah dibayar"' },
          { jenis: 'kirim', oleh: 'Penjual', tombol: 'Cek pesanan yang siap dikirim' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'pesan') {
            kondisi.status = 'Menunggu bayar';
            kondisi.kabar = 'Pesanan 103 dibuat dan belum dibayar.';
          } else if (aksi.jenis === 'palsu') {
            if (!aturanAktif) kondisi.status = 'Lunas';
            kondisi.masuk.push(['Tidak dikenal', 'Pesanan 103 sudah dibayar', aturanAktif ? 'Ditolak, tanda tangan tidak cocok' : awas('Dipercaya, pesanan jadi lunas')]);
            kondisi.kabar = !aturanAktif ? 'Toko percaya begitu saja. Padahal tidak ada uang yang masuk.'
              : pilihan === 'tolak-dan-tanya' ? 'Tanda tangannya tidak cocok. Backend lalu bertanya langsung ke layanan pembayaran: memang belum dibayar.'
                : 'Tanda tangannya tidak cocok, jadi kabarnya ditolak dan dicatat.';
          } else {
            kondisi.paket = kondisi.status === 'Lunas' ? 'Dikirim' : 'Tidak ada';
            kondisi.kabar = kondisi.paket === 'Dikirim' ? 'Penjual mengirim barang yang belum pernah dibayar.' : 'Tidak ada yang perlu dikirim, karena pesanan 103 belum dibayar.';
          }
        },
        hasilWajib: function (kondisi) { return kondisi.status === 'Menunggu bayar' && kondisi.paket === 'Tidak ada'; },
        layar: function (kondisi, orang) {
          if (orang === 'Penjual') return { judul: 'Siap dikirim', gambar: '📦', pesan: !kondisi.paket ? null : kondisi.paket === 'Dikirim' ? bahaya('Pesanan 103 dikirim, uangnya tidak ada.') : info('Tidak ada pesanan yang siap dikirim.') };
          return { judul: 'Pesanan 103', gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA), pesan: kondisi.status ? info('Status: ' + kondisi.status + '.') : null };
        },
        catatan: function (kondisi) {
          return [permintaan(kondisi.masuk), tabel('Uang yang benar-benar masuk', ['Pesanan', 'Jumlah'], [])];
        },
        masalah: { judul: 'Barang keluar tanpa uang masuk', isi: 'Toko tidak pernah memastikan siapa yang mengirim kabarnya.' },
        pertanyaan: 'Apa yang dilakukan dengan kabar yang tidak bisa dibuktikan?',
        pilihan: [
          { id: 'tolak-dan-tanya', judul: 'Tolak, lalu tanya langsung ke layanan pembayaran', akibat: 'Paling pasti, karena jawabannya dari sumbernya. Kekurangannya, ada satu permintaan tambahan ke layanan itu.', saran: true },
          { id: 'tolak-dan-catat', judul: 'Tolak dan catat saja', akibat: 'Lebih sederhana. Kekurangannya, kalau pengaturan kuncinya salah, kabar asli pun ikut tertolak sampai ada yang memeriksa.' },
        ],
        beres: { judul: 'Kabar palsu tidak dipercaya', isi: 'Pesanan tetap menunggu bayar dan barangnya tidak keluar.' },
        pahami: {
          perumpamaan: 'Orang menelepon mengaku dari bank. Anda menutup telepon, lalu menelepon nomor resmi banknya sendiri.',
          istilah: [{ nama: 'tanda tangan digital (signature)', arti: 'Kode yang hanya bisa dibuat oleh pemilik kunci rahasia, jadi pengirimnya bisa dibuktikan.' }],
          dicatat: 'Setiap kabar disimpan dengan nomor kabarnya, supaya kabar yang sama tidak diproses dua kali.',
          dicek: 'Kirim kabar tanpa tanda tangan yang benar. Status pesanan tidak boleh berubah.',
        },
      },
    ],
  };

  globalThis.PlayModel.peta = '../peta.html';
})();
