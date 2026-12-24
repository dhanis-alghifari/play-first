// Tahap Desain sistem untuk "Toko Benang". Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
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

  // Tahap 6: desain sistem. Hari promo: banyak orang datang dan ada layanan yang mati.
  // Angkanya contoh untuk belajar, bukan hasil uji beban.
  function bagian(baris) { return tabel('Bagian sistem', ['Bagian', 'Keadaan'], baris); }

  globalThis.PlayModel = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    tahap: 'Sistem',
    papan: { kiri: 'Yang terlihat', kanan: 'Di balik layar' },
    pemanasan: { jejak: 'Hari biasa', lanjut: 'Hari biasa aman. Sekarang hari promo.' },
    label: { dicatat: 'Yang disiapkan di sistem', dicek: 'Cara mengujinya' },
    ceritakan: 'Bagian mana di toko Anda yang boleh telat sedikit, dan bagian mana yang harus selesai saat itu juga?',

    belanjaNormal: {
      judul: 'Satu pesanan melewati beberapa bagian',
      cerita: 'Toko online bukan satu mesin. Ada server, database, layanan pembayaran, dan layanan email. Semua angka di tahap ini hanya contoh.',
      orang: ['Ani', 'Server toko'],
      awal: { langkah: 0 },
      aksi: [
        { jenis: 'buka', oleh: 'Ani', tombol: 'Buka toko' },
        { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar ' + rupiah(HARGA) },
      ],
      jalankan: function (kondisi, aksi) {
        kondisi.langkah += 1;
        kondisi.kabar = aksi.jenis === 'buka' ? 'Server membaca daftar barang dari database, lalu mengirimnya ke HP Ani.' : 'Server meminta layanan pembayaran menarik uang, lalu meminta layanan email mengirim nota.';
      },
      hasilWajib: function (kondisi) { return kondisi.langkah === 2; },
      layar: function (kondisi, orang) {
        if (orang === 'Server toko') return { judul: 'Server toko', gambar: '🖥️', batang: [{ nama: 'Kesibukan server', isi: kondisi.langkah ? 5 : 0, batas: 100, satuan: '%' }] };
        return kondisi.langkah === 0 ? { judul: 'Layar HP Ani', gambar: '📱' } : { gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA), pesan: kondisi.langkah > 1 ? sukses('Lunas. Nota dikirim ke email.') : null };
      },
      catatan: function (kondisi) {
        return [bagian([['Database', kondisi.langkah ? 'Dipakai' : 'Siap'], ['Layanan pembayaran', kondisi.langkah > 1 ? 'Dipakai' : 'Siap'], ['Layanan email', kondisi.langkah > 1 ? 'Dipakai' : 'Siap']])];
      },
      beres: { judul: 'Empat bagian bekerja bersama', isi: 'Satu bagian lambat atau mati bisa menarik yang lain. Itu yang akan kita coba.' },
    },

    kejadian: [
      {
        id: 'pembeli-serentak',
        judul: 'Promo dimulai, 1.000 orang datang bersamaan',
        cerita: 'Setiap orang yang membuka toko membuat server membaca seluruh daftar barang lagi.',
        orang: ['Pembeli', 'Server toko'],
        aturan: 'Toko tetap terbuka walaupun banyak orang datang bersamaan.',
        alasan: 'Daftar barangnya sama untuk semua orang, jadi tidak perlu dibaca seribu kali.',
        awal: { orangnya: 0, kerja: 0, batas: 200, penuh: false },
        aksi: [
          { jenis: 'datang', jumlah: 100, oleh: 'Pembeli', tombol: '100 orang membuka toko' },
          { jenis: 'datang', jumlah: 1000, oleh: 'Pembeli', tombol: '1.000 orang membuka toko' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          kondisi.orangnya = aksi.jumlah;
          kondisi.kerja = aksi.jumlah;
          if (aturanAktif && pilihan === 'tambah-server') {
            kondisi.batas = 1200;
            kondisi.kabar = 'Beberapa server berbagi pekerjaan. Semuanya masih membaca database yang sama.';
          } else if (aturanAktif) {
            kondisi.kerja = 10;
            kondisi.kabar = 'Daftar barang dibaca sekali, disimpan sebentar, lalu dibagikan ke semua orang.';
          } else {
            kondisi.kabar = 'Server membaca database ' + aksi.jumlah + ' kali untuk daftar yang sama.';
          }
          kondisi.penuh = kondisi.kerja > kondisi.batas;
          if (kondisi.penuh) kondisi.kabar += ' Server kewalahan.';
        },
        hasilWajib: function (kondisi) { return kondisi.orangnya === 1000 && !kondisi.penuh; },
        layar: function (kondisi, orang) {
          if (orang === 'Server toko') return { judul: 'Server toko', gambar: kondisi.penuh ? '🥵' : '🖥️', batang: [{ nama: 'Permintaan yang dikerjakan', isi: kondisi.kerja, batas: kondisi.batas }] };
          if (!kondisi.orangnya) return { judul: 'Menunggu promo', gambar: '📱' };
          return kondisi.penuh ? { judul: 'Toko tidak bisa dibuka', gambar: '⏳', pesan: bahaya('Halamannya terus memuat.') } : { judul: 'Rak toko', daftar: RAK.slice(0, 2), pesan: sukses('Toko terbuka lancar.') };
        },
        catatan: function (kondisi) {
          return [bagian([['Pembeli yang datang', kondisi.orangnya], ['Dibaca dari database', kondisi.penuh ? awas(kondisi.kerja + ' kali') : kondisi.kerja + ' kali'], ['Kemampuan server', kondisi.batas + ' sekaligus']])];
        },
        masalah: { judul: 'Toko mati saat paling ramai', isi: 'Promonya berhasil, tetapi tidak ada yang bisa belanja.' },
        pertanyaan: 'Apa yang dilakukan supaya server kuat?',
        pilihan: [
          { id: 'salinan-sebentar', judul: 'Simpan salinan daftar barang selama 1 menit', akibat: 'Murah dan pengaruhnya besar. Kekurangannya, sisa stok di daftar bisa terlambat sampai 1 menit, jadi stok tetap dicek lagi saat membayar.', saran: true },
          { id: 'tambah-server', judul: 'Tambah server', akibat: 'Kuat untuk semua jenis halaman. Kekurangannya, biayanya naik, dan database yang cuma satu bisa jadi titik macet berikutnya.' },
        ],
        beres: { judul: '1.000 orang bisa belanja', isi: 'Servernya masih punya ruang, jadi halamannya tetap terbuka.' },
        pahami: {
          perumpamaan: 'Menu ditempel di dinding. Pelayan tidak perlu membacakannya satu per satu ke setiap tamu.',
          istilah: [
            { nama: 'cache', arti: 'Salinan sementara supaya tidak perlu mengambil ulang. Selalu tentukan kapan salinannya kedaluwarsa.' },
            { nama: 'beban (load)', arti: 'Banyaknya pekerjaan yang datang bersamaan.' },
          ],
          dicatat: 'Bagian mana yang boleh memakai salinan (daftar barang) dan mana yang tidak (stok saat bayar, isi pesanan).',
          dicek: 'Uji beban di toko latihan memakai alat khusus. Permainan ini hanya menunjukkan idenya.',
        },
      },
      {
        id: 'email-lambat',
        judul: 'Layanan email sedang lambat',
        cerita: 'Ani membayar. Sebelum menampilkan "Lunas", toko menunggu nota selesai dikirim lewat email.',
        orang: ['Ani', 'Layanan email'],
        aturan: 'Pembeli tidak menunggu pekerjaan yang bisa dikerjakan belakangan.',
        alasan: 'Nota boleh telat satu menit. Kepastian lunas tidak boleh.',
        awal: { uang: false, layar: '', email: '', antrean: [] },
        aksi: [
          { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar ' + rupiah(HARGA) },
          { jenis: 'tunggu', oleh: 'Ani', tombol: 'Tunggu layarnya' },
          { jenis: 'email', oleh: 'Layanan email', tombol: 'Pulih, lalu kirim nota' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'bayar') {
            kondisi.uang = true;
            kondisi.layar = aturanAktif ? 'lunas' : 'memuat';
            if (aturanAktif) kondisi.antrean = ['Kirim nota ke Ani'];
            kondisi.kabar = aturanAktif ? 'Uang masuk. Nota ditaruh di daftar tugas, dan layar Ani langsung lunas.' : 'Uang masuk, tetapi layarnya masih menunggu layanan email.';
          } else if (aksi.jenis === 'tunggu') {
            if (kondisi.layar === 'memuat') {
              kondisi.layar = 'gagal';
              kondisi.kabar = 'Setelah 30 detik muncul tulisan gagal. Ani bingung, padahal uangnya sudah ditarik.';
            } else {
              kondisi.kabar = pilihan === 'coba-sekali' ? 'Emailnya belum terkirim. Statusnya tetap bisa dilihat di halaman Pesanan saya.' : 'Emailnya belum terkirim. Sistem akan mencoba lagi sendiri.';
            }
          } else {
            kondisi.email = aturanAktif ? (pilihan === 'coba-sekali' ? 'Tidak terkirim, tetapi tercatat' : 'Terkirim') : 'Tidak terkirim';
            kondisi.antrean = [];
            kondisi.kabar = kondisi.email === 'Terkirim' ? 'Layanan email pulih dan notanya terkirim, telat dua menit.' : 'Nota ini tidak terkirim lewat email.';
          }
        },
        hasilWajib: function (kondisi) { return kondisi.uang && kondisi.layar === 'lunas' && kondisi.antrean.length === 0; },
        layar: function (kondisi, orang) {
          if (orang === 'Layanan email') return { judul: 'Layanan email', gambar: '✉️', pesan: kondisi.email ? info('Nota Ani: ' + kondisi.email + '.') : bahaya('Sedang sangat lambat.') };
          return {
            judul: 'Pesanan 101', gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA),
            pesan: !kondisi.layar ? info('Menunggu pembayaran.') : kondisi.layar === 'lunas' ? sukses('Lunas. Nota menyusul lewat email.') : kondisi.layar === 'memuat' ? info('Memuat, mohon tunggu.') : bahaya('Gagal. Silakan coba lagi.'),
          };
        },
        catatan: function (kondisi) {
          return [bagian([['Uang Ani', kondisi.uang ? 'Sudah masuk' : 'Belum'], ['Nota email', kondisi.email || 'Belum dikirim']]), tabel('Daftar tugas yang menunggu', ['Tugas'], kondisi.antrean.map(function (t) { return [t]; }))];
        },
        masalah: { judul: 'Lunas, tetapi layarnya bilang gagal', isi: 'Ani mungkin membayar lagi, hanya karena layanan email lambat.' },
        pertanyaan: 'Kalau emailnya gagal, apa yang dilakukan sistem?',
        pilihan: [
          { id: 'coba-lagi', judul: 'Coba lagi beberapa kali, lalu kabari penjual', akibat: 'Hampir semua nota akhirnya sampai. Kekurangannya, perlu daftar tugas yang bisa dilihat dan dibersihkan.', saran: true },
          { id: 'coba-sekali', judul: 'Coba sekali, sisanya lihat di Pesanan saya', akibat: 'Paling sederhana. Kekurangannya, sebagian pembeli tidak pernah menerima nota lewat email.' },
        ],
        beres: { judul: 'Ani langsung tahu sudah lunas', isi: 'Email yang lambat tidak ikut menahan pembayaran.' },
        pahami: {
          perumpamaan: 'Kasir langsung memberi struk. Kartu ucapan terima kasih boleh dikirim besok.',
          istilah: [{ nama: 'antrean (queue)', arti: 'Daftar tugas yang dikerjakan di belakang layar, satu per satu, dan bisa diulang kalau gagal.' }],
          dicatat: 'Tugas yang boleh belakangan: email, laporan, dan mengecilkan foto.',
          dicek: 'Matikan layanan email di toko latihan, lalu bayar. Layar harus tetap lunas.',
        },
      },
      {
        id: 'pembayaran-mati',
        judul: 'Layanan pembayaran sedang mati',
        cerita: 'Ani menekan bayar tepat saat layanan pembayaran tidak bisa dihubungi. Barangnya sudah disisihkan untuk Ani.',
        orang: ['Ani', 'Layanan pembayaran'],
        aturan: 'Kalau layanan luar mati, pembeli diberi tahu dengan jelas dan stok tidak tertahan selamanya.',
        alasan: 'Layanan luar pasti pernah mati, dan itu di luar kendali Anda.',
        awal: { stok: 3, disisihkan: 0, layar: '', pesanan: '' },
        aksi: [
          { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar ' + rupiah(HARGA) },
          { jenis: 'muat', oleh: 'Ani', tombol: 'Muat ulang halaman' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'bayar') {
            kondisi.stok -= 1;
            kondisi.disisihkan = 1;
            kondisi.layar = 'memuat';
            kondisi.pesanan = 'Diproses';
            kondisi.kabar = 'Satu barang disisihkan. Server menunggu jawaban layanan pembayaran.';
            return;
          }
          if (!aturanAktif) {
            kondisi.kabar = 'Masih menunggu. Tidak ada batas waktunya, dan barangnya ikut tertahan.';
            return;
          }
          kondisi.stok += 1;
          kondisi.disisihkan = 0;
          kondisi.layar = pilihan === 'cara-lain' ? 'cara-lain' : 'nanti';
          kondisi.pesanan = 'Menunggu bayar';
          kondisi.kabar = 'Setelah 10 detik server berhenti menunggu. Dipastikan tidak ada uang yang ditarik, lalu barangnya kembali ke rak.';
        },
        hasilWajib: function (kondisi) { return kondisi.stok === 3 && kondisi.pesanan === 'Menunggu bayar'; },
        layar: function (kondisi, orang) {
          if (orang === 'Layanan pembayaran') return { judul: 'Layanan pembayaran', gambar: '🏦', pesan: bahaya('Tidak bisa dihubungi.') };
          var pesanLayar = { memuat: info('Pembayaran sedang diproses.'), nanti: info('Pembayaran sedang gangguan. Uang Anda tidak ditarik. Pesanan disimpan, silakan bayar lagi nanti.'), 'cara-lain': info('Pembayaran otomatis sedang gangguan. Anda bisa transfer manual, atau bayar lagi nanti.') };
          return { judul: 'Pesanan 101', gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA), pesan: pesanLayar[kondisi.layar] || info('Menunggu pembayaran.') };
        },
        catatan: function (kondisi) {
          return [bagian([['Pesanan 101', kondisi.pesanan || 'Menunggu bayar'], ['Stok di rak', kondisi.stok], ['Barang yang tertahan', kondisi.disisihkan ? awas(1) : 0]])];
        },
        masalah: { judul: 'Ani menunggu tanpa akhir', isi: 'Pesanannya menggantung dan barangnya tidak bisa dibeli orang lain.' },
        pertanyaan: 'Apa yang ditawarkan ke pembeli saat pembayaran mati?',
        pilihan: [
          { id: 'bayar-nanti', judul: 'Simpan pesanannya, bayar lagi nanti', akibat: 'Jelas dan tidak menambah pekerjaan penjual. Kekurangannya, sebagian pembeli tidak kembali.', saran: true },
          { id: 'cara-lain', judul: 'Tawarkan transfer manual', akibat: 'Penjualan bisa tetap jadi. Kekurangannya, penjual harus mencocokkan mutasi bank sendiri dan bisa keliru.' },
        ],
        beres: { judul: 'Ani tahu apa yang terjadi', isi: 'Uangnya aman, pesanannya tersimpan, dan barangnya tidak tertahan.' },
        pahami: {
          perumpamaan: 'Mesin kartu di kasir rusak. Kasir memberi tahu, bukan menyuruh Anda berdiri menunggu.',
          istilah: [
            { nama: 'timeout', arti: 'Batas waktu menunggu. Lewat dari itu, berhenti dan ambil langkah lain.' },
            { nama: 'gangguan sebagian', arti: 'Satu bagian mati, tetapi bagian lain tetap bisa dipakai.' },
          ],
          dicatat: 'Untuk setiap layanan luar: batas waktu menunggu, pesan untuk pembeli, dan cara mencoba lagi.',
          dicek: 'Putuskan sambungan ke layanan pembayaran di toko latihan, lalu bayar. Pesannya harus jelas dan stok kembali.',
        },
      },
      {
        id: 'kabar-tidak-sampai',
        judul: 'Uang terpotong, kabarnya tidak pernah sampai',
        cerita: 'Ani sudah membayar. Tepat saat layanan pembayaran mengirim kabar, server toko sedang dimulai ulang.',
        orang: ['Ani', 'Layanan pembayaran'],
        aturan: 'Toko tidak hanya menunggu kabar, tetapi juga bertanya.',
        alasan: 'Kabar otomatis bisa hilang. Uang pembeli tidak boleh ikut hilang.',
        awal: { uang: false, status: 'Menunggu bayar', kabarHilang: false, dibuka: false },
        aksi: [
          { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar ' + rupiah(HARGA) },
          { jenis: 'kabar', oleh: 'Layanan pembayaran', tombol: 'Kirim kabar ke toko', petunjuk: 'Server toko sedang dimulai ulang.' },
          { jenis: 'buka', oleh: 'Ani', tombol: 'Buka pesanan satu jam kemudian' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'bayar') {
            kondisi.uang = true;
            kondisi.kabar = 'Uang Ani ditarik oleh layanan pembayaran.';
          } else if (aksi.jenis === 'kabar') {
            kondisi.kabarHilang = true;
            kondisi.kabar = 'Kabarnya tidak diterima siapa pun.';
          } else {
            kondisi.dibuka = true;
            if (aturanAktif) kondisi.status = 'Lunas';
            kondisi.kabar = !aturanAktif ? 'Toko masih menunggu kabar yang tidak akan datang.'
              : pilihan === 'saat-dibuka' ? 'Saat Ani membuka pesanannya, toko bertanya ke layanan pembayaran. Jawabannya: sudah dibayar.'
                : 'Setiap 10 menit toko bertanya soal pesanan yang belum jelas. Jawabannya: sudah dibayar.';
          }
        },
        hasilWajib: function (kondisi) { return kondisi.uang && kondisi.status === 'Lunas'; },
        layar: function (kondisi, orang) {
          if (orang === 'Layanan pembayaran') return { judul: 'Layanan pembayaran', gambar: '🏦', baris: [['Pesanan 101', kondisi.uang ? 'Sudah dibayar' : 'Belum']], pesan: kondisi.kabarHilang ? info('Kabar dikirim, tidak ada jawaban.') : null };
          return { judul: 'Pesanan 101', gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA), pesan: kondisi.status === 'Lunas' ? sukses('Lunas.') : kondisi.dibuka ? bahaya('Masih "Menunggu bayar", padahal uang Anda sudah terpotong.') : info('Menunggu pembayaran.') };
        },
        catatan: function (kondisi) {
          return [bagian([['Status di toko', kondisi.dibuka && kondisi.status !== 'Lunas' ? awas(kondisi.status) : kondisi.status], ['Status di layanan pembayaran', kondisi.uang ? 'Sudah dibayar' : 'Belum']])];
        },
        masalah: { judul: 'Dua catatan tidak cocok', isi: 'Layanan pembayaran bilang lunas, toko bilang belum.' },
        pertanyaan: 'Kapan toko bertanya ke layanan pembayaran?',
        pilihan: [
          { id: 'tiap-10-menit', judul: 'Setiap 10 menit untuk pesanan yang belum jelas', akibat: 'Beres sendiri walaupun tidak ada yang membuka. Kekurangannya, perlu tugas berjadwal yang ikut dipantau.', saran: true },
          { id: 'saat-dibuka', judul: 'Saat pembeli membuka pesanannya', akibat: 'Lebih sederhana. Kekurangannya, kalau pembeli tidak pernah membukanya, penjual tidak tahu ada pesanan yang harus dikirim.' },
        ],
        beres: { judul: 'Catatannya cocok lagi', isi: 'Kabarnya memang hilang, tetapi toko tetap menemukan jawabannya.' },
        pahami: {
          perumpamaan: 'Kiriman paket tidak kunjung ada kabarnya, jadi Anda mengecek nomor resinya sendiri.',
          istilah: [{ nama: 'rekonsiliasi', arti: 'Mencocokkan dua catatan yang seharusnya sama, misalnya catatan toko dan catatan pembayaran.' }],
          dicatat: 'Tugas berjadwal yang mencocokkan pesanan "diproses" dengan layanan pembayaran.',
          dicek: 'Bayar di mode latihan sambil mematikan penerima kabar. Status pesanan harus tetap berubah menjadi lunas.',
        },
      },
    ],
  };

  globalThis.PlayModel.peta = '../peta.html';
})();
