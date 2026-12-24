// Jalur "Cepat jadi" untuk "Dapur Manis". Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
// Jangan mengganti ID yang sudah pernah diputuskan pengguna.
(function () {
  'use strict';
  var TOKO = {
    "nama": "Dapur Manis",
    "warna": "#8a2f2b",
    "produk": {
      "nama": "Kue Ulang Tahun Cokelat",
      "varian": "diameter 20 cm",
      "harga": 250000,
      "gambar": "🎂"
    },
    "produkLain": [
      {
        "nama": "Nastar 1 toples",
        "harga": 85000,
        "gambar": "🍪"
      },
      {
        "nama": "Brownies Panggang",
        "harga": 95000,
        "gambar": "🍫"
      }
    ],
    "pesanDulu": {
      "maksimalSehari": 20,
      "palingLambat": 1
    }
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

  var DATABASE = (function () {
  // Tahap 4: database. Layar toko berdampingan dengan buku catatannya.
  var HARGA_NAIK = Math.ceil(HARGA * 1.15 / 1000) * 1000;

  function tabelStok(sisa) {
    return {
      judul: 'Stok',
      kolom: ['Barang', 'Sisa'],
      baris: [[LENGKAP, sisa < 0 ? { teks: sisa, bahaya: true } : sisa]],
    };
  }

  globalThis.PlayModel = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    tahap: 'Database',
    berikutnya: { alamat: 'rancang.html', teks: 'Lanjut ke bagian 2', cerita: 'Masih ada satu bagian: membongkar satu nota menjadi catatan toko, lalu melihat petanya.' },
    ceritakan: 'Kenapa stok harus dicek lagi tepat saat pembeli membayar, bukan hanya saat melihat barangnya?',

    belanjaNormal: {
      judul: 'Belanja sampai berhasil',
      cerita: 'Ani ingin membeli satu ' + LENGKAP + '. Anda yang menekan tombolnya. Semua uang di sini pura-pura.',
      awal: { tahap: 'rak', stok: 5, pesanan: [], pembayaran: [] },
      aksi: [
        { jenis: 'lihat', oleh: 'Ani', tombol: 'Lihat ' + NAMA },
        { jenis: 'pesan', oleh: 'Ani', tombol: 'Pesan sekarang' },
        { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar ' + rupiah(HARGA) },
      ],
      jalankan: function (kondisi, aksi) {
        if (aksi.jenis === 'lihat') {
          kondisi.tahap = 'produk';
          kondisi.kabar = 'Ani hanya melihat-lihat, jadi tidak ada catatan yang berubah.';
        } else if (aksi.jenis === 'pesan') {
          kondisi.tahap = 'pesanan';
          kondisi.pesanan.push({ nomor: '101', pembeli: 'Ani', status: 'Menunggu bayar' });
          kondisi.kabar = 'Pesanan 101 dicatat atas nama Ani.';
        } else {
          kondisi.tahap = 'lunas';
          kondisi.pesanan[0].status = 'Lunas';
          kondisi.stok -= 1;
          kondisi.pembayaran.push(['101', rupiah(HARGA)]);
          kondisi.kabar = 'Uang masuk, pesanan lunas, dan stok berkurang satu.';
        }
      },
      hasilWajib: function (kondisi) {
        return kondisi.pesanan.length === 1 && kondisi.pesanan[0].status === 'Lunas' &&
          kondisi.stok === 4 && kondisi.pembayaran.length === 1;
      },
      layar: function (kondisi) {
        if (kondisi.tahap === 'rak') {
          return {
            judul: 'Rak Toko',
            daftar: RAK,
          };
        }
        if (kondisi.tahap === 'produk') {
          return { gambar: FOTO, nama: NAMA, harga: rupiah(HARGA), baris: [['Sisa', kondisi.stok]] };
        }
        var lunas = kondisi.tahap === 'lunas';
        return {
          judul: 'Pesanan 101',
          gambar: FOTO,
          nama: LENGKAP,
          harga: rupiah(HARGA),
          pesan: lunas
            ? { jenis: 'sukses', teks: 'Lunas. Barangnya segera disiapkan.' }
            : { jenis: '', teks: 'Menunggu pembayaran.' },
        };
      },
      catatan: function (kondisi) {
        return [
          tabelStok(kondisi.stok),
          {
            judul: 'Pesanan',
            kolom: ['Nomor', 'Pembeli', 'Status'],
            baris: kondisi.pesanan.map(function (p) { return [p.nomor, p.pembeli, p.status]; }),
          },
          { judul: 'Pembayaran', kolom: ['Pesanan', 'Uang masuk'], baris: kondisi.pembayaran },
        ];
      },
      beres: { judul: 'Belanja berhasil', isi: 'Pesanan Ani lunas dan stok berkurang satu.' },
    },

    kejadian: [
      {
        id: 'stok-terakhir',
        judul: 'Dua orang membeli barang terakhir',
        cerita: LENGKAP + ' tinggal satu. Ani dan Budi membukanya pada waktu yang sama.',
        wajib: true,
        aturan: 'Stok dicek lagi saat membayar dan tidak pernah minus.',
        alasan: 'Toko tidak boleh menerima uang untuk barang yang sudah tidak ada.',
        awal: { stok: 1, status: { Ani: '', Budi: '' }, uang: { Ani: 0, Budi: 0 }, tunggu: [], tawaran: false },
        aksi: [
          { jenis: 'pesan', oleh: 'Ani', tombol: 'Pesan sekarang' },
          { jenis: 'pesan', oleh: 'Budi', tombol: 'Pesan sekarang', petunjuk: 'Budi juga masih melihat sisa 1.' },
          { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar' },
          { jenis: 'bayar', oleh: 'Budi', tombol: 'Bayar', petunjuk: 'Budi menyusul sesaat kemudian.' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          var orang = aksi.oleh;
          if (aksi.jenis === 'pesan') {
            // Stok dicek saat memesan, tetapi belum dikurangi karena belum dibayar.
            if (kondisi.stok < 1) return;
            kondisi.status[orang] = 'Menunggu bayar';
            kondisi.kabar = 'Pesanan ' + orang + ' dicatat. Stok belum berkurang karena belum dibayar.';
            return;
          }
          if (aturanAktif && kondisi.stok < 1) {
            kondisi.status[orang] = 'Batal, stok habis';
            if (pilihan === 'tawarkan-lain') {
              kondisi.tawaran = true;
              kondisi.kabar = 'Stok sudah habis, jadi uang ' + orang + ' tidak ditarik. Layarnya menawarkan barang lain.';
            } else {
              kondisi.tunggu.push([orang, LENGKAP]);
              kondisi.kabar = 'Stok sudah habis, jadi uang ' + orang + ' tidak ditarik. Namanya masuk daftar tunggu.';
            }
            return;
          }
          kondisi.stok -= 1;
          kondisi.uang[orang] += HARGA;
          kondisi.status[orang] = 'Lunas';
          kondisi.kabar = 'Uang ' + orang + ' masuk dan stok berkurang satu.';
        },
        hasilWajib: function (kondisi) {
          return kondisi.stok === 0 && kondisi.uang.Ani + kondisi.uang.Budi === HARGA;
        },
        layar: function (kondisi, orang) {
          var status = kondisi.status[orang];
          if (!status) {
            return { gambar: FOTO, nama: NAMA, harga: rupiah(HARGA), baris: [['Sisa', kondisi.stok]] };
          }
          if (status === 'Batal, stok habis') {
            if (kondisi.tawaran) {
              return {
                judul: 'Barangnya sudah habis',
                pesan: { jenis: '', teks: 'Uang Anda tidak ditarik. Mungkin Anda suka ini:' },
                daftar: [LAIN[LAIN.length - 1]],
              };
            }
            return {
              judul: 'Barangnya sudah habis',
              gambar: FOTO,
              pesan: { jenis: '', teks: 'Uang Anda tidak ditarik. Kami kabari kalau barangnya ada lagi.' },
            };
          }
          return {
            judul: 'Pesanan ' + orang,
            gambar: FOTO,
            nama: LENGKAP,
            harga: rupiah(HARGA),
            pesan: status === 'Lunas'
              ? { jenis: 'sukses', teks: 'Lunas. Barangnya segera disiapkan.' }
              : { jenis: '', teks: 'Menunggu pembayaran.' },
          };
        },
        catatan: function (kondisi) {
          var tabel = [
            tabelStok(kondisi.stok),
            {
              judul: 'Pesanan',
              kolom: ['Pembeli', 'Status', 'Uang masuk'],
              baris: ['Ani', 'Budi'].filter(function (o) { return kondisi.status[o]; }).map(function (o) {
                return [o, kondisi.status[o], rupiah(kondisi.uang[o])];
              }),
            },
          ];
          if (kondisi.tunggu.length) {
            tabel.push({ judul: 'Daftar tunggu', kolom: ['Pembeli', 'Menunggu'], baris: kondisi.tunggu });
          }
          return tabel;
        },
        masalah: { judul: 'Satu barang terjual ke dua orang', isi: 'Ani dan Budi sama-sama sudah membayar, padahal barangnya cuma satu. Stoknya jadi minus.' },
        pertanyaan: 'Apa yang dilihat pembeli yang kehabisan?',
        pilihan: [
          {
            id: 'kabari',
            judul: 'Kabari kalau ada lagi',
            akibat: 'Pembeli masuk daftar tunggu dan bisa kembali nanti. Kekurangannya, hari ini tidak ada penjualan, dan Anda perlu mengisi stok lagi supaya kabarnya terkirim.',
            saran: true,
          },
          {
            id: 'tawarkan-lain',
            judul: 'Tawarkan barang lain',
            akibat: 'Pembeli mungkin langsung membeli barang lain. Kekurangannya, Anda tidak tahu siapa yang masih menunggu barang ini, dan tawarannya bisa tidak cocok.',
          },
        ],
        beres: { judul: 'Satu barang, satu pembeli', isi: 'Ani mendapat barangnya. Uang Budi tidak ditarik dan stok berhenti di 0.' },
        pahami: {
          perumpamaan: 'Dua orang memegang barang terakhir di toko. Yang lebih dulu selesai di kasir yang membawanya pulang.',
          istilah: [
            { nama: 'database', arti: 'Buku catatan toko di komputer. Isinya stok, pesanan, dan pembayaran.' },
            { nama: 'backend', arti: 'Petugas di balik layar yang mengecek aturan sebelum mengubah catatan.' },
            { nama: 'rebutan stok (race condition)', arti: 'Dua orang mengubah catatan yang sama hampir bersamaan, sehingga hasilnya bisa salah.' },
          ],
          dicatat: 'Sisa stok untuk setiap barang dan ukurannya, dan status setiap pesanan.',
          dicek: 'Apakah stok masih ada, tepat sebelum uang ditarik. Pengecekan dan pengurangan stok dilakukan sekaligus, supaya tidak ada yang menyela.',
        },
      },

      {
        id: 'bayar-dua-kali',
        judul: 'Tombol bayar ditekan dua kali',
        cerita: 'Ani membayar pesanan 101, tetapi internetnya lambat. Layarnya belum berubah, jadi tombolnya ditekan lagi.',
        wajib: true,
        aturan: 'Satu pesanan hanya bisa dibayar sekali.',
        alasan: 'Uang pembeli tidak boleh ditarik dua kali untuk satu pesanan.',
        awal: { tekanan: 0, status: 'Menunggu bayar', pembayaran: [] },
        aksi: [
          { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar ' + rupiah(HARGA) },
          { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar ' + rupiah(HARGA), petunjuk: 'Layar Ani masih memuat dan ia tidak sabar.' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          kondisi.tekanan += 1;
          if (aturanAktif && kondisi.status === 'Lunas') {
            kondisi.kabar = 'Pesanan 101 sudah lunas, jadi uang tidak ditarik lagi.';
            return;
          }
          kondisi.status = 'Lunas';
          kondisi.pembayaran.push(HARGA);
          kondisi.kabar = kondisi.pembayaran.length > 1
            ? 'Uang Ani ditarik lagi untuk pesanan yang sama.'
            : 'Uang Ani ditarik, tetapi kabarnya belum sampai ke layarnya.';
        },
        hasilWajib: function (kondisi) {
          return kondisi.status === 'Lunas' && kondisi.pembayaran.length === 1;
        },
        layar: function (kondisi) {
          var total = kondisi.pembayaran.reduce(function (a, b) { return a + b; }, 0);
          var data = { judul: 'Pesanan 101', gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA) };
          if (kondisi.tekanan === 0) data.pesan = { jenis: '', teks: 'Menunggu pembayaran.' };
          else if (kondisi.tekanan === 1) data.pesan = { jenis: '', teks: 'Memuat, mohon tunggu.' };
          else {
            data.baris = [['Uang ditarik', rupiah(total)]];
            data.pesan = total > HARGA
              ? { jenis: 'bahaya', teks: 'Uang Anda ditarik dua kali.' }
              : { jenis: 'sukses', teks: 'Lunas. Pesanan ini sudah dibayar.' };
          }
          return data;
        },
        catatan: function (kondisi) {
          return [
            { judul: 'Pesanan', kolom: ['Nomor', 'Pembeli', 'Status'], baris: [['101', 'Ani', kondisi.status]] },
            {
              judul: 'Pembayaran',
              kolom: ['Pesanan', 'Uang masuk'],
              baris: kondisi.pembayaran.map(function (uang, i) {
                return ['101', i > 0 ? { teks: rupiah(uang), bahaya: true } : rupiah(uang)];
              }),
            },
          ];
        },
        masalah: { judul: 'Ani membayar dua kali', isi: 'Uangnya ditarik ' + rupiah(HARGA * 2) + ' untuk pesanan seharga ' + rupiah(HARGA) + '.' },
        beres: { judul: 'Uang ditarik sekali', isi: 'Tekanan kedua hanya menampilkan bahwa pesanan sudah lunas.' },
        pahami: {
          perumpamaan: 'Tombol lift ditekan berkali-kali, liftnya tetap datang satu kali.',
          istilah: [{ nama: 'idempoten', arti: 'Perintah yang sama boleh diulang, tetapi hasilnya tetap satu kali.' }],
          dicatat: 'Setiap pembayaran menyebut nomor pesanannya, dan satu pesanan hanya boleh punya satu pembayaran.',
          dicek: 'Apakah pesanan itu sudah dibayar, sebelum menarik uang.',
        },
      },

      {
        id: 'bayar-setelah-batal',
        judul: 'Pembayaran masuk setelah pesanan dibatalkan',
        cerita: 'Ani sudah membayar, tetapi kabar dari bank terlambat. Ia mengira gagal, lalu membatalkan pesanannya.',
        aturan: 'Uang untuk pesanan yang sudah batal tidak boleh dibiarkan tanpa kejelasan.',
        alasan: 'Kabar dari bank bisa datang terlambat, jadi toko harus tahu apa yang dilakukan.',
        awal: { stok: 5, status: 'Menunggu bayar', uang: 'Belum ada', dikirimBank: false },
        aksi: [
          { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar ' + rupiah(HARGA) },
          { jenis: 'batal', oleh: 'Ani', tombol: 'Batalkan pesanan', petunjuk: 'Ani menunggu lama tanpa kabar.' },
          { jenis: 'kabar', oleh: 'Bank', tombol: 'Kirim kabar ke toko', petunjuk: 'Bank baru selesai memproses uangnya.' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'bayar') {
            kondisi.status = 'Menunggu kabar bank';
            kondisi.stok -= 1;
            kondisi.kabar = 'Satu barang disisihkan untuk Ani. Toko menunggu kabar dari bank.';
            return;
          }
          if (aksi.jenis === 'batal') {
            kondisi.status = 'Batal';
            kondisi.stok += 1;
            kondisi.kabar = 'Pesanan batal dan barangnya kembali ke rak.';
            return;
          }
          kondisi.dikirimBank = true;
          if (!aturanAktif) {
            kondisi.uang = 'Masuk';
            kondisi.kabar = 'Uang masuk ke toko, tetapi pesanannya sudah batal. Tidak ada yang mengurusnya.';
            return;
          }
          if (pilihan === 'hidupkan-lagi' && kondisi.stok > 0) {
            kondisi.uang = 'Masuk';
            kondisi.status = 'Lunas';
            kondisi.stok -= 1;
            kondisi.kabar = 'Stok masih ada, jadi pesanan Ani dihidupkan lagi dan menjadi lunas.';
            return;
          }
          kondisi.uang = 'Dikembalikan';
          kondisi.kabar = 'Pesanannya sudah batal, jadi uang Ani dikembalikan.';
        },
        hasilWajib: function (kondisi) {
          return (kondisi.status === 'Batal' && kondisi.uang === 'Dikembalikan' && kondisi.stok === 5) ||
            (kondisi.status === 'Lunas' && kondisi.uang === 'Masuk' && kondisi.stok === 4);
        },
        layar: function (kondisi, orang) {
          if (orang === 'Bank') {
            return {
              judul: 'Pembayaran dari Ani',
              gambar: '🏦',
              baris: [['Untuk pesanan', '101'], ['Jumlah', rupiah(HARGA)]],
              pesan: kondisi.dikirimBank
                ? { jenis: 'sukses', teks: 'Kabar sudah dikirim ke toko.' }
                : { jenis: '', teks: kondisi.status === 'Menunggu bayar' ? 'Belum ada pembayaran.' : 'Sedang diproses.' },
            };
          }
          var pesan = { jenis: '', teks: 'Menunggu pembayaran.' };
          if (kondisi.status === 'Menunggu kabar bank') pesan.teks = 'Pembayaran sedang dicek.';
          if (kondisi.status === 'Batal') pesan.teks = 'Pesanan dibatalkan.';
          if (kondisi.status === 'Batal' && kondisi.uang === 'Masuk') pesan = { jenis: 'bahaya', teks: 'Pesanan dibatalkan, padahal uang Anda sudah terpotong.' };
          if (kondisi.uang === 'Dikembalikan') pesan = { jenis: 'sukses', teks: 'Pesanan dibatalkan dan uang Anda dikembalikan.' };
          if (kondisi.status === 'Lunas') pesan = { jenis: 'sukses', teks: 'Pembayaran diterima. Pesanan Anda aktif lagi dan sudah lunas.' };
          return { judul: 'Pesanan 101', gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA), pesan: pesan };
        },
        catatan: function (kondisi) {
          var menggantung = kondisi.status === 'Batal' && kondisi.uang === 'Masuk';
          return [
            tabelStok(kondisi.stok),
            { judul: 'Pesanan', kolom: ['Nomor', 'Pembeli', 'Status'], baris: [['101', 'Ani', kondisi.status]] },
            {
              judul: 'Pembayaran',
              kolom: ['Pesanan', 'Jumlah', 'Uangnya'],
              baris: kondisi.uang === 'Belum ada' ? [] : [['101', rupiah(HARGA), menggantung ? { teks: kondisi.uang, bahaya: true } : kondisi.uang]],
            },
          ];
        },
        masalah: { judul: 'Uang masuk, barangnya tidak ada', isi: 'Ani sudah membayar, tetapi pesanannya batal dan uangnya tidak dikembalikan.' },
        pertanyaan: 'Apa yang dilakukan toko dengan uang Ani?',
        pilihan: [
          {
            id: 'kembalikan-uang',
            judul: 'Uang dikembalikan',
            akibat: 'Pesanan tetap batal, sesuai keinginan Ani. Kekurangannya, Anda kehilangan penjualan, uangnya bisa butuh beberapa hari untuk kembali, dan mungkin ada biaya.',
            saran: true,
          },
          {
            id: 'hidupkan-lagi',
            judul: 'Pesanan dihidupkan lagi kalau stok masih ada',
            akibat: 'Penjualan tetap jadi. Kalau stoknya habis, uang tetap dikembalikan. Kekurangannya, Ani bisa menerima barang yang sudah ia batalkan atau terlanjur ia beli di tempat lain.',
          },
        ],
        beres: { judul: 'Uang Ani jelas nasibnya', isi: 'Status pesanan dan uangnya sekarang cocok. Tidak ada uang yang menggantung.' },
        pahami: {
          perumpamaan: 'Anda membatalkan pesanan makanan, lalu uang transfernya baru sampai. Warungnya harus mengembalikan uang itu atau tetap mengirim makanannya, bukan diam saja.',
          istilah: [
            { nama: 'webhook', arti: 'Kabar otomatis dari layanan pembayaran ke toko, misalnya "uang sudah masuk". Kabar ini bisa terlambat.' },
            { nama: 'refund', arti: 'Mengembalikan uang ke pembeli.' },
          ],
          dicatat: 'Status pesanan dan status uangnya dicatat terpisah, karena keduanya bisa berubah pada waktu berbeda.',
          dicek: 'Status pesanan saat kabar dari bank tiba. Kalau sudah batal, jalankan pilihan toko.',
        },
      },

      {
        id: 'harga-berubah',
        judul: 'Harga naik sebelum pesanan dibayar',
        cerita: 'Ani memesan ' + NAMA + ' seharga ' + rupiah(HARGA) + ', tetapi belum membayar. Lalu penjual menaikkan harganya.',
        aturan: 'Pembeli hanya membayar harga yang sudah ia setujui.',
        alasan: 'Uang yang ditarik harus sama dengan harga yang dilihat pembeli.',
        awal: { harga: HARGA, status: '', disetujui: 0, ditarik: 0, perluSetuju: false },
        aksi: [
          { jenis: 'pesan', oleh: 'Ani', tombol: 'Pesan sekarang' },
          { jenis: 'ubah', oleh: 'Penjual', tombol: 'Ubah harga ke ' + rupiah(HARGA_NAIK), petunjuk: 'Harga bahannya sedang naik.' },
          { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar', petunjuk: 'Layar Ani masih menampilkan harga lama.' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'pesan') {
            kondisi.status = 'Menunggu bayar';
            kondisi.disetujui = kondisi.harga;
            kondisi.kabar = 'Ani memesan setelah melihat harga ' + rupiah(kondisi.harga) + '.';
            return;
          }
          if (aksi.jenis === 'ubah') {
            kondisi.harga = HARGA_NAIK;
            kondisi.kabar = 'Harga di daftar produk sekarang ' + rupiah(HARGA_NAIK) + '.';
            return;
          }
          if (aturanAktif && pilihan === 'minta-setuju' && kondisi.harga !== kondisi.disetujui) {
            kondisi.perluSetuju = true;
            kondisi.status = 'Menunggu persetujuan harga';
            kondisi.kabar = 'Harganya sudah berubah, jadi uang belum ditarik. Ani ditanya dulu.';
            return;
          }
          // Tanpa aturan, toko memakai harga di daftar produk saat ini.
          kondisi.ditarik = aturanAktif ? kondisi.disetujui : kondisi.harga;
          kondisi.status = 'Lunas';
          kondisi.kabar = 'Uang Ani ditarik ' + rupiah(kondisi.ditarik) + '.';
        },
        hasilWajib: function (kondisi) {
          return kondisi.status === 'Lunas' ? kondisi.ditarik === kondisi.disetujui : kondisi.perluSetuju && kondisi.ditarik === 0;
        },
        layar: function (kondisi, orang) {
          if (orang === 'Penjual') {
            return { judul: 'Atur produk', gambar: FOTO, nama: NAMA, harga: rupiah(kondisi.harga) };
          }
          if (!kondisi.status) {
            return { gambar: FOTO, nama: NAMA, harga: rupiah(kondisi.harga) };
          }
          var data = { judul: 'Pesanan 101', gambar: FOTO, nama: LENGKAP, harga: rupiah(kondisi.disetujui) };
          if (kondisi.perluSetuju) {
            data.pesan = { jenis: '', teks: 'Harganya sekarang ' + rupiah(kondisi.harga) + '. Uang Anda belum ditarik. Setuju dengan harga baru?' };
          } else if (kondisi.status === 'Lunas') {
            data.baris = [['Uang ditarik', rupiah(kondisi.ditarik)]];
            data.pesan = kondisi.ditarik === kondisi.disetujui
              ? { jenis: 'sukses', teks: 'Lunas. Barangnya segera disiapkan.' }
              : { jenis: 'bahaya', teks: 'Uang yang ditarik lebih besar dari harga yang Anda lihat.' };
          } else data.pesan = { jenis: '', teks: 'Menunggu pembayaran.' };
          return data;
        },
        catatan: function (kondisi) {
          return [
            { judul: 'Produk', kolom: ['Barang', 'Harga sekarang'], baris: [[NAMA, rupiah(kondisi.harga)]] },
            {
              judul: 'Pesanan',
              kolom: ['Nomor', 'Harga disetujui', 'Status'],
              baris: kondisi.status ? [['101', rupiah(kondisi.disetujui), kondisi.status]] : [],
            },
            {
              judul: 'Pembayaran',
              kolom: ['Pesanan', 'Uang masuk'],
              baris: kondisi.ditarik ? [['101', { teks: rupiah(kondisi.ditarik), bahaya: kondisi.ditarik !== kondisi.disetujui }]] : [],
            },
          ];
        },
        masalah: { judul: 'Ani membayar lebih mahal', isi: 'Ani setuju ' + rupiah(HARGA) + ', tetapi uangnya ditarik ' + rupiah(HARGA_NAIK) + ' tanpa pemberitahuan.' },
        pertanyaan: 'Harga mana yang dipakai untuk pesanan yang belum dibayar?',
        pilihan: [
          {
            id: 'kunci-harga',
            judul: 'Harga dikunci saat pesanan dibuat',
            akibat: 'Pembeli membayar sesuai yang ia lihat, tanpa kejutan. Kekurangannya, untuk pesanan yang sudah dibuat Anda tetap menerima harga lama.',
            saran: true,
          },
          {
            id: 'minta-setuju',
            judul: 'Pakai harga baru kalau pembeli setuju',
            akibat: 'Anda bisa mendapat harga baru. Kekurangannya, ada langkah tambahan saat membayar dan pembeli bisa kecewa lalu batal membeli.',
          },
        ],
        beres: { judul: 'Tidak ada harga kejutan', isi: 'Uang Ani tidak ditarik melebihi harga yang ia setujui.' },
        pahami: {
          perumpamaan: 'Anda sudah menerima nota ' + rupiah(HARGA) + '. Kalau label di rak diganti, angka di nota Anda tidak ikut berubah diam-diam.',
          istilah: [{ nama: 'salinan harga (snapshot)', arti: 'Harga disalin ke pesanan saat dibuat, seperti angka di nota.' }],
          dicatat: 'Harga produk sekarang dan harga di pesanan dicatat terpisah.',
          dicek: 'Apakah jumlah yang akan ditarik sama dengan harga yang disetujui pembeli.',
        },
      },

      {
        id: 'produk-dihapus',
        judul: 'Produk dihapus padahal sudah dipesan',
        cerita: 'Ani sudah membayar ' + NAMA + '. Sebelum dikirim, penjual menghapus produk itu dari toko.',
        aturan: 'Produk yang dihapus hilang dari toko, tetapi isi pesanan lama tetap tersimpan.',
        alasan: 'Pembeli dan penjual tetap perlu tahu apa yang sudah dibeli.',
        awal: { produk: 'Dijual', namaDiPesanan: LENGKAP, status: 'Menunggu bayar', uang: 'Belum ada', dibuka: false },
        aksi: [
          { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar ' + rupiah(HARGA) },
          { jenis: 'hapus', oleh: 'Penjual', tombol: 'Hapus produk', petunjuk: 'Penjual tidak ingin menjual barang ini lagi.' },
          { jenis: 'buka', oleh: 'Ani', tombol: 'Buka pesanan saya', petunjuk: 'Ani ingin mengecek barangnya.' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'bayar') {
            kondisi.status = 'Lunas';
            kondisi.uang = 'Masuk';
            kondisi.kabar = 'Pesanan Ani lunas dan menunggu dikirim.';
            return;
          }
          if (aksi.jenis === 'buka') {
            kondisi.dibuka = true;
            kondisi.kabar = kondisi.namaDiPesanan
              ? 'Ani membuka pesanannya dan isinya masih lengkap.'
              : 'Ani membuka pesanannya, tetapi nama barangnya sudah tidak ada.';
            return;
          }
          if (!aturanAktif) {
            // Pesanan hanya menunjuk ke produk, jadi isinya ikut hilang.
            kondisi.produk = '';
            kondisi.namaDiPesanan = '';
            kondisi.kabar = 'Catatan produk dibuang. Pesanan Ani kehilangan nama barangnya.';
            return;
          }
          kondisi.produk = 'Disembunyikan';
          if (pilihan === 'batalkan') {
            kondisi.status = 'Batal';
            kondisi.uang = 'Dikembalikan';
            kondisi.kabar = 'Produk disembunyikan. Pesanan Ani dibatalkan dan uangnya dikembalikan.';
          } else {
            kondisi.kabar = 'Produk disembunyikan dari toko. Pesanan Ani tetap harus dikirim.';
          }
        },
        hasilWajib: function (kondisi) {
          return kondisi.produk === 'Disembunyikan' && kondisi.namaDiPesanan !== '' &&
            ((kondisi.status === 'Lunas' && kondisi.uang === 'Masuk') ||
             (kondisi.status === 'Batal' && kondisi.uang === 'Dikembalikan'));
        },
        layar: function (kondisi, orang) {
          if (orang === 'Penjual') {
            return kondisi.produk === 'Dijual'
              ? { judul: 'Atur produk', gambar: FOTO, nama: NAMA, harga: rupiah(HARGA) }
              : { judul: 'Atur produk', pesan: { jenis: '', teks: NAMA + ' sudah tidak dijual.' } };
          }
          if (kondisi.dibuka && !kondisi.namaDiPesanan) {
            return { judul: 'Pesanan 101', gambar: '❔', nama: 'Produk tidak ditemukan', pesan: { jenis: 'bahaya', teks: 'Lunas, tetapi isi pesanannya hilang.' } };
          }
          var pesan = { jenis: '', teks: 'Menunggu pembayaran.' };
          if (kondisi.uang !== 'Belum ada') pesan = { jenis: 'sukses', teks: 'Lunas. Menunggu dikirim.' };
          if (kondisi.dibuka && kondisi.status === 'Batal') pesan = { jenis: '', teks: 'Maaf, barang ini tidak dijual lagi. Uang Anda dikembalikan.' };
          return { judul: 'Pesanan 101', gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA), pesan: pesan };
        },
        catatan: function (kondisi) {
          return [
            { judul: 'Produk', kolom: ['Barang', 'Status'], baris: kondisi.produk ? [[NAMA, kondisi.produk]] : [] },
            {
              judul: 'Pesanan',
              kolom: ['Nomor', 'Isi', 'Status', 'Uang'],
              baris: [['101', kondisi.namaDiPesanan || { teks: 'Tidak ditemukan', bahaya: true }, kondisi.status, kondisi.uang]],
            },
          ];
        },
        masalah: { judul: 'Isi pesanan ikut hilang', isi: 'Ani sudah membayar, tetapi tidak ada lagi catatan barang apa yang harus dikirim.' },
        pertanyaan: 'Bagaimana nasib pesanan yang sudah dibayar?',
        pilihan: [
          {
            id: 'tetap-kirim',
            judul: 'Pesanan lama tetap dikirim',
            akibat: 'Pembeli tetap mendapat barangnya. Kekurangannya, Anda masih harus menyiapkan dan mengirim barang yang sudah tidak dijual.',
            saran: true,
          },
          {
            id: 'batalkan',
            judul: 'Pesanan dibatalkan dan uang dikembalikan',
            akibat: 'Cocok kalau barangnya rusak atau tidak ada. Kekurangannya, pembeli kecewa, penjualan hilang, dan mungkin ada biaya pengembalian.',
          },
        ],
        beres: { judul: 'Isi pesanan tetap ada', isi: 'Produknya hilang dari toko, tetapi pesanan Ani tetap lengkap dan nasibnya jelas.' },
        pahami: {
          perumpamaan: 'Barang diturunkan dari rak, tetapi nota pembelinya tidak ikut dibuang.',
          istilah: [{ nama: 'hapus halus (soft delete)', arti: 'Produk ditandai tidak dijual dan disembunyikan, bukan benar-benar dibuang.' }],
          dicatat: 'Tanda bahwa produk tidak dijual lagi. Nama, ukuran atau variannya, dan harganya juga disalin ke pesanan.',
          dicek: 'Produk yang disembunyikan tidak bisa dipesan lagi, dan pesanan yang sudah dibayar mengikuti pilihan toko.',
        },
      },

      {
        id: 'pesanan-orang-lain',
        judul: 'Budi mencoba membuka pesanan Ani',
        cerita: 'Pesanan Ani bernomor 101 dan pesanan Budi bernomor 102. Budi mengganti nomor di alamat halamannya.',
        wajib: true,
        aturan: 'Pesanan hanya bisa dibuka oleh yang berhak, yaitu pembelinya dan penjual.',
        alasan: 'Di dalam pesanan ada nama dan alamat rumah pembeli.',
        awal: { layar: { Ani: '', Budi: '' }, akses: [] },
        aksi: [
          { jenis: 'buka', nomor: '101', oleh: 'Ani', tombol: 'Buka pesanan 101' },
          { jenis: 'buka', nomor: '102', oleh: 'Budi', tombol: 'Buka pesanan 102' },
          { jenis: 'buka', nomor: '101', oleh: 'Budi', tombol: 'Ganti nomor 102 jadi 101', petunjuk: 'Budi penasaran dengan nomor lain.' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          var pemilik = aksi.nomor === '101' ? 'Ani' : 'Budi';
          var boleh = !aturanAktif || pemilik === aksi.oleh;
          kondisi.layar[aksi.oleh] = boleh ? aksi.nomor : 'ditolak';
          kondisi.akses.push({ oleh: aksi.oleh, nomor: aksi.nomor, pemilik: pemilik, boleh: boleh });
          kondisi.kabar = !boleh
            ? 'Pesanan 101 bukan milik ' + aksi.oleh + ', jadi tidak dibuka.'
            : aksi.oleh + ' membuka pesanan ' + aksi.nomor + (pemilik === aksi.oleh ? ', miliknya sendiri.' : ', padahal itu milik ' + pemilik + '.');
        },
        hasilWajib: function (kondisi) {
          return kondisi.akses.every(function (a) { return a.boleh === (a.oleh === a.pemilik); });
        },
        layar: function (kondisi, orang) {
          var isi = kondisi.layar[orang];
          if (!isi) return { judul: 'Akun ' + orang, pesan: { jenis: '', teks: 'Ada satu pesanan.' } };
          if (isi === 'ditolak') return { judul: 'Pesanan tidak ditemukan', gambar: '🔒', pesan: { jenis: '', teks: 'Anda hanya bisa membuka pesanan Anda sendiri.' } };
          var milikAni = isi === '101';
          var data = {
            judul: 'Pesanan ' + isi,
            gambar: milikAni ? FOTO : LAIN[0].gambar,
            nama: milikAni ? LENGKAP : LAIN[0].nama,
            baris: [['Nama', milikAni ? 'Ani' : 'Budi'], ['Alamat', milikAni ? 'Jl. Contoh 1' : 'Jl. Contoh 2']],
          };
          if (milikAni && orang === 'Budi') data.pesan = { jenis: 'bahaya', teks: 'Budi bisa melihat alamat rumah Ani.' };
          return data;
        },
        catatan: function (kondisi) {
          return [
            { judul: 'Pesanan', kolom: ['Nomor', 'Pemilik'], baris: [['101', 'Ani'], ['102', 'Budi']] },
            {
              judul: 'Yang mencoba membuka',
              kolom: ['Siapa', 'Pesanan', 'Hasil'],
              baris: kondisi.akses.map(function (a) {
                return [a.oleh, a.nomor, { teks: a.boleh ? 'Terbuka' : 'Ditolak', bahaya: a.boleh && a.oleh !== a.pemilik }];
              }),
            },
          ];
        },
        masalah: { judul: 'Alamat Ani terlihat oleh Budi', isi: 'Cukup mengganti satu nomor, Budi bisa membaca data pribadi orang lain.' },
        beres: { judul: 'Pesanan Ani tetap tertutup', isi: 'Ani dan Budi bisa membuka pesanan masing-masing, tetapi tidak bisa saling mengintip.' },
        pahami: {
          perumpamaan: 'Tahu nomor kamar hotel orang lain tidak berarti kunci Anda bisa membuka kamarnya.',
          istilah: [
            { nama: 'autentikasi', arti: 'Memastikan siapa Anda, biasanya dengan masuk ke akun.' },
            { nama: 'otorisasi', arti: 'Memastikan apa yang boleh Anda buka setelah masuk.' },
          ],
          dicatat: 'Setiap pesanan menyimpan siapa pemiliknya.',
          dicek: 'Apakah orang yang membuka adalah pemilik pesanan atau penjual. Ini dicek setiap kali halaman dibuka.',
        },
      },

      {
        id: 'katalog-membesar',
        judul: 'Barangnya bertambah dari 20 menjadi 20.000',
        cerita: 'Toko Anda berkembang. Dulu pencarian terasa cepat karena barangnya sedikit.',
        aturan: 'Pencarian tidak membaca seluruh catatan dari awal sampai akhir.',
        alasan: 'Toko harus tetap cepat walaupun barangnya bertambah banyak.',
        awal: { barang: 20, dibaca: 0, dicari: false, dikirim: 0 },
        aksi: [
          { jenis: 'tambah', oleh: 'Penjual', tombol: 'Tambah sampai 20.000 barang' },
          { jenis: 'cari', oleh: 'Ani', tombol: 'Cari ' + NAMA },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'tambah') {
            kondisi.barang = 20000;
            kondisi.kabar = 'Sekarang ada 20.000 barang di catatan.';
            return;
          }
          kondisi.dicari = true;
          kondisi.dibaca = aturanAktif ? 24 : kondisi.barang;
          kondisi.dikirim = kondisi.dibaca;
          kondisi.kabar = !aturanAktif
            ? 'Database membaca 20.000 baris satu per satu, lalu mengirim semuanya ke HP Ani.'
            : 'Database membuka daftar isinya, lalu langsung ke barang yang cocok. Yang diambil hanya 24, sisanya ' +
              (pilihan === 'nomor-halaman' ? 'ada di halaman 2 dan seterusnya.' : 'menyusul kalau Ani menekan Muat lagi.');
        },
        hasilWajib: function (kondisi) { return kondisi.barang === 20000 && kondisi.dicari && kondisi.dibaca <= 100; },
        layar: function (kondisi, orang) {
          if (orang === 'Penjual') return { judul: 'Atur produk', gambar: '🗂️', baris: [['Jumlah barang', kondisi.barang === 20 ? '20' : '20.000']] };
          if (!kondisi.dicari) return { judul: 'Cari barang', gambar: '🔎' };
          var batang = [{ nama: 'Baris yang dibaca', isi: kondisi.dibaca, batas: 100 }];
          return kondisi.dibaca > 100
            ? { judul: 'Mencari', gambar: '⏳', batang: batang, pesan: bahaya('Hasilnya belum muncul juga.') }
            : { judul: 'Hasil pencarian', daftar: RAK.slice(0, 1), batang: batang, pesan: sukses('Hasilnya langsung muncul.') };
        },
        catatan: function (kondisi) {
          return [
            tabel('Produk', ['Jumlah barang'], [[kondisi.barang === 20 ? '20' : '20.000']]),
            tabel('Cara mencarinya', ['Baris dibaca', 'Dikirim ke HP'], kondisi.dicari ? [[kondisi.dibaca > 100 ? awas('20.000') : kondisi.dibaca, kondisi.dikirim > 100 ? '20.000 barang' : kondisi.dikirim + ' barang']] : []),
          ];
        },
        masalah: { judul: 'Pencarian jadi sangat lambat', isi: 'Tidak ada kode yang rusak. Catatannya saja yang bertambah besar.' },
        pertanyaan: 'Bagaimana pembeli melihat barang berikutnya?',
        pilihan: [
          { id: 'muat-lagi', judul: 'Tombol "Muat lagi"', akibat: 'Enak di HP dan ringan untuk database. Kekurangannya, pembeli sulit kembali ke barang yang tadi ada jauh di bawah.', saran: true },
          { id: 'nomor-halaman', judul: 'Halaman 1, 2, 3', akibat: 'Mudah kembali ke posisi tertentu. Kekurangannya, lebih banyak ketukan di HP, dan halaman yang sangat jauh lebih berat dibaca.' },
        ],
        beres: { judul: 'Tetap cepat dengan 20.000 barang', isi: 'Database hanya membaca yang perlu dan mengirim sebagian dulu.' },
        pahami: {
          perumpamaan: 'Mencari kata di kamus. Anda melihat huruf depannya, bukan membaca dari halaman pertama.',
          istilah: [
            { nama: 'indeks', arti: 'Daftar isi untuk database. Pencarian jadi cepat, tetapi setiap indeks perlu tempat dan sedikit memperlambat penyimpanan.' },
            { nama: 'scalable', arti: 'Tetap bekerja baik saat data dan pembelinya bertambah.' },
          ],
          dicatat: 'Daftar isi untuk hal yang sering dicari: nama barang, pemilik pesanan, dan status pesanan.',
          dicek: 'Isi database percobaan dengan 20.000 barang, lalu ukur lama pencariannya.',
        },
      },

      {
        id: 'kolom-baru',
        judul: 'Toko sudah berjalan, lalu perlu catatan baru',
        cerita: 'Penjual ingin mencatat warna barang. Padahal sudah ada pesanan lama yang tidak punya catatan warna.',
        aturan: 'Perubahan database ditambahkan pelan-pelan tanpa membuang data lama.',
        alasan: 'Pesanan lama adalah bukti pembelian. Tidak boleh hilang karena ada fitur baru.',
        awal: { kolomWarna: false, pesanan: [['101', LENGKAP]], warna: '', dibuka: false, bentuk: 'Bentuk 1' },
        aksi: [
          { jenis: 'ubah', oleh: 'Penjual', tombol: 'Tambah catatan warna' },
          { jenis: 'buka', oleh: 'Ani', tombol: 'Buka pesanan lama' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'ubah') {
            kondisi.kolomWarna = true;
            if (!aturanAktif) {
              kondisi.pesanan = [];
              kondisi.bentuk = 'Dibuat ulang dari kosong';
              kondisi.kabar = 'Catatan pesanan dibuat ulang supaya punya warna. Isinya yang lama ikut terbuang.';
              return;
            }
            kondisi.bentuk = 'Bentuk 2, bentuk 1 masih bisa dipulihkan';
            kondisi.warna = pilihan === 'isi-otomatis' ? 'Tanpa keterangan' : '';
            kondisi.kabar = 'Data dicadangkan dulu, lalu kolom warna ditambahkan di samping. Pesanan lama tidak dibuang.';
            return;
          }
          kondisi.dibuka = true;
          kondisi.kabar = kondisi.pesanan.length ? 'Pesanan lama Ani masih lengkap.' : 'Pesanan lama Ani tidak ditemukan.';
        },
        hasilWajib: function (kondisi) { return kondisi.kolomWarna && kondisi.pesanan.length === 1; },
        layar: function (kondisi, orang) {
          if (orang === 'Penjual') return { judul: 'Atur produk', gambar: FOTO, nama: NAMA, baris: kondisi.kolomWarna ? [['Warna', 'Biru']] : [] };
          if (!kondisi.dibuka) return { judul: 'Pesanan saya', gambar: '🧾' };
          return kondisi.pesanan.length
            ? { judul: 'Pesanan 101', gambar: FOTO, nama: LENGKAP, baris: kondisi.warna ? [['Warna', kondisi.warna]] : [], pesan: sukses('Pesanan lama tetap lengkap.') }
            : { judul: 'Pesanan 101', gambar: '❔', pesan: bahaya('Pesanan tidak ditemukan.') };
        },
        catatan: function (kondisi) {
          return [
            tabel('Pesanan', kondisi.kolomWarna ? ['Nomor', 'Barang', 'Warna'] : ['Nomor', 'Barang'], kondisi.pesanan.map(function (p) {
              return kondisi.kolomWarna ? p.concat(kondisi.warna || 'Kosong') : p;
            })),
            tabel('Bentuk catatan', ['Yang dipakai'], [[kondisi.bentuk]]),
          ];
        },
        masalah: { judul: 'Riwayat pesanan ikut hilang', isi: 'Hanya karena menambah satu catatan, semua pesanan lama lenyap.' },
        pertanyaan: 'Pesanan lama yang tidak punya warna ditulis apa?',
        pilihan: [
          { id: 'biarkan-kosong', judul: 'Dibiarkan kosong', akibat: 'Paling jujur, karena memang tidak pernah dicatat. Kekurangannya, layar harus siap menampilkan data yang kosong.', saran: true },
          { id: 'isi-otomatis', judul: 'Diisi "Tanpa keterangan"', akibat: 'Tampilannya selalu terisi. Kekurangannya, Anda tidak bisa membedakan yang lupa diisi dengan yang memang data lama.' },
        ],
        beres: { judul: 'Fitur baru masuk, data lama aman', isi: 'Warna bisa dicatat mulai sekarang dan pesanan lama tetap ada.' },
        pahami: {
          perumpamaan: 'Menambah satu kolom di buku kas. Anda tidak menyobek halaman yang lama.',
          istilah: [{ nama: 'migrasi database', arti: 'Langkah kecil untuk mengubah bentuk catatan. Setiap langkah disimpan sebagai file, berurutan, dan bisa diulang di server lain.' }],
          dicatat: 'Setiap perubahan bentuk database ditulis sebagai satu file migrasi, bukan diubah langsung.',
          dicek: 'Jalankan migrasi pada salinan database yang sudah berisi pesanan. Jumlah pesanannya harus tetap sama.',
        },
      },
    ],
  };

  // Toko pesan dulu: yang diperebutkan bukan barang di rak, tetapi jatah pesanan untuk satu tanggal.
  var JATAH = TOKO.pesanDulu.maksimalSehari;
  var LAMBAT = TOKO.pesanDulu.palingLambat;
  tabelStok = function (sisa) {
    return { judul: 'Jatah pesanan', kolom: ['Tanggal', 'Sisa'], baris: [['Sabtu', sisa < 0 ? awas(sisa) : sisa]] };
  };

  (function () {
    var M = globalThis.PlayModel;
    M.ceritakan = 'Kenapa jatah hari Sabtu harus dicek lagi tepat saat pembeli membayar, bukan hanya saat tanggalnya dipilih?';

    M.belanjaNormal = {
      judul: 'Memesan sampai berhasil',
      cerita: 'Ani ingin memesan ' + LENGKAP + ' untuk hari Sabtu. Anda yang menekan tombolnya. Semua uang di sini pura-pura.',
      awal: { tahap: 'rak', stok: 5, pesanan: [], pembayaran: [] },
      aksi: [
        { jenis: 'lihat', oleh: 'Ani', tombol: 'Lihat ' + NAMA },
        { jenis: 'pesan', oleh: 'Ani', tombol: 'Pesan untuk Sabtu' },
        { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar ' + rupiah(HARGA) },
      ],
      jalankan: function (kondisi, aksi) {
        if (aksi.jenis === 'lihat') {
          kondisi.tahap = 'produk';
          kondisi.kabar = 'Ani hanya melihat-lihat, jadi tidak ada catatan yang berubah.';
        } else if (aksi.jenis === 'pesan') {
          kondisi.tahap = 'pesanan';
          kondisi.pesanan.push({ nomor: '101', pembeli: 'Ani', status: 'Menunggu bayar' });
          kondisi.kabar = 'Pesanan 101 dicatat atas nama Ani, untuk hari Sabtu.';
        } else {
          kondisi.tahap = 'lunas';
          kondisi.pesanan[0].status = 'Lunas';
          kondisi.stok -= 1;
          kondisi.pembayaran.push(['101', rupiah(HARGA)]);
          kondisi.kabar = 'Uang masuk, pesanan lunas, dan jatah hari Sabtu berkurang satu.';
        }
      },
      hasilWajib: function (kondisi) {
        return kondisi.pesanan.length === 1 && kondisi.pesanan[0].status === 'Lunas' && kondisi.stok === 4 && kondisi.pembayaran.length === 1;
      },
      layar: function (kondisi) {
        if (kondisi.tahap === 'rak') return { judul: 'Rak Toko', daftar: RAK };
        if (kondisi.tahap === 'produk') return { gambar: FOTO, nama: NAMA, harga: rupiah(HARGA), baris: [['Untuk hari', 'Sabtu'], ['Masih bisa dipesan', kondisi.stok]] };
        return {
          judul: 'Pesanan 101', gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA), baris: [['Untuk hari', 'Sabtu']],
          pesan: kondisi.tahap === 'lunas' ? sukses('Lunas. Kami siapkan untuk hari Sabtu.') : info('Menunggu pembayaran.'),
        };
      },
      catatan: function (kondisi) {
        return [
          tabelStok(kondisi.stok),
          { judul: 'Pesanan', kolom: ['Nomor', 'Pembeli', 'Status'], baris: kondisi.pesanan.map(function (p) { return [p.nomor, p.pembeli, p.status]; }) },
          { judul: 'Pembayaran', kolom: ['Pesanan', 'Uang masuk'], baris: kondisi.pembayaran },
        ];
      },
      beres: { judul: 'Pesanan berhasil', isi: 'Pesanan Ani lunas dan jatah hari Sabtu berkurang satu.' },
    };

    var jatahTerakhir = {
      id: 'jatah-terakhir',
      judul: 'Dua orang mengambil jatah terakhir',
      cerita: 'Toko hanya sanggup membuat ' + JATAH + ' pesanan sehari, dan untuk Sabtu tinggal satu. Ani dan Budi membukanya pada waktu yang sama.',
      wajib: true,
      aturan: 'Jatah per hari dicek lagi saat membayar dan tidak pernah terlewati.',
      alasan: 'Toko tidak boleh menerima uang untuk pesanan yang tidak sanggup dibuat.',
      awal: { sisa: 1, status: { Ani: '', Budi: '' }, uang: { Ani: 0, Budi: 0 }, tunggu: [], tawaran: false },
      aksi: [
        { jenis: 'pesan', oleh: 'Ani', tombol: 'Pesan untuk Sabtu' },
        { jenis: 'pesan', oleh: 'Budi', tombol: 'Pesan untuk Sabtu', petunjuk: 'Budi juga masih melihat sisa 1.' },
        { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar' },
        { jenis: 'bayar', oleh: 'Budi', tombol: 'Bayar', petunjuk: 'Budi menyusul sesaat kemudian.' },
      ],
      jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
        var orang = aksi.oleh;
        if (aksi.jenis === 'pesan') {
          if (kondisi.sisa < 1) return;
          kondisi.status[orang] = 'Menunggu bayar';
          kondisi.kabar = 'Pesanan ' + orang + ' dicatat. Jatahnya belum berkurang karena belum dibayar.';
          return;
        }
        if (aturanAktif && kondisi.sisa < 1) {
          kondisi.status[orang] = 'Batal, hari Sabtu penuh';
          if (pilihan === 'daftar-tunggu') {
            kondisi.tunggu.push([orang, 'Sabtu']);
            kondisi.kabar = 'Hari Sabtu sudah penuh, jadi uang ' + orang + ' tidak ditarik. Namanya masuk daftar tunggu.';
          } else {
            kondisi.tawaran = true;
            kondisi.kabar = 'Hari Sabtu sudah penuh, jadi uang ' + orang + ' tidak ditarik. Layarnya menawarkan tanggal lain.';
          }
          return;
        }
        kondisi.sisa -= 1;
        kondisi.uang[orang] += HARGA;
        kondisi.status[orang] = 'Lunas';
        kondisi.kabar = 'Uang ' + orang + ' masuk dan jatah hari Sabtu berkurang satu.';
      },
      hasilWajib: function (kondisi) { return kondisi.sisa === 0 && kondisi.uang.Ani + kondisi.uang.Budi === HARGA; },
      layar: function (kondisi, orang) {
        var status = kondisi.status[orang];
        if (!status) return { gambar: FOTO, nama: NAMA, harga: rupiah(HARGA), baris: [['Untuk hari', 'Sabtu'], ['Masih bisa dipesan', kondisi.sisa]] };
        if (status === 'Batal, hari Sabtu penuh') {
          return kondisi.tawaran
            ? { judul: 'Hari Sabtu sudah penuh', gambar: FOTO, baris: [['Minggu', 'Masih bisa'], ['Senin', 'Masih bisa']], pesan: info('Uang Anda tidak ditarik. Pilih hari lain?') }
            : { judul: 'Hari Sabtu sudah penuh', gambar: FOTO, pesan: info('Uang Anda tidak ditarik. Kami kabari kalau ada yang batal.') };
        }
        return {
          judul: 'Pesanan ' + orang, gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA),
          pesan: status === 'Lunas' ? sukses('Lunas. Kami siapkan untuk hari Sabtu.') : info('Menunggu pembayaran.'),
        };
      },
      catatan: function (kondisi) {
        var daftar = [
          tabelStok(kondisi.sisa),
          {
            judul: 'Pesanan', kolom: ['Pembeli', 'Status', 'Uang masuk'],
            baris: ['Ani', 'Budi'].filter(function (o) { return kondisi.status[o]; }).map(function (o) { return [o, kondisi.status[o], rupiah(kondisi.uang[o])]; }),
          },
        ];
        if (kondisi.tunggu.length) daftar.push({ judul: 'Daftar tunggu', kolom: ['Pembeli', 'Menunggu'], baris: kondisi.tunggu });
        return daftar;
      },
      masalah: { judul: 'Pesanannya melebihi kesanggupan', isi: 'Ani dan Budi sama-sama sudah membayar untuk Sabtu, padahal jatahnya cuma satu.' },
      pertanyaan: 'Apa yang dilihat pembeli yang kehabisan jatah?',
      pilihan: [
        { id: 'tawarkan-tanggal', judul: 'Tawarkan tanggal lain', akibat: 'Pembeli bisa langsung memesan untuk hari lain. Kekurangannya, tidak membantu kalau acaranya memang hari itu.', saran: true },
        { id: 'daftar-tunggu', judul: 'Masuk daftar tunggu', akibat: 'Pembeli dikabari kalau ada yang batal. Kekurangannya, belum tentu ada, dan Anda harus menentukan kapan terakhir mengabari.' },
      ],
      beres: { judul: 'Satu jatah, satu pesanan', isi: 'Ani mendapat jatah hari Sabtu. Uang Budi tidak ditarik.' },
      pahami: {
        perumpamaan: 'Kursi terakhir di bioskop. Yang lebih dulu selesai membayar yang duduk di sana.',
        istilah: [
          { nama: 'jatah per hari (kapasitas)', arti: 'Jumlah pesanan yang sanggup dikerjakan dalam satu hari. Ini seperti stok, tetapi untuk satu tanggal.' },
          { nama: 'database', arti: 'Buku catatan toko di komputer. Isinya jatah, pesanan, dan pembayaran.' },
          { nama: 'rebutan (race condition)', arti: 'Dua orang mengubah catatan yang sama hampir bersamaan, sehingga hasilnya bisa salah.' },
        ],
        dicatat: 'Batas dan jumlah yang sudah terisi untuk setiap tanggal.',
        dicek: 'Apakah tanggal itu masih punya jatah, tepat sebelum uang ditarik. Pengecekan dan pengurangannya dilakukan sekaligus.',
      },
    };

    var tanggalMepet = {
      id: 'tanggal-mepet',
      judul: 'Memesan setelah batasnya lewat',
      cerita: 'Pesanan harus masuk paling lambat ' + LAMBAT + ' hari sebelumnya. Ani memilih tanggalnya tepat waktu, lalu meninggalkan halamannya.',
      wajib: true,
      aturan: 'Batas waktu memesan dicek lagi di backend saat membayar, memakai jam toko.',
      alasan: 'Layar yang dibuka sejak tadi tidak tahu bahwa batasnya sudah lewat.',
      awal: { lewat: false, status: '', uang: 0, pilihan: '' },
      aksi: [
        { jenis: 'pilih', oleh: 'Ani', tombol: 'Pilih hari Sabtu' },
        { jenis: 'bayar', oleh: 'Ani', tombol: 'Pesan dan bayar', petunjuk: 'Ani baru kembali setelah batasnya lewat.' },
      ],
      jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
        if (aksi.jenis === 'pilih') {
          kondisi.status = 'Tanggal dipilih';
          kondisi.lewat = true;
          kondisi.kabar = 'Ani memilih hari Sabtu, lalu pergi. Batas memesannya lewat.';
          return;
        }
        if (aturanAktif) {
          kondisi.status = 'Tidak dibuat';
          kondisi.pilihan = pilihan;
          kondisi.kabar = 'Batasnya sudah lewat, jadi pesanan tidak dibuat dan uang tidak ditarik.';
          return;
        }
        kondisi.status = 'Lunas';
        kondisi.uang = HARGA;
        kondisi.kabar = 'Uang Ani masuk, tetapi waktunya tidak cukup untuk membuat pesanannya.';
      },
      hasilWajib: function (kondisi) { return kondisi.lewat && kondisi.uang === 0 && kondisi.status === 'Tidak dibuat'; },
      layar: function (kondisi) {
        var data = { judul: 'Pesan untuk Sabtu', gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA) };
        if (kondisi.status === 'Lunas') data.pesan = bahaya('Lunas, tetapi pesanan Anda tidak akan selesai hari Sabtu.');
        else if (kondisi.status !== 'Tidak dibuat') data.pesan = info(kondisi.status ? 'Hari Sabtu dipilih.' : 'Pilih hari untuk pesanan Anda.');
        else if (kondisi.pilihan === 'hubungi') data.pesan = info('Batas memesan untuk Sabtu sudah lewat. Tanya penjual dulu?');
        else { data.baris = [['Tanggal terdekat', 'Minggu']]; data.pesan = info('Batas memesan untuk Sabtu sudah lewat. Uang Anda tidak ditarik.'); }
        return data;
      },
      catatan: function (kondisi) {
        return [
          { judul: 'Batas memesan', kolom: ['Untuk hari', 'Keadaan'], baris: [['Sabtu', kondisi.lewat ? 'Sudah lewat' : 'Masih dibuka']] },
          { judul: 'Pesanan', kolom: ['Pembeli', 'Status', 'Uang masuk'], baris: kondisi.status && kondisi.status !== 'Tanggal dipilih' ? [['Ani', kondisi.status, kondisi.uang ? awas(rupiah(kondisi.uang)) : rupiah(0)]] : [] },
        ];
      },
      masalah: { judul: 'Uang masuk, waktunya tidak cukup', isi: 'Ani sudah membayar untuk Sabtu, tetapi pesanannya tidak mungkin selesai.' },
      pertanyaan: 'Apa yang dilihat pembeli yang terlambat memesan?',
      pilihan: [
        { id: 'tanggal-terdekat', judul: 'Tunjukkan tanggal terdekat yang masih bisa', akibat: 'Pembeli bisa langsung memilih lagi. Kekurangannya, pesanan mendadak yang sebenarnya sanggup Anda kerjakan ikut tertolak.', saran: true },
        { id: 'hubungi', judul: 'Tombol untuk bertanya ke penjual', akibat: 'Anda bisa menerima pesanan mendadak satu per satu. Kekurangannya, Anda harus membalas pesannya.' },
      ],
      beres: { judul: 'Tidak ada janji yang mustahil', isi: 'Uang Ani tidak ditarik, dan Ani tahu apa yang bisa dilakukan.' },
      pahami: {
        perumpamaan: 'Loket kereta. Tiket untuk kereta yang sudah berangkat tidak dijual, walaupun Anda sudah mengantre sejak tadi.',
        istilah: [{ nama: 'zona waktu', arti: 'Jam yang dipakai toko, misalnya WIB. Jam di HP pembeli bisa berbeda atau salah.' }],
        dicatat: 'Untuk tanggal berapa pesanan itu, dan kapan pesanannya dibuat.',
        dicek: 'Apakah batasnya sudah lewat menurut jam toko, tepat sebelum uang ditarik.',
      },
    };

    var batal = M.kejadian.find(function (k) { return k.id === 'bayar-setelah-batal'; });
    var jalankanBatal = batal.jalankan;
    batal.jalankan = function (kondisi, aksi, aturanAktif, pilihan) {
      jalankanBatal(kondisi, aksi, aturanAktif, pilihan);
      if (aksi.jenis === 'bayar') kondisi.kabar = 'Satu jatah hari Sabtu disisihkan untuk Ani. Toko menunggu kabar dari bank.';
      if (aksi.jenis === 'batal') kondisi.kabar = 'Pesanan batal dan jatahnya dibuka lagi.';
      if (aksi.jenis === 'kabar' && kondisi.status === 'Lunas') kondisi.kabar = 'Jatahnya masih ada, jadi pesanan Ani dihidupkan lagi dan menjadi lunas.';
    };
    var hidupkan = batal.pilihan.find(function (p) { return p.id === 'hidupkan-lagi'; });
    hidupkan.judul = 'Pesanan dihidupkan lagi kalau jatahnya masih ada';
    hidupkan.akibat = 'Penjualan tetap jadi. Kalau tanggalnya sudah penuh, uang tetap dikembalikan. Kekurangannya, Ani bisa menerima pesanan yang sudah ia batalkan.';

    M.kejadian = [jatahTerakhir, tanggalMepet].concat(M.kejadian.filter(function (k) { return k.id !== 'stok-terakhir'; }));
  })();

  return globalThis.PlayModel;
  })();
  var BACKEND = (function () {
  // Tahap 5: backend. Pengguna menjadi orang iseng yang mencoba mencurangi tokonya sendiri.
  // Semua kejadian di sini soal keamanan, jadi aturannya wajib. Yang dipilih hanya sisi bisnisnya.
  function permintaan(baris) { return tabel('Permintaan yang masuk', ['Dari', 'Isinya', 'Jawaban backend'], baris); }

  globalThis.PlayModel = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    tahap: 'Backend',
    berikutnya: { alamat: 'rancang.html', teks: 'Lanjut ke bagian 2', cerita: 'Masih ada satu bagian: menentukan siapa boleh membuka pintu yang mana.' },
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
          kondisi.kabar = 'Layar Ani mengirim permintaan. Backend mengecek jatah hari itu, lalu mencatat pesanannya.';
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

  return globalThis.PlayModel;
  })();
  // Jalur "Cepat jadi": lima kejadian yang paling sering merugikan toko, diambil dari tahap database dan backend.
  // asal: halaman tahapnya. Keputusan di sini ikut tercatat di sana, jadi pindah jalur tidak mengulang.
  function ambil(sumber, asal, id) {
    var k = sumber.kejadian.find(function (x) { return x.id === id; });
    return Object.assign({}, k, { asal: asal, papan: sumber.papan, label: sumber.label });
  }
  globalThis.PlayModel = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    cepat: true,
    peta: '../peta.html',
    setelahnya: 'Setelah ditempel, Claude mengisi keputusan lain dengan saran dan menandainya "ikut saran". Semuanya masih bisa Anda ganti.',
    belanjaNormal: DATABASE.belanjaNormal,
    kejadian: [
      ambil(DATABASE, 'index.html', 'stok-terakhir'),
      ambil(DATABASE, 'index.html', 'bayar-dua-kali'),
      ambil(DATABASE, 'index.html', 'harga-berubah'),
      ambil(DATABASE, 'index.html', 'pesanan-orang-lain'),
      ambil(BACKEND, 'backend/index.html', 'kabar-bayar-palsu'),
    ],
  };

  // Toko pesan dulu: jatah dan tanggal lebih berisiko daripada stok dan harga.
  globalThis.PlayModel.kejadian = [
    ambil(DATABASE, 'index.html', 'jatah-terakhir'),
    ambil(DATABASE, 'index.html', 'bayar-dua-kali'),
    ambil(DATABASE, 'index.html', 'tanggal-mepet'),
    ambil(DATABASE, 'index.html', 'pesanan-orang-lain'),
    ambil(BACKEND, 'backend/index.html', 'kabar-bayar-palsu'),
  ];

})();
