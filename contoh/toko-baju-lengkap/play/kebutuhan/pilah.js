// Tahap Kebutuhan untuk "Toko Benang". Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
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

  // Tahap 1 bagian 2: memilah kebutuhan, lalu memberi ukuran untuk mutunya.
  // Boleh menambah kartu dan ukuran yang khas untuk usaha pengguna. Jangan mengganti ID yang sudah diputuskan.
  globalThis.PlayPilah = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },

    // Satu hari untuk setiap orang, dengan satu langkah yang hilang. null = tempat yang kosong.
    celah: [
      {
        judul: 'Satu hari Ani, pembeli', cerita: 'Ani sudah membayar, lalu tidak tahu apa-apa sampai paketnya datang. Ada satu langkah yang hilang.',
        urutan: ['Melihat barang', 'Memesan', 'Membayar', null, 'Menerima paket'],
        opsi: [
          { id: 'ulasan', judul: 'Menulis ulasan', kenapa: 'Ulasan ditulis setelah barangnya diterima, jadi tidak membantu Ani yang sedang menunggu.' },
          { id: 'status', judul: 'Melihat status pesanan', benar: true },
          { id: 'diskon', judul: 'Memakai kode diskon', kenapa: 'Diskon dipakai sebelum membayar. Ani sudah membayar.' },
        ],
        sebab: 'Tanpa status, Ani akan bertanya lewat chat, dan penjual menjawabnya satu per satu.',
      },
      {
        judul: 'Satu hari penjual', cerita: 'Penjual menambah barang baru, tetapi pembeli tidak bisa memesannya. Ada satu langkah yang hilang.',
        urutan: ['Menambah barang', null, 'Menerima pesanan', 'Mengirim paket'],
        opsi: [
          { id: 'stok', judul: 'Mengisi jumlah stok', benar: true },
          { id: 'laporan', judul: 'Membaca laporan penjualan', kenapa: 'Laporan baru berguna setelah ada penjualan.' },
          { id: 'promo', judul: 'Memasang spanduk promo', kenapa: 'Promo membuat orang datang, tetapi barangnya tetap belum bisa dipesan.' },
        ],
        sebab: 'Tanpa jumlah stok, toko tidak tahu apakah barangnya masih bisa dijual.',
      },
      {
        judul: 'Satu hari toko, tanpa ada yang menjaga', cerita: 'Uang Ani masuk tengah malam. Penjual sedang tidur. Ada satu hal yang harus terjadi sendiri.',
        urutan: ['Uang masuk', null, 'Penjual menyiapkan paket besok pagi'],
        opsi: [
          { id: 'telepon', judul: 'Ani menelepon penjual', kenapa: 'Penjual sedang tidur, dan toko tidak boleh bergantung pada telepon.' },
          { id: 'manual', judul: 'Penjual mencocokkan rekening', kenapa: 'Bisa saja, tetapi pesanan Ani jadi menunggu, dan mudah salah kalau pesanannya banyak.' },
          { id: 'otomatis', judul: 'Pesanan berubah menjadi lunas, dan penjual dikabari', benar: true },
        ],
        sebab: 'Kebutuhan tidak selalu milik orang. Ada juga yang harus dikerjakan toko sendiri secara otomatis.',
      },
    ],

    // pokok: tanpa ini tidak ada toko, jadi tidak bisa dipindahkan.
    kartu: [
      { id: 'pilah-lihat-barang', oleh: 'Pembeli', judul: 'Melihat daftar barang, harga, dan sisa stok', pokok: true, saran: 'wajib', alasan: 'Tanpa rak, tidak ada yang bisa dibeli.', halaman: 'Rak toko' },
      { id: 'pilah-pesan-bayar', oleh: 'Pembeli', judul: 'Mengisi alamat, memesan, dan membayar', pokok: true, saran: 'wajib', alasan: 'Tanpa ini, tokonya hanya brosur.', halaman: 'Keranjang dan bayar' },
      { id: 'pilah-status-pesanan', oleh: 'Pembeli', judul: 'Melihat status pesanan sendiri', saran: 'wajib', alasan: 'Tanpa ini, pembeli bertanya lewat chat setiap hari.', halaman: 'Pesanan saya' },
      { id: 'pilah-batalkan', oleh: 'Pembeli', judul: 'Membatalkan pesanan yang belum dibayar', saran: 'wajib', alasan: 'Pesanan yang ditinggalkan bisa menahan stok untuk pembeli lain.', halaman: 'Pesanan saya' },
      { id: 'pilah-lupa-password', oleh: 'Pembeli', judul: 'Mengganti password yang lupa', saran: 'wajib', alasan: 'Selalu ada yang lupa. Tanpa ini, Anda harus membantu mereka satu per satu.', halaman: 'Daftar dan masuk' },
      { id: 'pilah-ulasan', oleh: 'Pembeli', judul: 'Menulis ulasan barang', saran: 'nanti', alasan: 'Baru berguna setelah pembelinya cukup banyak.', halaman: 'Detail barang' },
      { id: 'pilah-favorit', oleh: 'Pembeli', judul: 'Menyimpan barang favorit', saran: 'nanti', alasan: 'Menyenangkan, tetapi orang tetap bisa belanja tanpa ini.', halaman: 'Rak toko' },
      { id: 'pilah-aplikasi-hp', oleh: 'Pembeli', judul: 'Memasang aplikasi khusus di HP', saran: 'tidak', alasan: 'Web yang nyaman di HP sudah cukup untuk mulai, dan bisa dibuka tanpa memasang apa pun.', halaman: 'Aplikasi HP' },
      { id: 'pilah-atur-barang', oleh: 'Penjual', judul: 'Menambah barang, mengubah harga, dan mengisi stok', pokok: true, saran: 'wajib', alasan: 'Tanpa ini, raknya kosong.', halaman: 'Atur barang' },
      { id: 'pilah-kirim-pesanan', oleh: 'Penjual', judul: 'Melihat semua pesanan dan menandai yang sudah dikirim', saran: 'wajib', alasan: 'Penjual perlu tahu apa yang harus disiapkan hari ini.', halaman: 'Semua pesanan' },
      { id: 'pilah-kode-diskon', oleh: 'Penjual', judul: 'Membuat kode diskon', saran: 'nanti', alasan: 'Membantu saat promo, tetapi hitungan harganya jadi lebih rumit dan harus diuji.', halaman: 'Atur diskon' },
      { id: 'pilah-banyak-penjual', oleh: 'Penjual', judul: 'Menerima penjual lain di toko ini', saran: 'tidak', alasan: 'Ini mengubah toko menjadi pasar, dan urusan pembagian uangnya jauh lebih rumit.', halaman: 'Pendaftaran penjual' },
      { id: 'pilah-kabar-otomatis', oleh: 'Otomatis', judul: 'Mengubah pesanan menjadi lunas, lalu mengabari pembeli dan penjual', saran: 'wajib', alasan: 'Toko tetap berjalan saat Anda tidur.', halaman: 'Email nota' },
    ],

    arti: [
      ['Perumpamaannya', 'Warung makan. Bisa memesan nasi goreng itu fungsional. Datang dalam 10 menit, bersih, dan harganya tidak salah hitung itu nonfungsional.'],
      ['Kenapa sering terlupa', 'Orang jarang mengucapkannya. Mereka baru sadar saat tokonya lambat, bocor, atau mati.'],
      ['Kenapa harus ada ukurannya', '"Harus cepat" bisa berarti apa saja. "Tampil dalam 3 detik" bisa dihitung, jadi semua orang tahu kapan sudah selesai.'],
    ],

    // layar: pengaruhnya ke tampilan. kalimat: yang disalin ke SPEC.md, harus punya ukuran.
    ukuran: [
      {
        id: 'nfr-cepat', nama: 'Cepat', judul: 'Berapa lama orang mau menunggu?', cerita: 'Ani membuka toko di angkot, dan sinyalnya pas-pasan.',
        sebelum: ['Belum ada batas waktu', 'Fotonya besar-besar, dan tidak ada yang pernah menghitung lamanya.'], tombol: 'Buka toko di angkot',
        masalah: ['Ani pergi sebelum melihat barang', 'Setelah 14 detik layarnya masih kosong. Tidak ada yang tahu itu terlalu lama, karena batasnya memang tidak pernah ditentukan.'],
        tanya: 'Daftar barang harus tampil dalam berapa lama?',
        opsi: [
          { id: '2-detik', judul: '2 detik', akibat: 'Terasa sangat ringan. Kekurangannya, foto harus kecil sekali dan pengerjaannya lebih lama.', kalimat: 'Daftar barang tampil dalam 2 detik di HP dengan internet 4G' },
          { id: '3-detik', judul: '3 detik', akibat: 'Masih nyaman untuk kebanyakan orang, dan bisa dicapai dengan mengecilkan foto.', saran: true, kalimat: 'Daftar barang tampil dalam 3 detik di HP dengan internet 4G' },
          { id: '5-detik', judul: '5 detik', akibat: 'Lebih mudah dibuat. Kekurangannya, sebagian orang sudah pergi.', kalimat: 'Daftar barang tampil dalam 5 detik di HP dengan internet 4G' },
        ],
        layar: 'Setiap halaman punya tampilan "sedang memuat", dan fotonya ringan.',
      },
      {
        id: 'nfr-aman', nama: 'Aman', judul: 'Siapa yang tidak boleh melihat ini?', cerita: 'Alamat web pesanan Ani berakhiran angka 101. Budi iseng mengetik angka itu di browser.',
        sebelum: ['Budi sedang masuk dengan akunnya sendiri', 'Budi mengetik nomor pesanan orang lain, yaitu 101.'], tombol: 'Buka pesanan 101 sebagai Budi',
        masalah: ['Budi membaca alamat dan nomor HP Ani', 'Fiturnya bekerja: pesanan bisa dibuka. Yang belum ditentukan adalah siapa yang boleh membukanya.'],
        tanya: 'Batasnya untuk toko Anda', wajib: true, kalimat: 'Pesanan hanya bisa dibuka oleh pembelinya dan penjual, dan akun lain selalu ditolak',
        cek: 'Cara mengeceknya: masuk dengan dua akun, lalu coba buka pesanan akun yang lain. Harus ditolak.',
        layar: 'Ada halaman masuk, dan pesan yang sopan saat orang membuka yang bukan miliknya.',
      },
      {
        id: 'nfr-ramai', nama: 'Kuat saat ramai', judul: 'Kalau semua orang datang bersamaan?', cerita: 'Promo dibagikan di Instagram pukul tujuh malam. Semua orang membuka toko pada menit yang sama.',
        sebelum: ['Belum pernah dicoba', 'Selama ini tokonya hanya dibuka satu orang, yaitu Anda.'], tombol: 'Bagikan promonya',
        masalah: ['Tokonya macet di hari terbaiknya', 'Toko yang lancar untuk satu orang belum tentu lancar untuk banyak orang. Pembeli melihat layar kosong tepat saat mereka mau membeli.'],
        tanya: 'Berapa pembeli yang harus tetap lancar pada saat yang sama?',
        opsi: [
          { id: '20-pembeli', judul: '20 pembeli', akibat: 'Cukup untuk toko yang baru buka. Kekurangannya, promo besar bisa membuatnya macet.', kalimat: 'Toko tetap lancar dan stok tetap benar saat 20 pembeli membukanya bersamaan' },
          { id: '100-pembeli', judul: '100 pembeli', akibat: 'Aman untuk promo pertama tanpa biaya yang besar.', saran: true, kalimat: 'Toko tetap lancar dan stok tetap benar saat 100 pembeli membukanya bersamaan' },
          { id: '1000-pembeli', judul: '1.000 pembeli', akibat: 'Siap untuk promo besar. Kekurangannya, lebih mahal dan perlu diuji khusus.', kalimat: 'Toko tetap lancar dan stok tetap benar saat 1.000 pembeli membukanya bersamaan' },
        ],
      },
      {
        id: 'nfr-pulih', nama: 'Bisa pulih', judul: 'Kalau tokonya mati?', cerita: 'Pukul sebelas malam, komputer tempat toko berjalan rusak.',
        sebelum: ['Belum ada rencana', 'Tidak ada yang tahu harus berbuat apa, atau berapa lama toko boleh tutup.'], tombol: 'Lihat besok paginya',
        masalah: ['Toko tutup dan tidak ada yang tahu sampai kapan', 'Pembeli mengira tokonya sudah tidak ada lagi.'],
        tanya: 'Paling lama berapa lama toko boleh mati?',
        opsi: [
          { id: '1-jam', judul: '1 jam', akibat: 'Pembeli hampir tidak sadar. Kekurangannya, perlu server cadangan dan biaya tambahan.', kalimat: 'Kalau toko mati, toko hidup lagi dalam 1 jam' },
          { id: '4-jam', judul: '4 jam', akibat: 'Masuk akal untuk toko kecil dengan cadangan data setiap malam.', saran: true, kalimat: 'Kalau toko mati, toko hidup lagi dalam 4 jam' },
          { id: '1-hari', judul: '1 hari', akibat: 'Paling murah. Kekurangannya, Anda kehilangan penjualan satu hari.', kalimat: 'Kalau toko mati, toko hidup lagi dalam 24 jam' },
        ],
        layar: 'Ada halaman "toko sedang gangguan" yang menjelaskan bahwa pesanan tetap aman.',
      },
      {
        id: 'nfr-mudah', nama: 'Mudah dipakai', judul: 'Orang yang baru pertama kali, bisa tidak?', cerita: 'Ibu Ani mencoba belanja sendiri untuk pertama kali.',
        sebelum: ['Menurut Anda sudah mudah', 'Anda yang membuatnya, jadi Anda sudah tahu letak semua tombolnya.'], tombol: 'Serahkan HP ke Ibu Ani',
        masalah: ['Ibu Ani berhenti di halaman alamat', 'Tombol lanjutnya ada di bawah, dan ia tidak tahu harus menggulir. Orang yang membuat toko sulit melihat masalah seperti ini.'],
        tanya: 'Kalau dicoba lima orang baru, berapa yang harus berhasil belanja tanpa bertanya?',
        opsi: [
          { id: '3-dari-5', judul: '3 dari 5 orang', akibat: 'Cepat selesai. Kekurangannya, masih banyak orang yang akan bertanya.', kalimat: 'Minimal 3 dari 5 orang baru berhasil belanja di HP tanpa bertanya' },
          { id: '4-dari-5', judul: '4 dari 5 orang', akibat: 'Masalah besarnya sudah ketemu, dan Anda bisa mencobanya dengan teman sendiri.', saran: true, kalimat: 'Minimal 4 dari 5 orang baru berhasil belanja di HP tanpa bertanya' },
          { id: '5-dari-5', judul: '5 dari 5 orang', akibat: 'Paling nyaman untuk pembeli. Kekurangannya, perlu beberapa kali perbaikan.', kalimat: 'Semua dari 5 orang baru berhasil belanja di HP tanpa bertanya' },
        ],
        layar: 'Satu tombol utama di setiap layar, dan tulisannya menyebut apa yang akan terjadi.',
      },
    ],

    kalimat: {
      judul: 'Perbaiki kalimat "Tokonya harus cepat"', cerita: 'Kalimat itu benar, tetapi tidak bisa dicek. Susun kalimat yang bisa dihitung.',
      bagian: [
        { tanya: 'Apanya?', opsi: [{ teks: 'Semuanya', kabur: '"Semuanya" terlalu luas. Sebutkan satu halaman supaya ada yang bisa dibuka dan dihitung.' }, { teks: 'Daftar barang' }] },
        { tanya: 'Seberapa cepat?', opsi: [{ teks: 'tampil dalam 3 detik' }, { teks: 'tampil secepat mungkin', kabur: '"Secepat mungkin" tidak punya angka, jadi tidak ada yang tahu kapan sudah cukup.' }] },
        { tanya: 'Dicoba di mana?', opsi: [{ teks: 'di laptop yang membuatnya', kabur: 'Laptop yang membuatnya biasanya kencang. Pembeli memakai HP dan sinyal biasa.' }, { teks: 'di HP dengan internet 4G' }] },
      ],
      berhasil: 'Siapa pun bisa membuka toko di HP, menghitung waktunya, dan menjawab ya atau tidak.',
    },

    tebak: [
      { kalimat: 'Pembeli bisa membatalkan pesanan', jawaban: 'FR', sebab: 'Ini sesuatu yang bisa dilakukan pembeli.' },
      { kalimat: 'Kabar pesanan sampai dalam 1 menit', jawaban: 'NFR', sebab: 'Mengirim kabar itu fungsional. "Dalam 1 menit" menjelaskan seberapa baik, jadi kalimat ini nonfungsional.' },
      { kalimat: 'Penjual bisa mengubah harga', jawaban: 'FR', sebab: 'Ini sesuatu yang bisa dilakukan penjual.' },
      { kalimat: 'Password tidak bisa dibaca siapa pun, termasuk pemilik toko', jawaban: 'NFR', sebab: 'Ini tentang seberapa aman toko menyimpannya. Ukurannya tidak selalu angka. "Tidak bisa dibaca siapa pun" juga bisa dicek.' },
    ],

    ceritakan: 'Apa bedanya fungsional dan nonfungsional? Tulis satu contoh masing-masing dari toko Anda.',
  };

  globalThis.PlayPilah.peta = '../peta.html';
})();
