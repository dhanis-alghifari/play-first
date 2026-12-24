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

  // Tahap 1: satu hari di toko. Setiap masalah membuka satu kebutuhan yang belum terpikir.
  function kebutuhan(bisa, baik) {
    return [
      tabel('Yang harus bisa dilakukan (FR)', ['Kebutuhan', 'Untuk siapa'], bisa),
      tabel('Seberapa baik (NFR)', ['Kebutuhan', 'Ukurannya'], baik),
    ];
  }
  var DASAR = [['Memesan barang', 'Pembeli'], ['Membayar', 'Pembeli']];

  globalThis.PlayModel = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    tahap: 'Kebutuhan',
    papan: { kiri: 'Layar toko', kanan: 'Catatan kebutuhan' },
    pemanasan: { jejak: 'Hari biasa', lanjut: 'Hari ini lancar. Sekarang kita lihat hari yang tidak lancar.' },
    label: { dicatat: 'Yang ditulis di daftar kebutuhan', dicek: 'Cara mengeceknya nanti' },
    berikutnya: { alamat: 'pilah.html', teks: 'Lanjut ke bagian 2', cerita: 'Masih ada satu bagian: memilih mana yang dibuat dulu, dan memberi ukuran supaya hasilnya bisa dicek.' },

    belanjaNormal: {
      judul: 'Satu hari di toko Anda',
      cerita: 'Ani membeli satu barang dan penjual mengirimnya. Perhatikan catatan di sebelahnya: setiap hal yang dilakukan orang adalah satu kebutuhan.',
      awal: { status: '', bisa: [] },
      aksi: [
        { jenis: 'pesan', oleh: 'Ani', tombol: 'Pesan ' + NAMA },
        { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar ' + rupiah(HARGA) },
        { jenis: 'kirim', oleh: 'Penjual', tombol: 'Tandai sudah dikirim' },
      ],
      jalankan: function (kondisi, aksi) {
        if (aksi.jenis === 'pesan') {
          kondisi.status = 'Dipesan';
          kondisi.bisa.push(['Memesan barang', 'Pembeli']);
          kondisi.kabar = 'Ani memesan. Berarti toko harus bisa menerima pesanan.';
        } else if (aksi.jenis === 'bayar') {
          kondisi.status = 'Lunas';
          kondisi.bisa.push(['Membayar', 'Pembeli']);
          kondisi.kabar = 'Ani membayar. Berarti toko harus bisa menerima uang.';
        } else {
          kondisi.status = 'Dikirim';
          kondisi.bisa.push(['Menandai pesanan dikirim', 'Penjual']);
          kondisi.kabar = 'Penjual mengirim barangnya. Itu kebutuhan ketiga.';
        }
      },
      hasilWajib: function (kondisi) { return kondisi.status === 'Dikirim' && kondisi.bisa.length === 3; },
      layar: function (kondisi, orang) {
        if (orang === 'Penjual') {
          return { judul: 'Pesanan masuk', gambar: '📦', pesan: kondisi.status === 'Dikirim' ? sukses('Pesanan Ani sudah dikirim.') : info(kondisi.status ? 'Pesanan Ani: ' + kondisi.status + '.' : 'Belum ada pesanan.') };
        }
        return { gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA), pesan: kondisi.status ? info('Status pesanan: ' + kondisi.status + '.') : null };
      },
      catatan: function (kondisi) { return kebutuhan(kondisi.bisa, []); },
      beres: { judul: 'Tiga kebutuhan sudah ketemu', isi: 'Kebutuhan ditemukan dari kejadian, bukan dari istilah.' },
    },

    kejadian: [
      {
        id: 'alamat-tidak-ditanya',
        judul: 'Sudah dibayar, tetapi mau dikirim ke mana?',
        cerita: 'Ani memesan dan membayar. Tokonya lupa menanyakan alamat.',
        aturan: 'Alamat dan ongkos kirim harus jelas sebelum uang ditarik.',
        alasan: 'Pembeli perlu tahu total yang ia bayar, dan penjual perlu tahu tujuannya.',
        awal: { tahap: '', alamat: '', total: 0, paket: '' },
        aksi: [
          { jenis: 'pesan', oleh: 'Ani', tombol: 'Pesan sekarang' },
          { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar' },
          { jenis: 'siapkan', oleh: 'Penjual', tombol: 'Siapkan paket', petunjuk: 'Uangnya sudah masuk.' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'pesan') {
            kondisi.tahap = 'pesan';
            kondisi.total = HARGA;
            kondisi.kabar = 'Ani memesan. Belum ada yang bertanya alamatnya.';
            if (aturanAktif) {
              kondisi.alamat = 'Jl. Melati 5, Bandung';
              kondisi.total = HARGA + 15000;
              kondisi.kabar = pilihan === 'kota-dulu'
                ? 'Ani memilih kotanya di keranjang, jadi ongkirnya langsung terlihat. Alamat lengkap diisi sebelum membayar.'
                : 'Ani mengisi alamat lengkap, lalu ongkirnya dihitung sebelum tombol bayar muncul.';
            }
          } else if (aksi.jenis === 'bayar') {
            kondisi.tahap = 'bayar';
            kondisi.kabar = 'Uang Ani masuk ' + rupiah(kondisi.total) + '.';
          } else {
            kondisi.paket = kondisi.alamat ? 'Siap dikirim' : 'Tertahan';
            kondisi.kabar = kondisi.alamat ? 'Penjual tahu tujuannya dan paket siap dikirim.' : 'Penjual tidak tahu harus mengirim ke mana. Ongkirnya juga belum dibayar.';
          }
        },
        hasilWajib: function (kondisi) { return kondisi.paket === 'Siap dikirim' && kondisi.total > HARGA; },
        layar: function (kondisi, orang) {
          if (orang === 'Penjual') {
            return {
              judul: 'Paket untuk Ani', gambar: '📦',
              baris: [['Alamat', kondisi.alamat || 'Kosong']],
              pesan: kondisi.paket === 'Tertahan' ? bahaya('Alamatnya kosong. Paket tidak bisa dikirim.')
                : kondisi.paket ? sukses('Paket siap dikirim.') : info('Menunggu pembayaran.'),
            };
          }
          return {
            gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA),
            baris: kondisi.alamat ? [['Kirim ke', kondisi.alamat], ['Ongkir', rupiah(15000)], ['Total', rupiah(kondisi.total)]] : kondisi.tahap ? [['Total', rupiah(kondisi.total)]] : [],
            pesan: kondisi.tahap === 'bayar' ? sukses('Pembayaran diterima.') : null,
          };
        },
        catatan: function (kondisi) {
          return kebutuhan(DASAR.concat(kondisi.alamat ? [['Mengisi alamat dan melihat ongkir sebelum bayar', 'Pembeli']] : []), []);
        },
        masalah: { judul: 'Paketnya tidak bisa dikirim', isi: 'Uang Ani sudah masuk, tetapi alamatnya tidak ada dan ongkirnya belum dihitung.' },
        pertanyaan: 'Kapan pembeli mengisi alamat?',
        pilihan: [
          { id: 'sebelum-bayar', judul: 'Alamat lengkap, tepat sebelum bayar', akibat: 'Sederhana dan ongkirnya pasti. Kekurangannya, pembeli baru tahu ongkir di langkah akhir, jadi sebagian bisa batal.' },
          { id: 'kota-dulu', judul: 'Pilih kota di keranjang, alamat lengkap belakangan', akibat: 'Ongkir terlihat lebih awal, jadi tidak ada kejutan. Kekurangannya, ada satu isian tambahan di keranjang.', saran: true },
        ],
        beres: { judul: 'Paket tahu tujuannya', isi: 'Alamat dan ongkir sudah jelas sebelum uang ditarik.' },
        pahami: {
          perumpamaan: 'Kurir tidak berangkat sebelum ada alamat di paketnya.',
          istilah: [{ nama: 'FR (kebutuhan fungsional)', arti: 'Hal yang harus bisa dilakukan di aplikasi, misalnya mengisi alamat.' }],
          dicatat: 'Pembeli bisa mengisi alamat dan melihat ongkir sebelum membayar.',
          dicek: 'Coba membayar tanpa alamat. Tokonya harus menolak.',
        },
      },
      {
        id: 'pesanan-tidak-ketahuan',
        judul: 'Pesanan masuk, penjual tidak tahu',
        cerita: 'Ani membayar pukul sembilan malam. Penjual tidak sedang membuka aplikasinya.',
        aturan: 'Penjual dikabari setiap ada pesanan yang sudah dibayar.',
        alasan: 'Penjual tidak mungkin membuka toko terus-menerus.',
        awal: { lunas: false, kabar_masuk: '', diproses: false, besok: false },
        aksi: [
          { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar ' + rupiah(HARGA) },
          { jenis: 'hp', oleh: 'Penjual', tombol: 'Lihat HP malam ini' },
          { jenis: 'besok', oleh: 'Ani', tombol: 'Cek pesanan besok sore' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'bayar') {
            kondisi.lunas = true;
            if (aturanAktif) kondisi.kabar_masuk = pilihan === 'whatsapp' ? 'WhatsApp' : 'Email';
            kondisi.kabar = aturanAktif ? 'Pesanan lunas. Kabarnya langsung dikirim ke penjual lewat ' + kondisi.kabar_masuk + '.' : 'Pesanan lunas dan tersimpan. Tidak ada yang memberi tahu penjual.';
          } else if (aksi.jenis === 'hp') {
            kondisi.diproses = Boolean(kondisi.kabar_masuk);
            kondisi.kabar = kondisi.diproses ? 'Penjual membaca kabarnya dan menyiapkan paket.' : 'HP penjual sepi, jadi penjual mengira belum ada pesanan.';
          } else {
            kondisi.besok = true;
            kondisi.kabar = kondisi.diproses ? 'Paket Ani sudah dalam perjalanan.' : 'Sudah hampir sehari dan pesanan Ani belum disentuh.';
          }
        },
        hasilWajib: function (kondisi) { return kondisi.lunas && kondisi.diproses; },
        layar: function (kondisi, orang) {
          if (orang === 'Penjual') {
            return { judul: 'HP penjual', gambar: '📱', pesan: kondisi.kabar_masuk ? sukses(kondisi.kabar_masuk + ': pesanan baru dari Ani, sudah lunas.') : info('Tidak ada kabar baru.') };
          }
          return {
            judul: 'Pesanan 101', gambar: FOTO, nama: LENGKAP, harga: rupiah(HARGA),
            pesan: !kondisi.lunas ? info('Menunggu pembayaran.') : !kondisi.besok ? sukses('Lunas.') : kondisi.diproses ? sukses('Sedang dikirim.') : bahaya('Belum diproses. Tokonya masih buka tidak, ya?'),
          };
        },
        catatan: function (kondisi) {
          return kebutuhan(DASAR.concat(kondisi.kabar_masuk ? [['Mendapat kabar pesanan baru lewat ' + kondisi.kabar_masuk, 'Penjual']] : []), []);
        },
        masalah: { judul: 'Ani menunggu tanpa kepastian', isi: 'Pesanannya tersimpan rapi, tetapi penjual tidak pernah tahu.' },
        pertanyaan: 'Penjual dikabari lewat apa?',
        pilihan: [
          { id: 'email', judul: 'Email', akibat: 'Mudah dipasang dan murah untuk mulai. Kekurangannya, email bisa terlambat dibaca atau masuk spam.', saran: true },
          { id: 'whatsapp', judul: 'WhatsApp', akibat: 'Lebih cepat terbaca. Kekurangannya, perlu mendaftar ke layanan resminya dan biasanya ada biaya per pesan.' },
        ],
        beres: { judul: 'Penjual langsung tahu', isi: 'Pesanan malam hari tetap diproses tanpa harus membuka toko terus.' },
        pahami: {
          perumpamaan: 'Bel di pintu toko. Tanpa bel, tamu bisa berdiri lama di depan.',
          istilah: [{ nama: 'notifikasi', arti: 'Kabar otomatis dari aplikasi ke orang yang perlu tahu.' }],
          dicatat: 'Penjual mendapat kabar setiap ada pesanan lunas.',
          dicek: 'Bayar satu pesanan percobaan, lalu lihat apakah kabarnya sampai dalam beberapa menit.',
        },
      },
      {
        id: 'lambat-di-hp',
        judul: 'Toko terlalu lama terbuka di HP',
        cerita: 'Ani membuka toko di angkot dengan sinyal pas-pasan. Foto barangnya besar-besar.',
        aturan: 'Halaman toko terbuka cepat di HP biasa.',
        alasan: 'Pembeli yang menunggu terlalu lama akan pergi sebelum melihat barangnya.',
        awal: { detik: 0, ukuran: 9, mulai: false, pergi: false, tampil: false },
        aksi: [
          { jenis: 'buka', oleh: 'Ani', tombol: 'Buka toko' },
          { jenis: 'tunggu', oleh: 'Ani', tombol: 'Tunggu sebentar' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'buka') {
            kondisi.mulai = true;
            if (aturanAktif) kondisi.ukuran = pilihan === 'muat-bertahap' ? 2 : 1;
            kondisi.detik = 1;
            kondisi.kabar = 'Browser mulai mengambil foto. Totalnya ' + kondisi.ukuran + ' MB (angka contoh).';
            return;
          }
          kondisi.detik = kondisi.ukuran > 2 ? 14 : kondisi.ukuran + 1;
          kondisi.tampil = kondisi.detik <= 3;
          kondisi.pergi = !kondisi.tampil;
          kondisi.kabar = kondisi.tampil
            ? (pilihan === 'muat-bertahap' ? 'Foto yang terlihat dimuat dulu. Sisanya menyusul saat Ani menggulir.' : 'Fotonya sudah dikecilkan, jadi cepat sampai.')
            : 'Sudah 14 detik dan layarnya masih kosong. Ani menutup tokonya.';
        },
        hasilWajib: function (kondisi) { return kondisi.tampil && !kondisi.pergi; },
        layar: function (kondisi) {
          if (kondisi.tampil) return { judul: 'Rak toko', daftar: RAK, batang: [{ nama: 'Waktu menunggu', isi: kondisi.detik, batas: 3, satuan: 'detik' }] };
          return {
            judul: kondisi.mulai ? 'Memuat' : 'Layar HP Ani', gambar: kondisi.pergi ? '👋' : kondisi.mulai ? '⏳' : '📱',
            batang: kondisi.mulai ? [{ nama: 'Waktu menunggu', isi: kondisi.detik, batas: 3, satuan: 'detik' }] : [],
            pesan: kondisi.pergi ? bahaya('Ani pergi sebelum melihat satu barang pun.') : null,
          };
        },
        catatan: function (kondisi) {
          return kebutuhan(DASAR, kondisi.tampil ? [['Halaman toko cepat terbuka', 'Paling lama 3 detik di HP dengan 4G']] : []);
        },
        masalah: { judul: 'Ani pergi sebelum belanja', isi: 'Semua fiturnya ada, tetapi terlalu lambat untuk dipakai.' },
        pertanyaan: 'Bagaimana fotonya dibuat ringan?',
        pilihan: [
          { id: 'foto-dikecilkan', judul: 'Foto otomatis dikecilkan saat diunggah', akibat: 'Paling besar pengaruhnya dan penjual tidak perlu mengedit foto. Kekurangannya, foto asli yang besar perlu disimpan terpisah kalau masih dibutuhkan.', saran: true },
          { id: 'muat-bertahap', judul: 'Foto dimuat saat digulir', akibat: 'Yang terlihat muncul dulu. Kekurangannya, kalau foto aslinya tetap besar, sinyal lemah masih terasa berat.' },
        ],
        beres: { judul: 'Rak langsung terlihat', isi: 'Ani bisa memilih barang sebelum bosan menunggu.' },
        pahami: {
          perumpamaan: 'Warung yang enak tetap ditinggal kalau antreannya tidak bergerak.',
          istilah: [{ nama: 'NFR (kebutuhan nonfungsional)', arti: 'Seberapa baik aplikasi bekerja: cepat, aman, mudah dipakai. Ukurannya harus angka supaya bisa dicek.' }],
          dicatat: 'Halaman toko terbuka paling lama 3 detik di HP dengan internet 4G.',
          dicek: 'Buka toko di HP sungguhan memakai data seluler, lalu hitung waktunya.',
        },
      },
      {
        id: 'barang-tidak-cocok',
        judul: 'Barangnya tidak cocok dan ingin ditukar',
        cerita: 'Paket Ani sampai, tetapi barangnya tidak cocok. Ani ingin menukarnya.',
        aturan: 'Aturan tukar barang tertulis jelas, dan setiap permintaan mendapat jawaban.',
        alasan: 'Tanpa aturan, setiap kasus jadi perdebatan dan pembeli merasa ditinggal.',
        awal: { sampai: false, minta: false, tercatat: false, jawaban: '' },
        aksi: [
          { jenis: 'terima', oleh: 'Ani', tombol: 'Buka paket' },
          { jenis: 'minta', oleh: 'Ani', tombol: 'Minta tukar' },
          { jenis: 'jawab', oleh: 'Penjual', tombol: 'Cek permintaan pembeli' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          if (aksi.jenis === 'terima') {
            kondisi.sampai = true;
            kondisi.kabar = 'Paket sampai, tetapi barangnya tidak cocok.';
          } else if (aksi.jenis === 'minta') {
            kondisi.minta = true;
            kondisi.tercatat = Boolean(aturanAktif);
            kondisi.kabar = aturanAktif ? 'Permintaan Ani tercatat di toko.' : 'Ani mengirim pesan ke Instagram toko. Di aplikasi tidak ada catatannya.';
          } else if (!kondisi.tercatat) {
            kondisi.kabar = 'Penjual tidak melihat permintaan apa pun.';
          } else {
            kondisi.jawaban = pilihan === 'tidak-bisa-tukar' ? 'Tidak bisa ditukar, sesuai aturan yang tertulis sebelum membayar.' : 'Boleh ditukar karena belum lewat 7 hari.';
            kondisi.kabar = 'Penjual menjawab sesuai aturan toko.';
          }
        },
        hasilWajib: function (kondisi) { return kondisi.tercatat && kondisi.jawaban !== ''; },
        layar: function (kondisi, orang) {
          if (orang === 'Penjual') {
            return { judul: 'Permintaan pembeli', gambar: '🔁', pesan: kondisi.jawaban ? sukses('Sudah dijawab.') : kondisi.tercatat ? info('Ani meminta tukar barang.') : info('Tidak ada permintaan.') };
          }
          return {
            judul: 'Pesanan 101', gambar: FOTO, nama: LENGKAP,
            pesan: kondisi.jawaban ? sukses(kondisi.jawaban) : kondisi.minta ? (kondisi.tercatat ? info('Permintaan Anda sudah diterima.') : bahaya('Belum ada yang menjawab.')) : info(kondisi.sampai ? 'Barangnya tidak cocok.' : 'Paket sudah sampai.'),
          };
        },
        catatan: function (kondisi) {
          return kebutuhan(DASAR.concat(kondisi.tercatat ? [['Meminta tukar barang dan melihat jawabannya', 'Pembeli']] : []), []);
        },
        masalah: { judul: 'Permintaan Ani hilang begitu saja', isi: 'Penjual tidak tahu, dan Ani merasa tidak dilayani.' },
        pertanyaan: 'Apa aturan tukar barang di toko Anda?',
        pilihan: [
          { id: 'tukar-7-hari', judul: 'Boleh ditukar dalam 7 hari', akibat: 'Pembeli lebih berani membeli. Kekurangannya, Anda menanggung waktu dan mungkin ongkir penukaran.', saran: true },
          { id: 'tidak-bisa-tukar', judul: 'Tidak bisa ditukar, kecuali barangnya rusak atau salah kirim', akibat: 'Lebih ringan untuk toko kecil. Kekurangannya, sebagian pembeli ragu, dan aturan ini harus terlihat sebelum mereka membayar.' },
        ],
        beres: { judul: 'Ani mendapat jawaban', isi: 'Permintaannya tercatat dan dijawab sesuai aturan yang sudah tertulis.' },
        pahami: {
          perumpamaan: 'Tulisan "barang boleh ditukar dalam 7 hari" di kasir. Semua orang tahu aturannya sebelum membayar.',
          istilah: [{ nama: 'ruang lingkup', arti: 'Batas yang akan dibuat sekarang dan yang ditunda. Tukar barang boleh dimulai dari formulir sederhana.' }],
          dicatat: 'Pembeli bisa meminta tukar, dan aturannya tertulis di halaman barang.',
          dicek: 'Kirim satu permintaan percobaan. Penjual harus melihatnya dan bisa menjawab.',
        },
      },
    ],
  };

  globalThis.PlayModel.peta = '../peta.html';
})();
