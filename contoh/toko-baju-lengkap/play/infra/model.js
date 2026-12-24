// Tahap Infra untuk "Toko Benang". Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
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

  // Tahap 9: infra. Hari peluncuran dan hari-hari setelahnya.
  function server(baris) { return tabel('Catatan server', ['Bagian', 'Keadaan'], baris); }

  globalThis.PlayModel = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    tahap: 'Infra',
    papan: { kiri: 'Yang terjadi', kanan: 'Catatan server' },
    pemanasan: { jejak: 'Hari biasa', lanjut: 'Tokonya sudah online. Sekarang kita lihat hari yang tidak beruntung.' },
    label: { dicatat: 'Yang disiapkan sebelum rilis', dicek: 'Cara mengujinya' },
    ceritakan: 'Kalau besok pagi servernya hilang, apa yang Anda lakukan pertama kali, dan data apa yang bisa ikut hilang?',

    belanjaNormal: {
      judul: 'Toko pindah dari laptop ke internet',
      cerita: 'Selama ini toko hanya hidup di laptop Anda. Supaya orang lain bisa membukanya, toko dipasang di server.',
      awal: { online: false, dibuka: false },
      aksi: [
        { jenis: 'pasang', oleh: 'Anda', tombol: 'Pasang toko di server' },
        { jenis: 'buka', oleh: 'Pembeli', tombol: 'Buka toko' },
      ],
      jalankan: function (kondisi, aksi) {
        if (aksi.jenis === 'pasang') { kondisi.online = true; kondisi.kabar = 'Toko sekarang punya alamat di internet.'; }
        else { kondisi.dibuka = true; kondisi.kabar = 'Pembeli bisa membukanya dari mana saja.'; }
      },
      hasilWajib: function (kondisi) { return kondisi.online && kondisi.dibuka; },
      layar: function (kondisi, orang) {
        if (orang === 'Anda') return { judul: 'Laptop Anda', gambar: '💻', pesan: kondisi.online ? sukses('Toko sudah online.') : null };
        return kondisi.dibuka ? { judul: TOKO.nama, gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA) } : { judul: 'HP pembeli', gambar: '📱' };
      },
      catatan: function (kondisi) { return [server([['Toko', kondisi.online ? 'Menyala' : 'Belum dipasang']])]; },
      beres: { judul: 'Toko Anda online', isi: 'Mulai sekarang, setiap kesalahan langsung terasa oleh pembeli.' },
    },

    kejadian: [
      {
        id: 'versi-rusak',
        judul: 'Versi baru ternyata rusak',
        cerita: 'Jumat sore Anda memasang versi baru. Di laptop terlihat baik-baik saja.',
        aturan: 'Versi baru dicoba dulu di luar toko asli, dan selalu bisa kembali ke versi sebelumnya.',
        alasan: 'Laptop dan server tidak pernah benar-benar sama.',
        awal: { versi: 1, latihan: '', bisaBayar: true, dicoba: false },
        aksi: [
          { jenis: 'pasang', oleh: 'Anda', tombol: 'Rilis versi baru' },
          { jenis: 'bayar', oleh: 'Pembeli', tombol: 'Bayar ' + rupiah(HARGA) },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'pasang') {
            if (!aturanAktif) {
              kondisi.versi = 2;
              kondisi.bisaBayar = false;
              kondisi.kabar = 'Versi 2 langsung menggantikan versi 1 untuk semua orang.';
            } else {
              kondisi.latihan = pilihan === 'sedikit-dulu' ? 'Error pada 1 dari 100 pembeli, otomatis dikembalikan' : 'Error saat dicoba, tidak jadi dirilis';
              kondisi.kabar = pilihan === 'sedikit-dulu' ? 'Versi 2 dibuka untuk sedikit pembeli dulu. Errornya terlihat, lalu semuanya dikembalikan ke versi 1.' : 'Versi 2 dicoba di toko latihan. Tombol bayarnya error, jadi tidak jadi dirilis.';
            }
          } else {
            kondisi.dicoba = true;
            kondisi.kabar = kondisi.bisaBayar ? 'Pembeli tidak merasakan apa-apa.' : 'Tidak ada yang bisa membayar, dan tidak ada jalan cepat untuk kembali.';
          }
        },
        hasilWajib: function (kondisi) { return kondisi.bisaBayar && kondisi.versi === 1; },
        layar: function (kondisi, orang) {
          if (orang === 'Anda') return { judul: 'Laptop Anda', gambar: '💻', pesan: kondisi.versi === 2 ? sukses('Versi 2 sudah dirilis.') : kondisi.latihan ? info(kondisi.latihan + '.') : null };
          return { judul: 'Halaman bayar', gambar: kondisi.dicoba && !kondisi.bisaBayar ? '💥' : FOTO, nama: LENGKAP, harga: rupiah(HARGA), pesan: !kondisi.dicoba ? null : kondisi.bisaBayar ? sukses('Pembayaran berhasil.') : bahaya('Terjadi kesalahan.') };
        },
        catatan: function (kondisi) {
          return [server([['Toko asli', kondisi.versi === 2 ? awas('Versi 2, tombol bayar rusak') : 'Versi 1, normal'], ['Percobaan versi 2', kondisi.latihan || 'Tidak ada']])];
        },
        masalah: { judul: 'Semua pembeli kena sekaligus', isi: 'Akhir pekan yang seharusnya ramai jadi tanpa penjualan.' },
        pertanyaan: 'Bagaimana versi baru dicoba?',
        pilihan: [
          { id: 'toko-latihan', judul: 'Dicoba di toko latihan dulu', akibat: 'Mudah dipahami dan pembeli tidak pernah terkena. Kekurangannya, perlu satu toko tambahan yang mirip aslinya.', saran: true },
          { id: 'sedikit-dulu', judul: 'Dibuka untuk sedikit pembeli dulu', akibat: 'Diuji oleh keadaan yang sebenarnya. Kekurangannya, perlu alat yang lebih canggih, dan sedikit pembeli tetap terkena masalahnya.' },
        ],
        beres: { judul: 'Masalahnya tidak sampai ke semua orang', isi: 'Toko asli tetap memakai versi yang sehat.' },
        pahami: {
          perumpamaan: 'Mencicipi masakan di dapur sebelum disajikan ke meja tamu.',
          istilah: [
            { nama: 'staging', arti: 'Toko latihan yang mirip aslinya, untuk mencoba sebelum rilis.' },
            { nama: 'rollback', arti: 'Kembali ke versi sebelumnya yang masih sehat.' },
          ],
          dicatat: 'Langkah rilis, siapa yang menekan tombolnya, dan cara kembali dalam hitungan menit.',
          dicek: 'Latih rollback sekali di toko latihan sebelum rilis pertama.',
        },
      },
      {
        id: 'server-hilang',
        judul: 'Server rusak dan datanya hilang',
        cerita: 'Suatu pagi servernya tidak bisa dinyalakan. Di dalamnya ada 340 pesanan.',
        aturan: 'Data dicadangkan otomatis di tempat lain, dan cara memulihkannya pernah dicoba.',
        alasan: 'Cadangan yang tidak pernah dicoba belum tentu bisa dipakai.',
        awal: { pesanan: 340, cadangan: 0, mati: false, pulih: false },
        aksi: [
          { jenis: 'rusak', oleh: 'Server', tombol: 'Server rusak' },
          { jenis: 'baru', oleh: 'Anda', tombol: 'Siapkan server baru' },
          { jenis: 'pulih', oleh: 'Anda', tombol: 'Kembalikan datanya' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'rusak') {
            kondisi.mati = true;
            kondisi.pesanan = 0;
            if (aturanAktif) kondisi.cadangan = pilihan === 'terus-menerus' ? 340 : 331;
            kondisi.kabar = 'Server mati bersama semua isinya.';
          } else if (aksi.jenis === 'baru') {
            kondisi.mati = false;
            kondisi.kabar = 'Server baru menyala, tetapi database-nya masih kosong.';
          } else {
            kondisi.pulih = true;
            kondisi.pesanan = kondisi.cadangan;
            kondisi.kabar = !kondisi.cadangan ? 'Tidak ada yang bisa dikembalikan.' : kondisi.cadangan === 340 ? 'Semua pesanan kembali.' : '331 pesanan kembali. Sembilan pesanan sejak cadangan semalam perlu dicocokkan dengan catatan layanan pembayaran.';
          }
        },
        hasilWajib: function (kondisi) { return kondisi.pulih && kondisi.pesanan >= 331; },
        layar: function (kondisi, orang) {
          if (orang === 'Server') return { judul: 'Server', gambar: kondisi.mati ? '💀' : '🖥️', baris: [['Pesanan di dalamnya', kondisi.pesanan]] };
          return { judul: 'Anda', gambar: '🧑‍💻', baris: kondisi.pulih ? [['Pesanan kembali', kondisi.pesanan + ' dari 340']] : [], pesan: kondisi.pulih ? (kondisi.pesanan ? sukses('Toko bisa buka lagi.') : bahaya('Tidak tahu siapa yang sudah membayar.')) : null };
        },
        catatan: function (kondisi) {
          return [server([['Database', kondisi.mati ? awas('Hilang') : kondisi.pesanan + ' pesanan'], ['Cadangan di tempat lain', kondisi.cadangan ? kondisi.cadangan + ' pesanan' : 'Tidak ada']])];
        },
        masalah: { judul: 'Semua pesanan lenyap', isi: 'Pembeli yang sudah membayar akan bertanya, dan Anda tidak punya catatannya.' },
        pertanyaan: 'Seberapa sering data dicadangkan?',
        pilihan: [
          { id: 'setiap-malam', judul: 'Setiap malam', akibat: 'Mudah dan murah. Kekurangannya, pesanan sejak cadangan terakhir bisa hilang dan harus dicocokkan manual.', saran: true },
          { id: 'terus-menerus', judul: 'Terus-menerus', akibat: 'Hampir tidak ada yang hilang. Kekurangannya, biasanya lebih mahal dan perlu layanan database yang mendukungnya.' },
        ],
        beres: { judul: 'Toko bisa bangun lagi', isi: 'Servernya hilang, tetapi catatannya tidak.' },
        pahami: {
          perumpamaan: 'Fotokopi surat penting disimpan di rumah saudara, bukan di lemari yang sama.',
          istilah: [
            { nama: 'backup', arti: 'Salinan data di tempat lain.' },
            { nama: 'uji pulih (restore test)', arti: 'Mencoba mengembalikan data dari cadangan, supaya tahu cadangannya benar-benar bisa dipakai.' },
          ],
          dicatat: 'Jadwal cadangan, tempatnya, siapa yang boleh membukanya, dan tanggal terakhir diuji.',
          dicek: 'Kembalikan cadangan ke database kosong, lalu hitung jumlah pesanannya.',
        },
      },
      {
        id: 'kunci-bocor',
        judul: 'Kunci pembayaran ikut terunggah',
        cerita: 'Kunci rahasia layanan pembayaran ditulis di dalam kode. Lalu kodenya diunggah ke GitHub.',
        wajib: true,
        aturan: 'Kunci rahasia tidak pernah ditulis di kode.',
        alasan: 'Ada robot yang terus mencari kunci di kode yang terbuka.',
        awal: { diunggah: false, isi: '', dipakai: false },
        aksi: [
          { jenis: 'unggah', oleh: 'Anda', tombol: 'Unggah kode ke GitHub' },
          { jenis: 'cari', oleh: 'Orang iseng', tombol: 'Cari kunci di kode orang' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'unggah') {
            kondisi.diunggah = true;
            kondisi.isi = aturanAktif ? 'Ambil kunci dari pengaturan server' : 'kunci = "RAHASIA-CONTOH-123"';
            kondisi.kabar = aturanAktif ? 'Yang terunggah hanya nama kuncinya. Isinya ada di file .env yang tidak ikut.' : 'Kuncinya ikut terunggah bersama kodenya.';
            return;
          }
          kondisi.dipakai = !aturanAktif;
          kondisi.kabar = aturanAktif ? 'Tidak ada kunci yang bisa dipakai di dalam kode.' : 'Kuncinya ditemukan dan dipakai atas nama toko Anda.';
        },
        hasilWajib: function (kondisi) { return kondisi.diunggah && !kondisi.dipakai; },
        layar: function (kondisi, orang) {
          if (orang === 'Anda') return { judul: 'Kode Anda di GitHub', gambar: '📤', pesan: kondisi.isi ? info(kondisi.isi) : null };
          return { judul: 'Orang iseng', gambar: '🕵️', pesan: kondisi.dipakai ? bahaya('Kuncinya ketemu dan masih berlaku.') : null };
        },
        catatan: function (kondisi) {
          return [tabel('Tempat kunci rahasia', ['Tempat', 'Isinya'], kondisi.diunggah ? [['Kode di GitHub', kondisi.isi.indexOf('RAHASIA') >= 0 ? awas('Kunci asli') : 'Hanya nama kunci'], ['File .env di server', kondisi.isi.indexOf('RAHASIA') >= 0 ? 'Kosong' : 'Kunci asli']] : [])];
        },
        masalah: { judul: 'Orang lain memegang kunci toko', isi: 'Menghapus filenya tidak cukup, karena riwayatnya masih tersimpan di GitHub.' },
        beres: { judul: 'Kodenya boleh dibaca siapa pun', isi: 'Kuncinya tidak pernah ada di sana.' },
        pahami: {
          perumpamaan: 'Denah rumah boleh dilihat orang. Kunci rumahnya jangan ditempel di denah.',
          istilah: [
            { nama: '.env', arti: 'File berisi kunci rahasia yang tinggal di server atau laptop Anda dan tidak pernah diunggah.' },
            { nama: 'rotasi kunci', arti: 'Mengganti kunci dengan yang baru. Kalau telanjur bocor, ini langkah pertama.' },
          ],
          dicatat: 'Daftar nama kunci tanpa isinya di .env.example, dan .env masuk daftar yang tidak diunggah.',
          dicek: 'Jalankan pencari rahasia sebelum setiap unggahan. Hasilnya harus kosong.',
        },
      },
      {
        id: 'mati-tengah-malam',
        judul: 'Toko mati tengah malam, tidak ada yang tahu',
        cerita: 'Pukul sebelas malam toko berhenti bekerja. Anda baru bangun pukul tujuh.',
        aturan: 'Kalau toko mati, Anda yang pertama tahu, bukan pembeli.',
        alasan: 'Semakin lama tidak ketahuan, semakin banyak pembeli yang pergi.',
        awal: { mati: false, menitMati: 0, kabar_hp: '', dicoba: false },
        aksi: [
          { jenis: 'mati', oleh: 'Server', tombol: 'Toko berhenti bekerja' },
          { jenis: 'bangun', oleh: 'Anda', tombol: 'Lihat HP Anda' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'mati') {
            kondisi.mati = true;
            if (aturanAktif) kondisi.kabar_hp = pilihan === 'nyala-sendiri' ? 'Toko sempat mati 2 menit, sudah menyala lagi' : 'Toko tidak bisa dibuka sejak 23.00';
            kondisi.kabar = aturanAktif ? 'Penjaga otomatis yang mengecek toko tiap menit menemukannya.' : 'Tidak ada yang memperhatikan.';
            return;
          }
          kondisi.menitMati = !aturanAktif ? 480 : pilihan === 'nyala-sendiri' ? 2 : 15;
          kondisi.mati = false;
          kondisi.kabar = !aturanAktif ? 'Pukul tujuh pagi, Anda tahu dari pembeli yang marah.' : pilihan === 'nyala-sendiri' ? 'Tokonya sudah menyala sendiri. Paginya tinggal mencari sebabnya.' : 'Anda terbangun oleh kabarnya dan menyalakan toko lagi dalam 15 menit.';
        },
        hasilWajib: function (kondisi) { return !kondisi.mati && kondisi.menitMati > 0 && kondisi.menitMati <= 30; },
        layar: function (kondisi, orang) {
          if (orang === 'Server') return { judul: 'Server', gambar: kondisi.mati ? '😴' : '🖥️', batang: kondisi.menitMati ? [{ nama: 'Lama toko mati', isi: kondisi.menitMati, batas: 30, satuan: 'menit' }] : [] };
          return { judul: 'HP Anda', gambar: '📱', pesan: kondisi.menitMati > 30 ? bahaya('"Kak, tokonya tutup ya? Dari semalam tidak bisa dibuka."') : kondisi.kabar_hp ? info(kondisi.kabar_hp + '.') : null };
        },
        catatan: function (kondisi) {
          return [server([['Toko', kondisi.mati ? awas('Mati') : 'Menyala'], ['Penjaga otomatis', kondisi.kabar_hp ? 'Mengirim kabar' : 'Tidak ada'], ['Lama mati', kondisi.menitMati ? (kondisi.menitMati > 30 ? awas(kondisi.menitMati + ' menit') : kondisi.menitMati + ' menit') : '-']])];
        },
        masalah: { judul: 'Delapan jam tanpa penjualan', isi: 'Memperbaikinya hanya lima menit. Yang lama adalah mengetahuinya.' },
        pertanyaan: 'Apa yang terjadi saat toko mati?',
        pilihan: [
          { id: 'nyala-sendiri', judul: 'Menyala lagi sendiri, lalu mengabari', akibat: 'Anda tidak perlu bangun. Kekurangannya, kalau sebabnya tidak dicari, masalahnya bisa berulang diam-diam.', saran: true },
          { id: 'kabari-saja', judul: 'Mengabari saja, saya yang menyalakan', akibat: 'Anda melihat keadaannya sebelum bertindak. Kekurangannya, toko tetap mati sampai Anda sempat membukanya.' },
        ],
        beres: { judul: 'Ketahuan dalam hitungan menit', isi: 'Tokonya tidak dibiarkan mati sampai pagi.' },
        pahami: {
          perumpamaan: 'Alarm kebakaran. Anda tidak perlu berjaga semalaman.',
          istilah: [
            { nama: 'monitoring', arti: 'Penjaga otomatis yang memeriksa apakah toko masih sehat.' },
            { nama: 'log', arti: 'Catatan kejadian di server untuk mencari sebab masalah. Jangan pernah berisi password atau data kartu.' },
          ],
          dicatat: 'Apa yang dipantau (toko terbuka, bayar berhasil, ruang penyimpanan) dan siapa yang dikabari.',
          dicek: 'Matikan toko latihan dengan sengaja. Kabarnya harus sampai dalam lima menit.',
        },
      },
      {
        id: 'data-asli-di-latihan',
        judul: 'Toko latihan memakai data pembeli asli',
        cerita: 'Supaya terlihat nyata, data 340 pembeli disalin ke toko latihan. Toko latihan jarang dijaga.',
        wajib: true,
        aturan: 'Toko latihan hanya memakai data karangan.',
        alasan: 'Nama, alamat, dan nomor telepon adalah data pribadi yang dilindungi undang-undang.',
        awal: { isi: '', dilihat: false, bocor: false },
        aksi: [
          { jenis: 'isi', oleh: 'Anda', tombol: 'Isi toko latihan' },
          { jenis: 'lihat', oleh: 'Orang iseng', tombol: 'Temukan toko latihan' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'isi') {
            kondisi.isi = aturanAktif ? 'Pembeli karangan' : 'Data pembeli asli';
            kondisi.kabar = aturanAktif ? 'Toko latihan diisi 340 pembeli karangan. Jumlahnya sama, orangnya tidak ada.' : 'Data pembeli asli sekarang ada di dua tempat.';
            return;
          }
          kondisi.dilihat = true;
          kondisi.bocor = !aturanAktif;
          kondisi.kabar = aturanAktif ? 'Ia menemukan daftar orang yang tidak pernah ada.' : 'Ia menemukan alamat dan nomor telepon 340 orang.';
        },
        hasilWajib: function (kondisi) { return kondisi.dilihat && !kondisi.bocor; },
        layar: function (kondisi, orang) {
          if (orang === 'Anda') return { judul: 'Toko latihan', gambar: '🧪', baris: kondisi.isi ? [['Isinya', kondisi.isi]] : [], pesan: null };
          return { judul: 'Orang iseng', gambar: '🕵️', baris: kondisi.dilihat ? (kondisi.bocor ? [['Nama', 'Pembeli asli'], ['Alamat', 'Terbaca lengkap']] : [['Nama', 'Contoh Satu'], ['Alamat', 'Jl. Contoh 1']]) : [], pesan: kondisi.bocor ? bahaya('Data pembeli Anda bocor.') : null };
        },
        catatan: function (kondisi) {
          return [server([['Toko asli', '340 pembeli, dijaga'], ['Toko latihan', kondisi.isi ? (kondisi.isi === 'Data pembeli asli' ? awas('340 pembeli asli, tidak dijaga') : '340 pembeli karangan') : 'Kosong']])];
        },
        masalah: { judul: 'Data pembeli bocor dari tempat yang dilupakan', isi: 'Toko aslinya aman. Salinannya yang tidak dijaga.' },
        beres: { judul: 'Tidak ada yang bisa dicuri', isi: 'Toko latihan tetap berguna tanpa membawa data orang sungguhan.' },
        pahami: {
          perumpamaan: 'Latihan pemadam kebakaran memakai boneka, bukan orang sungguhan.',
          istilah: [{ nama: 'data pribadi', arti: 'Data yang bisa menunjuk ke seseorang. Di Indonesia dilindungi UU Pelindungan Data Pribadi (UU 27/2022).' }],
          dicatat: 'Data pribadi apa yang disimpan, untuk apa, berapa lama, dan siapa yang boleh melihat.',
          dicek: 'Buka toko latihan dan cari satu nama pembeli asli. Tidak boleh ketemu.',
        },
      },
    ],
  };

  globalThis.PlayModel.peta = '../peta.html';
})();
