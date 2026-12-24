// Tahap Kasir, gudang, dan tim untuk "Toko Benang". Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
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

  // Tahap 10 (tambahan): kasir, gudang, dan tim. Untuk toko yang juga punya kios, gudang, atau karyawan.
  // Masalahnya bukan orang iseng dari luar, tetapi hari kerja biasa yang catatannya tidak bisa dipercaya.
  function buku(baris) { return tabel('Buku kasir', ['Kejadian', 'Oleh', 'Keterangan'], baris); }
  function ribuan(angka) { return rupiah(angka).slice(2); }

  globalThis.PlayModel = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    tahap: 'Kasir dan tim',
    papan: { kiri: 'Layar kerja', kanan: 'Catatan toko' },
    pemanasan: { jejak: 'Hari biasa', lanjut: 'Kalau tidak ada yang salah, semuanya cocok. Sekarang lihat hari kerja yang sebenarnya.' },
    label: { dicatat: 'Yang dicatat', dicek: 'Cara mengujinya' },
    ceritakan: 'Kalau uang di laci kurang Rp100.000 malam ini, bagaimana Anda mencari tahu penyebabnya?',

    belanjaNormal: {
      judul: 'Satu penjualan di kios',
      cerita: TOKO.nama + ' sekarang punya kios kecil. Dina menjaga kasir, dan stoknya sama dengan stok toko online.',
      awal: { stok: 5, laci: 0, tutup: false },
      aksi: [
        { jenis: 'jual', oleh: 'Dina', tombol: 'Jual satu, tunai' },
        { jenis: 'tutup', oleh: 'Anda', tombol: 'Tutup kasir' },
      ],
      jalankan: function (kondisi, aksi) {
        if (aksi.jenis === 'jual') { kondisi.stok -= 1; kondisi.laci += HARGA; kondisi.kabar = 'Uang masuk ke laci dan stok berkurang satu.'; }
        else { kondisi.tutup = true; kondisi.kabar = 'Uang di laci sama dengan yang tertulis di catatan.'; }
      },
      hasilWajib: function (kondisi) { return kondisi.tutup && kondisi.stok === 4 && kondisi.laci === HARGA; },
      layar: function (kondisi, orang) {
        if (orang === 'Dina') return { judul: 'Kasir', gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA), pesan: kondisi.laci ? sukses('Terjual, tunai.') : null };
        return { judul: 'HP Anda', gambar: '📱', baris: kondisi.tutup ? [['Seharusnya ada', rupiah(HARGA)], ['Dihitung', rupiah(kondisi.laci)]] : [], pesan: kondisi.tutup ? sukses('Cocok.') : null };
      },
      catatan: function (kondisi) { return [tabel('Kios hari ini', ['Yang dicatat', 'Isinya'], [['Stok ' + NAMA, kondisi.stok], ['Uang tunai', rupiah(kondisi.laci)]])]; },
      beres: { judul: 'Uang dan barang cocok', isi: 'Aplikasi kerja yang baik membuat hari seperti ini mudah dibuktikan, bukan hanya dipercaya.' },
    },

    kejadian: [
      {
        id: 'satu-akun-ramai',
        judul: 'Satu tablet, satu akun, dipakai bertiga',
        cerita: 'Dina mengambil Rp100.000 dari laci untuk membeli kantong belanja, lalu lupa bilang. Tablet kasir memakai satu akun yang sama untuk semua orang.',
        wajib: true,
        aturan: 'Setiap orang memakai tanda pengenalnya sendiri, walaupun tabletnya satu.',
        alasan: 'Tanpa nama, orang yang tidak salah ikut dicurigai.',
        awal: { diambil: false, oleh: '', cara: '', dicek: false },
        aksi: [
          { jenis: 'ambil', oleh: 'Dina', tombol: 'Ambil Rp100.000 dari laci' },
          { jenis: 'cek', oleh: 'Anda', tombol: 'Cari tahu ke mana uangnya' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'ambil') {
            kondisi.diambil = true;
            kondisi.oleh = aturanAktif ? 'Dina' : 'kasir';
            kondisi.cara = !aturanAktif ? 'Akun bersama' : pilihan === 'kartu-staf' ? 'Kartu QR Dina' : 'PIN Dina';
            kondisi.kabar = !aturanAktif ? 'Tablet sudah terbuka sejak pagi, jadi tidak ada yang ditanya.' : pilihan === 'kartu-staf' ? 'Dina memindai kartunya dulu, lalu menulis alasannya.' : 'Dina mengetik PIN-nya dulu, lalu menulis alasannya.';
            return;
          }
          kondisi.dicek = true;
          kondisi.kabar = aturanAktif ? 'Catatannya menyebut Dina, pukul 14.10, untuk kantong belanja.' : 'Catatannya hanya menyebut "kasir". Hari itu ada tiga kasir.';
        },
        hasilWajib: function (kondisi) { return kondisi.dicek && kondisi.oleh === 'Dina'; },
        layar: function (kondisi, orang) {
          if (orang === 'Dina') return { judul: 'Tablet kasir', gambar: '🧾', baris: kondisi.diambil ? [['Dibuka dengan', kondisi.cara]] : [], pesan: kondisi.diambil ? info('Uang keluar Rp100.000.') : null };
          return { judul: 'HP Anda', gambar: '📱', pesan: !kondisi.dicek ? null : kondisi.oleh === 'Dina' ? sukses('Dina, untuk kantong belanja.') : bahaya('Dina, Bayu, atau Sari? Tidak ada yang tahu.') };
        },
        catatan: function (kondisi) { return [buku(kondisi.diambil ? [['Uang keluar Rp100.000', kondisi.oleh === 'Dina' ? 'Dina' : awas('kasir'), kondisi.oleh === 'Dina' ? 'Kantong belanja' : 'Kosong']] : [])]; },
        masalah: { judul: 'Tiga orang jadi tersangka', isi: 'Uangnya dipakai dengan benar. Yang rusak adalah kepercayaan di dalam tim.' },
        pertanyaan: 'Bagaimana staf mengenalkan diri di tablet?',
        pilihan: [
          { id: 'pin-pendek', judul: 'PIN pendek untuk tiap orang', akibat: 'Cepat dan tidak perlu alat. Kekurangannya, PIN bisa diintip, jadi salah lima kali harus ditahan dan PIN bisa diganti.', saran: true },
          { id: 'kartu-staf', judul: 'Kartu QR untuk tiap orang', akibat: 'Paling cepat saat antrean panjang. Kekurangannya, kartu bisa dipinjam atau tertinggal di rumah.' },
        ],
        beres: { judul: 'Satu pertanyaan, satu jawaban', isi: 'Tidak ada yang perlu dicurigai.' },
        pahami: {
          perumpamaan: 'Buku tamu. Satu buku dipakai bersama, tetapi setiap orang menulis namanya sendiri.',
          istilah: [{ nama: 'jejak audit (audit trail)', arti: 'Catatan siapa melakukan apa dan kapan, yang tidak bisa dihapus dari layar.' }],
          dicatat: 'Setiap penjualan, uang keluar, dan ubahan stok menyebut nama orang dan jamnya.',
          dicek: 'Lakukan satu penjualan sebagai Dina dan satu sebagai Bayu. Catatannya harus menyebut dua nama yang berbeda.',
        },
      },
      {
        id: 'batal-diam-diam',
        judul: 'Penjualan dibatalkan tanpa jejak',
        cerita: 'Bayu salah memasukkan ukuran, jadi ia membatalkan penjualan nomor 57. Barangnya kembali ke rak.',
        wajib: true,
        aturan: 'Penjualan yang batal tetap tercatat, lengkap dengan alasan dan siapa yang menyetujui. Stoknya ikut kembali.',
        alasan: 'Baris yang hilang tidak bisa dibedakan dari uang yang diambil.',
        awal: { stok: 4, baris: 'Terjual', alasan: '', setuju: '', tutup: false },
        aksi: [
          { jenis: 'batal', oleh: 'Bayu', tombol: 'Batalkan penjualan 57' },
          { jenis: 'tutup', oleh: 'Anda', tombol: 'Tutup kasir' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'batal') {
            if (!aturanAktif) {
              kondisi.baris = '';
              kondisi.kabar = 'Barisnya terhapus. Stok di komputer tetap 4, padahal di rak ada 5.';
              return;
            }
            kondisi.baris = 'Dibatalkan';
            kondisi.stok = 5;
            kondisi.alasan = 'Salah ukuran';
            kondisi.setuju = pilihan === 'kabari-pemilik' ? 'Bayu, Anda dikabari' : 'Dina, kepala kios';
            kondisi.kabar = pilihan === 'kabari-pemilik' ? 'Bayu menulis alasannya. HP Anda langsung menerima kabarnya.' : 'Dina memeriksa barangnya, lalu mengetik PIN-nya.';
            return;
          }
          kondisi.tutup = true;
          kondisi.kabar = aturanAktif ? 'Uang, stok, dan catatannya cocok.' : 'Ada selisih satu barang, dan tidak ada catatan apa pun tentang nomor 57.';
        },
        hasilWajib: function (kondisi) { return kondisi.tutup && kondisi.baris === 'Dibatalkan' && kondisi.stok === 5; },
        layar: function (kondisi, orang) {
          if (orang === 'Bayu') return { judul: 'Penjualan 57', gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA), pesan: kondisi.baris === 'Terjual' ? null : info(kondisi.baris ? 'Dibatalkan: ' + kondisi.alasan.toLowerCase() + '.' : 'Penjualan dihapus.') };
          return { judul: 'HP Anda', gambar: '📱', pesan: !kondisi.tutup ? null : kondisi.baris ? sukses('Satu penjualan batal, alasannya jelas.') : bahaya('Nomor 56, lalu 58. Ke mana 57?') };
        },
        catatan: function (kondisi) {
          return [
            tabel('Penjualan', ['Nomor', 'Status', 'Disetujui'], [['56', 'Terjual', '-']].concat(kondisi.baris ? [['57', kondisi.baris, kondisi.setuju || '-']] : []).concat([['58', 'Terjual', '-']])),
            tabel('Stok', ['Barang', 'Di komputer', 'Di rak'], [[NAMA, kondisi.baris === 'Terjual' || kondisi.stok === 5 ? kondisi.stok : awas(kondisi.stok), kondisi.baris === 'Terjual' ? 4 : 5]]),
          ];
        },
        masalah: { judul: 'Penjualannya lenyap begitu saja', isi: 'Kali ini memang salah ukuran. Besok, orang lain bisa memakai cara yang sama untuk mengambil uang.' },
        pertanyaan: 'Siapa yang menyetujui pembatalan?',
        pilihan: [
          { id: 'kepala-kios', judul: 'Orang kedua di tempat', akibat: 'Dicegah sebelum terjadi. Kekurangannya, antrean menunggu kalau orang keduanya sedang tidak ada.', saran: true },
          { id: 'kabari-pemilik', judul: 'Boleh langsung, Anda dikabari', akibat: 'Antrean tetap lancar. Kekurangannya, Anda baru tahu sesudahnya dan harus rajin melihat kabarnya.' },
        ],
        beres: { judul: 'Batal, tetapi tidak hilang', isi: 'Nomor 57 tetap ada, dan stoknya sama dengan di rak.' },
        pahami: {
          perumpamaan: 'Salah tulis di buku kas dicoret supaya masih terbaca, bukan disobek halamannya.',
          istilah: [{ nama: 'void', arti: 'Membatalkan penjualan yang sudah tercatat, tanpa menghapus catatannya.' }],
          dicatat: 'Status batal, alasannya, siapa yang meminta, siapa yang menyetujui, dan pengembalian stoknya.',
          dicek: 'Batalkan satu penjualan. Nomornya tetap terlihat, stoknya kembali satu, dan laporan uangnya berkurang.',
        },
      },
      {
        id: 'stok-diketik-ulang',
        judul: 'Angka stok langsung diketik ulang',
        cerita: 'Bayu menghitung rak. Komputer bilang 40, di rak hanya 37.',
        aturan: 'Stok hanya berubah lewat catatan: barang masuk, terjual, rusak, atau koreksi hasil hitung.',
        alasan: 'Kalau angkanya langsung ditimpa, tiga barang yang hilang ikut terlupakan.',
        awal: { stok: 40, jejak: [], menunggu: false, dicek: false },
        aksi: [
          { jenis: 'hitung', oleh: 'Bayu', tombol: 'Samakan jadi 37' },
          { jenis: 'cari', oleh: 'Anda', tombol: 'Cari tahu tiga yang hilang' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'hitung') {
            if (!aturanAktif) {
              kondisi.stok = 37;
              kondisi.kabar = 'Angka 40 ditimpa menjadi 37. Komputer dan rak cocok lagi.';
              return;
            }
            kondisi.jejak.push(['Koreksi hitung', '-3', 'Bayu, dengan foto rak']);
            kondisi.menunggu = pilihan === 'tunggu-disetujui';
            if (!kondisi.menunggu) kondisi.stok = 37;
            kondisi.kabar = kondisi.menunggu ? 'Koreksinya tercatat dan menunggu persetujuan Anda.' : 'Koreksinya berlaku dan masuk ke laporan besok pagi.';
            return;
          }
          kondisi.dicek = true;
          if (kondisi.menunggu) { kondisi.stok = 37; kondisi.menunggu = false; }
          kondisi.kabar = aturanAktif ? 'Terlihat kurang tiga sejak hitungan terakhir hari Senin, di rak yang sama.' : 'Tidak ada tanda bahwa pernah ada barang yang hilang.';
        },
        hasilWajib: function (kondisi) { return kondisi.dicek && kondisi.stok === 37 && kondisi.jejak.length === 1; },
        layar: function (kondisi, orang) {
          if (orang === 'Bayu') return { judul: 'Hitung stok', gambar: FOTO, nama: LENGKAP, baris: [['Di komputer', kondisi.stok], ['Di rak', 37]], pesan: kondisi.menunggu ? info('Menunggu persetujuan.') : null };
          return { judul: 'HP Anda', gambar: '📱', pesan: !kondisi.dicek ? null : kondisi.jejak.length ? sukses('Kurang 3 sejak Senin, dihitung Bayu.') : bahaya('Stok 37. Sepertinya baik-baik saja.') };
        },
        catatan: function (kondisi) { return [tabel('Riwayat stok ' + NAMA, ['Kejadian', 'Jumlah', 'Oleh'], [['Barang masuk', '+50', 'Dina'], ['Terjual', '-10', 'Kasir']].concat(kondisi.jejak)), tabel('Stok sekarang', ['Barang', 'Sisa'], [[NAMA, kondisi.dicek && !kondisi.jejak.length ? awas(kondisi.stok) : kondisi.stok]])]; },
        masalah: { judul: 'Barang hilang, dan buktinya ikut hilang', isi: 'Kalau ini terjadi setiap minggu, Anda baru sadar saat uangnya tidak cocok di akhir tahun.' },
        pertanyaan: 'Kapan koreksi stok berlaku?',
        pilihan: [
          { id: 'langsung-dilaporkan', judul: 'Langsung, lalu dilaporkan ke Anda', akibat: 'Pembeli online tidak memesan barang yang tidak ada. Kekurangannya, salah hitung juga langsung berlaku.', saran: true },
          { id: 'tunggu-disetujui', judul: 'Setelah Anda setujui', akibat: 'Setiap selisih pasti Anda lihat. Kekurangannya, stok online masih salah sampai Anda sempat membukanya.' },
        ],
        beres: { judul: 'Angkanya benar, ceritanya ada', isi: 'Riwayatnya menunjukkan kapan barang mulai berkurang.' },
        pahami: {
          perumpamaan: 'Buku tabungan. Saldonya tidak pernah diketik ulang, selalu hasil dari setoran dan tarikan.',
          istilah: [
            { nama: 'mutasi stok', arti: 'Catatan setiap barang masuk dan keluar. Sisa stok adalah hasil penjumlahannya.' },
            { nama: 'stock opname', arti: 'Menghitung barang di rak, lalu mencocokkannya dengan catatan.' },
          ],
          dicatat: 'Jenis perubahan, jumlah, alasan, foto, orang, dan jamnya.',
          dicek: 'Jumlahkan semua mutasi satu barang. Hasilnya harus sama dengan sisa stoknya.',
        },
      },
      {
        id: 'nol-kebanyakan',
        judul: 'Dua belas barang diketik dua belas ribu',
        cerita: 'Dari pemasok datang 12 barang. Jari Bayu terpeleset, dan yang tersimpan 12000.',
        aturan: 'Angka yang jauh dari biasanya ditahan dan ditanyakan lagi.',
        alasan: 'Salah ketik pasti terjadi. Yang bisa dicegah adalah akibatnya.',
        awal: { diketik: 0, stok: 3, tertahan: false, dilihat: false },
        aksi: [
          { jenis: 'simpan', oleh: 'Bayu', tombol: 'Simpan barang masuk' },
          { jenis: 'laporan', oleh: 'Anda', tombol: 'Buka laporan bulan ini' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'simpan') {
            kondisi.diketik = 12000;
            if (!aturanAktif) {
              kondisi.stok += 12000;
              kondisi.kabar = 'Tersimpan tanpa pertanyaan.';
            } else if (pilihan === 'tandai-dulu') {
              kondisi.tertahan = true;
              kondisi.kabar = 'Tersimpan sebagai "perlu dicek" dan belum dihitung di laporan.';
            } else {
              kondisi.diketik = 12;
              kondisi.stok += 12;
              kondisi.kabar = 'Layar bertanya: "12.000? Biasanya 10 sampai 20." Bayu memperbaikinya menjadi 12.';
            }
            return;
          }
          kondisi.dilihat = true;
          if (kondisi.tertahan) { kondisi.tertahan = false; kondisi.diketik = 12; kondisi.stok += 12; }
          kondisi.kabar = !aturanAktif ? 'Laporannya menunjukkan belanja barang ' + rupiah(12000 * HARGA) + '.' : pilihan === 'tandai-dulu' ? 'Anda melihat tandanya, mencocokkan dengan foto nota, lalu menggantinya menjadi 12.' : 'Laporannya wajar.';
        },
        hasilWajib: function (kondisi) { return kondisi.dilihat && kondisi.stok === 15; },
        layar: function (kondisi, orang) {
          if (orang === 'Bayu') return { judul: 'Barang masuk', gambar: FOTO, nama: LENGKAP, baris: [['Di nota', '12'], ['Diketik', kondisi.diketik ? ribuan(kondisi.diketik) : '-']], pesan: kondisi.tertahan ? info('Perlu dicek. Biasanya 10 sampai 20.') : null };
          return { judul: 'Laporan bulan ini', gambar: '📊', pesan: !kondisi.dilihat ? null : kondisi.stok > 100 ? bahaya('Belanja barang ' + rupiah(12000 * HARGA) + '. Rugi besar?') : sukses('Belanja barang ' + rupiah(12 * HARGA) + '.') };
        },
        catatan: function (kondisi) { return [tabel('Stok', ['Barang', 'Sisa', 'Tanda'], [[NAMA, kondisi.stok > 100 ? awas(ribuan(kondisi.stok)) : kondisi.stok, kondisi.tertahan ? '12.000 perlu dicek' : '-']])]; },
        masalah: { judul: 'Satu jari merusak satu bulan laporan', isi: 'Semua keputusan yang memakai laporan itu ikut salah, dan mencarinya bisa berhari-hari.' },
        pertanyaan: 'Apa yang terjadi saat angkanya tidak wajar?',
        pilihan: [
          { id: 'tanya-saat-itu', judul: 'Tanya orangnya saat itu juga', akibat: 'Diperbaiki selagi notanya masih di tangan. Kekurangannya, barang yang memang datang banyak ikut ditanya.', saran: true },
          { id: 'tandai-dulu', judul: 'Simpan, lalu tandai untuk Anda cek', akibat: 'Pekerjaan gudang tidak terhenti. Kekurangannya, barangnya belum bisa dijual sampai Anda mengeceknya.' },
        ],
        beres: { judul: 'Salah ketiknya berhenti di sini', isi: 'Laporannya tetap bisa dipakai untuk mengambil keputusan.' },
        pahami: {
          perumpamaan: 'Kasir bank yang bertanya, "Benar, Pak, seratus juta?" sebelum mengirim uangnya.',
          istilah: [{ nama: 'batas wajar', arti: 'Rentang angka yang biasa terjadi. Di luar itu tidak dilarang, hanya ditanyakan.' }],
          dicatat: 'Angka yang diketik, batas wajarnya saat itu, foto nota, dan siapa yang memastikan.',
          dicek: 'Masukkan jumlah seribu kali lipat. Laporan tidak boleh berubah sebelum ada yang memastikan.',
        },
      },
      {
        id: 'sinyal-hilang',
        judul: 'Internet mati saat antrean panjang',
        cerita: 'Internet kios mati. Dina menekan Simpan, layarnya diam, jadi ia menekannya sekali lagi.',
        aturan: 'Penjualan disimpan dulu di tablet dengan nomor sendiri, lalu dikirim tepat satu kali.',
        alasan: 'Sinyal hilang itu biasa. Penjualan hilang atau dobel tidak boleh biasa.',
        awal: { ditekan: 0, ditablet: 0, terkirim: 0, nyala: false, cara: '' },
        aksi: [
          { jenis: 'simpan', oleh: 'Dina', tombol: 'Simpan penjualan' },
          { jenis: 'simpan', oleh: 'Dina', tombol: 'Simpan penjualan', petunjuk: 'Layarnya diam, jadi Dina menekan lagi.' },
          { jenis: 'nyala', oleh: 'Internet', tombol: 'Menyala lagi' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'simpan') {
            kondisi.ditekan += 1;
            kondisi.ditablet = aturanAktif ? 1 : kondisi.ditekan;
            if (aturanAktif) kondisi.cara = pilihan === 'semua-cara' ? 'QRIS, belum pasti' : 'Tunai';
            kondisi.kabar = !aturanAktif ? 'Tidak ada kabar apa pun di layar.' : kondisi.ditekan === 1 ? 'Layar menulis "Tersimpan di tablet, menunggu internet".' : 'Nomornya sama, jadi tetap dihitung satu penjualan.';
            return;
          }
          kondisi.nyala = true;
          kondisi.terkirim = kondisi.ditablet;
          kondisi.kabar = !aturanAktif ? 'Dua tekanan tadi masuk sebagai dua penjualan.' : pilihan === 'semua-cara' ? 'Satu penjualan terkirim, lalu status QRIS-nya ditanyakan ke layanan pembayaran.' : 'Satu penjualan terkirim.';
        },
        hasilWajib: function (kondisi) { return kondisi.nyala && kondisi.terkirim === 1; },
        layar: function (kondisi, orang) {
          if (orang === 'Dina') return { judul: 'Kasir', gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA), baris: kondisi.cara ? [['Cara bayar', kondisi.cara]] : [], pesan: !kondisi.ditekan ? null : kondisi.cara ? info(kondisi.nyala ? 'Sudah terkirim.' : 'Tersimpan di tablet.') : kondisi.nyala ? bahaya('Tersimpan dua kali.') : null };
          return { judul: 'Internet', gambar: kondisi.nyala ? '📶' : '📵', pesan: kondisi.nyala ? sukses('Tersambung.') : bahaya('Terputus.') };
        },
        catatan: function (kondisi) { return [tabel('Penjualan yang diterima toko', ['Barang', 'Jumlah penjualan', 'Uang tercatat'], kondisi.nyala ? [[NAMA, kondisi.terkirim > 1 ? awas(kondisi.terkirim) : kondisi.terkirim, kondisi.terkirim > 1 ? awas(rupiah(HARGA * kondisi.terkirim)) : rupiah(HARGA)]] : [])]; },
        masalah: { judul: 'Satu pembeli, dua penjualan', isi: 'Malamnya uang di laci terlihat kurang ' + rupiah(HARGA) + ', padahal tidak ada yang mengambil.' },
        pertanyaan: 'Saat internet mati, apa yang masih boleh dilakukan kasir?',
        pilihan: [
          { id: 'tunai-saja', judul: 'Tetap jualan, tunai saja', akibat: 'Uangnya pasti sudah di tangan. Kekurangannya, pembeli yang hanya membawa HP harus menunggu.', saran: true },
          { id: 'semua-cara', judul: 'Semua cara bayar, ditandai belum pasti', akibat: 'Tidak ada pembeli yang ditolak. Kekurangannya, pembayaran bisa ternyata gagal setelah barangnya dibawa pulang.' },
        ],
        beres: { judul: 'Internetnya mati, catatannya tidak', isi: 'Tekan berkali-kali pun tetap satu penjualan.' },
        pahami: {
          perumpamaan: 'Surat bernomor. Kalau dua surat bernomor sama tiba, yang kedua disisihkan.',
          istilah: [
            { nama: 'offline dulu (offline-first)', arti: 'Aplikasi tetap bisa dipakai tanpa internet dan mengirim datanya belakangan.' },
            { nama: 'nomor dari perangkat', arti: 'Nomor unik yang dibuat tablet sebelum dikirim, supaya kiriman ulang dikenali.' },
          ],
          dicatat: 'Nomor dari perangkat, jam kejadian, dan jam terkirim.',
          dicek: 'Matikan internet, buat tiga penjualan, nyalakan lagi. Harus ada tepat tiga di toko.',
        },
      },
      {
        id: 'selesai-tanpa-bukti',
        judul: 'Ditandai selesai, padahal belum sampai',
        cerita: 'Bayu mengantar pesanan 101. Karena buru-buru, ia menekan "Sampai" selagi masih di jalan.',
        aturan: 'Tombol selesai terkunci sampai ada buktinya.',
        alasan: 'Aturan yang hanya ditulis di grup chat mudah dilewati saat sibuk.',
        awal: { status: 'Diantar', ditolak: '', dicek: false },
        aksi: [
          { jenis: 'selesai', oleh: 'Bayu', tombol: 'Tandai sampai' },
          { jenis: 'cek', oleh: 'Ani', tombol: 'Cek pesanan 101' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'selesai') {
            if (!aturanAktif) {
              kondisi.status = 'Sampai';
              kondisi.kabar = 'Statusnya langsung berubah.';
              return;
            }
            kondisi.ditolak = pilihan === 'kode-penerima' ? 'Minta empat angka dari penerima dulu.' : 'Foto paket di alamat tujuan dulu.';
            kondisi.kabar = 'Tombolnya belum bisa ditekan. Bayu melanjutkan perjalanan.';
            return;
          }
          kondisi.dicek = true;
          kondisi.kabar = aturanAktif ? 'Yang Ani lihat sama dengan keadaan sebenarnya.' : 'Ani di rumah, dan tidak ada paket di depan pintunya.';
        },
        hasilWajib: function (kondisi) { return kondisi.dicek && kondisi.status === 'Diantar'; },
        layar: function (kondisi, orang) {
          if (orang === 'Bayu') return { judul: 'Antar pesanan 101', gambar: '🛵', baris: [['Status', kondisi.status]], pesan: kondisi.ditolak ? info(kondisi.ditolak) : null };
          return { judul: 'HP Ani', gambar: '📱', baris: kondisi.dicek ? [['Pesanan 101', kondisi.status]] : [], pesan: !kondisi.dicek ? null : kondisi.status === 'Sampai' ? bahaya('Katanya sudah sampai. Paketnya mana?') : sukses('Masih di jalan, benar.') };
        },
        catatan: function (kondisi) { return [tabel('Pengantaran', ['Pesanan', 'Status', 'Bukti'], [['101', kondisi.status === 'Sampai' ? awas('Sampai') : kondisi.status, kondisi.status === 'Sampai' ? awas('Tidak ada') : 'Belum ada']])]; },
        masalah: { judul: 'Catatan bilang sampai, pembeli bilang belum', isi: 'Anda tidak punya bukti untuk membela siapa pun.' },
        pertanyaan: 'Bukti apa yang membuka tombolnya?',
        pilihan: [
          { id: 'foto-di-lokasi', judul: 'Foto dan lokasi', akibat: 'Bisa dilakukan walaupun penerimanya tidak di rumah. Kekurangannya, lokasi HP bisa meleset dan staf perlu tahu bahwa lokasinya dicatat.', saran: true },
          { id: 'kode-penerima', judul: 'Empat angka dari penerima', akibat: 'Pasti bertemu orangnya. Kekurangannya, pengantaran tertahan kalau penerimanya tidak ada.' },
        ],
        beres: { judul: 'Selesai berarti benar-benar selesai', isi: 'Statusnya hanya berubah kalau pekerjaannya sudah terjadi.' },
        pahami: {
          perumpamaan: 'Mesin cuci tidak mau berputar sebelum pintunya tertutup.',
          istilah: [{ nama: 'langkah wajib', arti: 'Langkah yang dijaga sistem, bukan hanya diingatkan.' }],
          dicatat: 'Bukti, jam, dan orangnya, menempel pada pekerjaan itu.',
          dicek: 'Coba selesaikan satu pengantaran tanpa bukti lewat layar dan langsung ke backend. Keduanya harus ditolak.',
        },
      },
    ],
  };

  globalThis.PlayModel.peta = '../peta.html';
})();
