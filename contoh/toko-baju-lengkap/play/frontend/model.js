// Tahap Frontend untuk "Toko Benang". Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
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

  // Tahap 6: merancang frontend. Pengguna memutuskan di mana data disimpan, apa yang terlihat saat ada gangguan,
  // lalu melihat halaman mana yang memakai pintu backend yang mana.
  // Langkah yang punya id adalah keputusan. Jangan mengganti ID yang sudah diputuskan.
  function layar(judul) { return { judul: judul, layar: Array.prototype.slice.call(arguments, 1) }; }
  function kancing(teks) { return { tombol: teks }; }
  function isian(nama, nilai) { return { isian: nama, nilai: nilai }; }
  var HARGA_BARU = HARGA + 15000;

  globalThis.PlayRancang = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    papan: 'frontend',
    satuBagian: true,
    tahap: 'Frontend',
    kelompok: ['Simpan', 'Putuskan', 'Sambungan', 'Selesai'],
    tempat: ['Layar ini saja', 'HP Ani', 'Backend'],
    taruh: {
      judul: 'Ini sebaiknya disimpan di mana?',
      cerita: 'Layar lupa saat ditutup. HP Ani ingat, tetapi bisa diubah pemiliknya. Backend ingat, dan bisa dipercaya.',
      ajakan: 'Tekan salah satu tempat. Kalau salah, coba lagi saja.',
    },
    langkah: [
      { jenis: 'taruh', kelompok: 0, potongan: 'Menu sedang terbuka', ke: 'Layar ini saja', sebab: 'Kalau halamannya ditutup, tidak ada yang mencari menu itu lagi.', petunjuk: 'Bayangkan besok pagi. Apakah masih ada yang perlu tahu menunya terbuka?' },
      { jenis: 'taruh', kelompok: 0, potongan: 'Bahasa yang dipilih Ani, padahal belum punya akun', ke: 'HP Ani', sebab: 'Saat Ani kembali, bahasanya tetap sama. Tidak ada yang rugi kalau Ani mengubahnya sendiri.', petunjuk: 'Ani belum punya akun, tetapi ingin pilihannya diingat saat kembali.' },
      { jenis: 'taruh', kelompok: 0, potongan: 'Total yang harus dibayar', ke: 'Backend', sebab: 'Layar boleh menampilkan totalnya, tetapi yang dipakai menagih selalu hitungan backend.', petunjuk: 'Ani bisa mengubah apa pun yang ada di HP-nya sendiri. Angka ini tidak boleh ikut berubah.' },
      { jenis: 'taruh', kelompok: 0, potongan: 'Status pesanan 101', ke: 'Backend', sebab: 'Ani dan Anda harus melihat status yang sama, dari HP mana pun.', petunjuk: 'Anda juga harus melihatnya, bukan hanya Ani.' },
      {
        id: 'layar-keranjang', jenis: 'kejadian', kelompok: 1, judul: 'Keranjangnya kosong lagi', cerita: 'Ani memilih dua barang tanpa masuk akun, lalu menutup browsernya untuk makan siang.',
        sebelum: [layar('Keranjang', NAMA, LAIN[0].nama, kancing('Lanjut ke alamat'))],
        tombol: 'Buka lagi setelah makan siang', masalah: ['Ani harus memilih dari awal', 'Keranjangnya hanya disimpan di layar, jadi hilang saat ditutup.'],
        sesudah: [layar('Keranjang', awas('Keranjang masih kosong'))],
        tanya: 'Di mana keranjangnya disimpan?',
        pilihan: [
          { id: 'hp-lalu-akun', judul: 'Di HP Ani, lalu digabung saat masuk akun', akibat: 'Ani bisa memilih tanpa mendaftar dulu. Kekurangannya, harus ada aturan kalau dua keranjang digabung.', saran: true },
          { id: 'akun-saja', judul: 'Di akun, jadi harus masuk dulu', akibat: 'Keranjangnya sama di semua HP. Kekurangannya, sebagian orang pergi saat diminta mendaftar.' },
        ],
        hasil: {
          'hp-lalu-akun': [layar('Keranjang', NAMA, LAIN[0].nama, kancing('Lanjut ke alamat'))],
          'akun-saja': [layar('Masuk dulu', 'Setelah masuk, keranjang Anda muncul di HP mana pun.', kancing('Masuk'))],
        },
        beres: ['Isi keranjangnya masih ada', 'Harga dan stoknya tetap ditanyakan lagi ke backend saat dibuka.'],
        beresPilihan: { 'akun-saja': ['Keranjangnya ikut akun', 'Setelah masuk, isinya sama di semua HP.'] },
      },
      {
        id: 'layar-isian', jenis: 'kejadian', kelompok: 1, judul: 'Alamat yang harus diketik ulang', cerita: 'Ani sudah mengisi alamat lengkap. Saat menekan Lanjut, internetnya putus sebentar.', wajib: true,
        aturan: 'Tulisan pembeli tidak hilang karena error, tombol Kembali, atau halaman dimuat ulang. Password tidak pernah ikut disimpan.', alasan: 'Mengetik alamat di HP itu melelahkan. Orang jarang mau mengulang.',
        sebelum: [layar('Alamat', isian('Nama', 'Ani'), isian('Alamat', 'Jl. Anggrek 9'), isian('Telepon', '0800-000-000'), kancing('Lanjut'))],
        tombol: 'Lanjut saat internet putus', masalah: ['Semua isiannya hilang', 'Halamannya dimuat ulang, dan Ani melihat kolom kosong.'],
        sesudah: [layar('Alamat', isian('Nama', ''), isian('Alamat', ''), isian('Telepon', ''))],
        hasil: { umum: [layar('Alamat', awas('Internet terputus. Isian Anda aman.'), isian('Nama', 'Ani'), isian('Alamat', 'Jl. Anggrek 9'), isian('Telepon', '0800-000-000'), kancing('Coba lagi'))] },
        beres: ['Ani cukup menekan sekali lagi', 'Semua isiannya masih ada, dan Ani tahu apa yang terjadi.'],
      },
      {
        id: 'layar-kedaluwarsa', jenis: 'kejadian', kelompok: 1, judul: 'Halaman yang dibuka sejak pagi', cerita: 'Ani membuka keranjang pagi tadi. Siangnya, Anda menaikkan harga. Layar Ani belum tahu.',
        sebelum: [layar('Layar Ani', NAMA, rupiah(HARGA), kancing('Pesan sekarang')), layar('Harga di backend', rupiah(HARGA_BARU))],
        tombol: 'Pesan dengan harga pagi', masalah: ['Ani ditagih lebih mahal tanpa diberi tahu', 'Backend memakai harga yang benar, tetapi layarnya tidak menjelaskan apa pun.'],
        sesudah: [layar('Tagihan Ani', NAMA, awas(rupiah(HARGA_BARU)))],
        tanya: 'Apa yang dilihat Ani saat harganya berubah?',
        pilihan: [
          { id: 'minta-setuju', judul: 'Harga lama dan baru, lalu tombol setuju', akibat: 'Ani memutuskan di tempat yang sama. Kekurangannya, ada satu tekanan tambahan sebelum memesan.', saran: true },
          { id: 'ke-keranjang', judul: 'Kembali ke keranjang, barangnya ditandai', akibat: 'Cocok kalau orang sering membeli banyak barang sekaligus. Kekurangannya, Ani mundur satu halaman.' },
        ],
        hasil: {
          'minta-setuju': [layar('Harganya berubah', NAMA, 'Tadi ' + rupiah(HARGA) + ', sekarang ' + rupiah(HARGA_BARU), kancing('Setuju dan pesan'))],
          'ke-keranjang': [layar('Keranjang', NAMA, awas('Harganya berubah menjadi ' + rupiah(HARGA_BARU)), kancing('Lanjut ke alamat'))],
        },
        beres: ['Tidak ada tagihan yang mengejutkan', 'Pesanan baru dibuat setelah Ani melihat harga yang benar.'],
      },
      {
        id: 'layar-tautan', jenis: 'kejadian', kelompok: 1, judul: 'Tautan yang salah tujuan', cerita: 'Ani menyukai satu barang, lalu mengirim tautannya ke Budi.',
        sebelum: [layar('Layar Ani', NAMA, rupiah(HARGA), kancing('Salin tautan'))],
        tombol: 'Budi membuka tautannya', masalah: ['Budi melihat halaman depan', 'Semua halaman memakai alamat yang sama, jadi Budi harus mencari sendiri.'],
        sesudah: [layar('Layar Budi', awas('Selamat datang di toko'), LAIN[0].nama, LAIN[1].nama)],
        tanya: 'Apa saja yang punya alamat sendiri?',
        pilihan: [
          { id: 'barang-dan-pencarian', judul: 'Setiap halaman, dan juga hasil pencarian', akibat: 'Hasil pencarian bisa dikirim, dan tombol Kembali di HP bekerja seperti biasa. Kekurangannya, lebih banyak alamat yang harus diuji.', saran: true },
          { id: 'halaman-saja', judul: 'Setiap halaman saja', akibat: 'Lebih sedikit yang dibuat. Kekurangannya, pencarian hilang saat dimuat ulang.' },
        ],
        hasil: {
          'barang-dan-pencarian': [layar('Layar Budi', NAMA, rupiah(HARGA), kancing('Beli'), 'Hasil pencarian juga bisa dikirim.')],
          'halaman-saja': [layar('Layar Budi', NAMA, rupiah(HARGA), kancing('Beli'))],
        },
        beres: ['Budi langsung sampai di barangnya', 'Alamat halaman pribadi tetap dijaga backend. Punya tautannya saja tidak cukup.'],
      },
      {
        id: 'layar-sesi', jenis: 'kejadian', kelompok: 1, judul: 'Tiba-tiba diminta masuk lagi', cerita: 'Ani meninggalkan halaman pembayaran cukup lama, sampai waktu masuknya habis.',
        sebelum: [layar('Bayar pesanan 101', rupiah(HARGA), kancing('Bayar'))],
        tombol: 'Bayar setelah lama ditinggal', masalah: ['Ani masuk lagi, lalu tersesat', 'Setelah masuk, Ani dibawa ke halaman depan. Pesanannya harus dicari sendiri.'],
        sesudah: [layar('Halaman depan', awas('Selamat datang di toko'))],
        tanya: 'Di mana Ani masuk lagi?',
        pilihan: [
          { id: 'kembali-ke-tempat', judul: 'Di halaman masuk, lalu kembali ke tempat tadi', akibat: 'Mudah dibuat dan mudah dipahami. Kekurangannya, Ani berpindah halaman dua kali.', saran: true },
          { id: 'di-atasnya', judul: 'Di jendela kecil, di atas halaman yang sama', akibat: 'Ani tidak berpindah sama sekali. Kekurangannya, lebih sulit dibuat dan harus diuji di HP kecil.' },
        ],
        hasil: {
          'kembali-ke-tempat': [layar('Bayar pesanan 101', 'Anda sudah masuk lagi.', rupiah(HARGA), kancing('Bayar'))],
          'di-atasnya': [layar('Bayar pesanan 101', 'Masuk lagi untuk melanjutkan', isian('Password', '••••••••'), kancing('Masuk dan lanjutkan'))],
        },
        beres: ['Ani melanjutkan dari tempat yang sama', 'Pembayarannya baru dikirim setelah Ani menekan Bayar sendiri.'],
      },
      {
        id: 'layar-jujur', jenis: 'kejadian', kelompok: 1, judul: 'Layar yang terlalu cepat bilang berhasil', cerita: 'Supaya terasa cepat, layar langsung menulis "Batal" sebelum backend menjawab.', wajib: true,
        aturan: 'Untuk uang, stok, dan pesanan, layar baru bilang berhasil setelah backend menjawab berhasil.', alasan: 'Orang percaya pada apa yang tertulis di layar. Untuk hal kecil seperti tanda favorit, layar boleh lebih dulu.',
        sebelum: [layar('Pesanan 101', 'Menunggu bayar', kancing('Batalkan')), layar('Status di backend', 'Lunas, baru saja')],
        tombol: 'Batalkan pesanan 101', masalah: ['Layarnya bilang batal, paketnya tetap datang', 'Backend menolak karena pesanannya sudah lunas, tetapi layar tidak menunggu jawabannya.'],
        sesudah: [layar('Pesanan 101', awas('Batal')), layar('Status di backend', 'Lunas')],
        hasil: { umum: [layar('Pesanan 101', 'Pesanan sudah lunas, jadi tidak bisa dibatalkan.', kancing('Hubungi penjual')), layar('Status di backend', 'Lunas')] },
        beres: ['Layar dan backend berkata sama', 'Selama menunggu, tombolnya mati dan bertuliskan "Membatalkan...".'],
      },
      { jenis: 'sambung', kelompok: 2 },
      { jenis: 'arti', kelompok: 2 },
    ],

    // Yang dilakukan halaman untuk setiap kebutuhan: [pintu, Mengambil atau Mengirim, yang terlihat setelah berhasil].
    // Halamannya diambil dari kartu di tahap kebutuhan. Daftar kosong berarti tidak ada layarnya.
    perlu: {
      'pilah-lihat-barang': [['Lihat daftar barang', 'Mengambil', 'Rak berisi barang, harga, dan sisa stok']],
      'pilah-pesan-bayar': [['Buat pesanan', 'Mengirim', 'Nomor pesanan dan batas waktu bayar'], ['Bayar pesanan', 'Mengirim', 'Halaman pembayaran, lalu status Lunas']],
      'pilah-status-pesanan': [['Buka pesanan', 'Mengambil', 'Status terakhir dan isi pesanan']],
      'pilah-batalkan': [['Batalkan pesanan', 'Mengirim', 'Status Batal, setelah backend menjawab']],
      'pilah-lupa-password': [['Minta tautan lewat email', 'Mengirim', 'Pesan yang sama untuk semua email'], ['Ganti password', 'Mengirim', 'Halaman masuk']],
      'pilah-ulasan': [['Tulis ulasan', 'Mengirim', 'Ulasannya muncul di bawah barang']],
      'pilah-favorit': [['Simpan favorit', 'Mengirim', 'Tanda favorit menyala lebih dulu']],
      'pilah-aplikasi-hp': [['Pintu yang sama dengan toko web', 'Mengambil', 'Isi yang sama dengan toko web']],
      'pilah-atur-barang': [['Tambah barang', 'Mengirim', 'Barangnya muncul di rak'], ['Ubah harga dan stok', 'Mengirim', 'Angka baru dari backend']],
      'pilah-kirim-pesanan': [['Lihat semua pesanan', 'Mengambil', 'Pesanan yang harus dikirim hari ini'], ['Tandai dikirim', 'Mengirim', 'Status Dikirim']],
      'pilah-kode-diskon': [['Buat kode diskon', 'Mengirim', 'Kode dan masa berlakunya']],
      'pilah-banyak-penjual': [['Daftar menjadi penjual', 'Mengirim', 'Kabar bahwa pendaftarannya sedang diperiksa']],
      'pilah-kabar-otomatis': [],
    },
    peta_judul: ['Ini sambungan toko Anda', 'Setiap halaman mengetuk pintu backend. Mengambil berarti hanya membaca. Mengirim berarti ada yang berubah.'],
    arti: [
      ['Perumpamaannya', 'Pelayan restoran. Pelayan mencatat pesanan dan membawa makanan, tetapi dapur yang memutuskan apa yang masih ada. Pelayan yang baik memberi tahu Anda kalau menunggunya lama.'],
      ['Istilahnya: frontend', 'Semua yang dilihat dan ditekan orang. Tugasnya bertanya ke backend dan menunjukkan jawabannya dengan jujur.'],
      ['Istilahnya: state', 'Hal yang sedang diingat layar, misalnya menu yang terbuka atau tulisan di kolom alamat.'],
      ['Istilahnya: penyimpanan browser (local storage)', 'Ingatan di HP pembeli. Berguna untuk keranjang dan bahasa, tetapi bukan untuk password atau harga yang ditagih.'],
      ['Istilahnya: rute (route)', 'Alamat untuk setiap halaman, supaya bisa dibuka lagi dan dikirim ke orang lain.'],
      ['Istilahnya: optimistic update', 'Layar menampilkan hasil sebelum backend menjawab. Boleh untuk tanda favorit, jangan untuk uang.'],
    ],
    ceritakan: 'Dengan kata Anda sendiri: kenapa layar tidak boleh memutuskan sendiri?',
    akhir: ['Ini keputusan untuk toko Anda', 'Claude memakai ini untuk menyambungkan setiap halaman ke pintunya. Berikutnya, desain sistem: apa yang terjadi saat toko ramai.'],
  };

  globalThis.PlayRancang.peta = '../peta.html';
})();
