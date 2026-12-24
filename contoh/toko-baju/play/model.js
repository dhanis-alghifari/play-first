// Isi permainan Toko Benang. Halamannya (index.html) tetap dan tidak perlu diubah.
// File ini juga dijalankan pengecek, jadi jangan memakai document atau window.
globalThis.PlayModel = (function () {
  function baju(latar, kain, garis) {
    return '<svg viewBox="0 0 120 90"><rect width="120" height="90" fill="' + latar + '"/>' +
      '<path d="M46 16 28 25l-10 24 12 5 5-10v36h50V44l5 10 12-5-10-24-18-9c-3 6-25 6-28 0Z" fill="' + kain + '"/>' +
      '<path d="M46 16c3 6 25 6 28 0l-3-2H49Z" fill="' + garis + '"/>' +
      '<path d="M60 21v59M35 44l3-9M85 44l-3-9" stroke="' + garis + '" stroke-width="2" fill="none"/>' +
      '<g fill="' + latar + '"><circle cx="64" cy="34" r="1.6"/><circle cx="64" cy="48" r="1.6"/><circle cx="64" cy="62" r="1.6"/></g></svg>';
  }

  var HARGA = 185000;
  var KEMEJA = { nama: 'Kemeja Flanel', harga: 'Rp185.000', gambar: baju('#f3d9d2', '#a8382f', '#6f1f1a') };
  var LINEN = { nama: 'Kemeja Linen', harga: 'Rp210.000', gambar: baju('#d8e6dc', '#4d7f63', '#2c5540') };
  var DENIM = { nama: 'Kemeja Denim', harga: 'Rp240.000', gambar: baju('#d5dff0', '#43639f', '#263f72') };

  function rupiah(angka) {
    return 'Rp' + String(angka).replace(/\B(?=(\d{3})+$)/g, '.');
  }
  function layarKemeja(tambahan) {
    return Object.assign({ gambar: KEMEJA.gambar, nama: KEMEJA.nama, harga: KEMEJA.harga }, tambahan);
  }
  function tabelBarang(stok) {
    return {
      judul: 'Barang',
      kolom: ['Nama', 'Stok'],
      baris: [[KEMEJA.nama, stok < 0 ? { teks: stok, bahaya: true } : stok]],
    };
  }

  var belanjaNormal = {
    judul: 'Belanja sampai berhasil',
    cerita: 'Ani mau membeli satu kemeja. Tekan tombol di layarnya, lalu lihat apa yang ikut dicatat toko.',
    awal: { tahap: 'toko', stok: 3, keranjang: [], pesanan: [], pembayaran: [] },
    aksi: [
      { jenis: 'lihat', oleh: 'Ani', tombol: 'Lihat Kemeja Flanel' },
      { jenis: 'keranjang', oleh: 'Ani', tombol: 'Masukkan keranjang' },
      { jenis: 'pesan', oleh: 'Ani', tombol: 'Buat pesanan' },
      { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar Rp185.000' },
    ],
    jalankan: function (k, aksi) {
      k.tahap = aksi.jenis;
      if (aksi.jenis === 'lihat') {
        k.kabar = 'Toko membaca stok untuk ditampilkan. Melihat-lihat tidak mengubah catatan.';
      } else if (aksi.jenis === 'keranjang') {
        k.keranjang.push(['Ani', KEMEJA.nama, 1]);
        k.kabar = 'Isi keranjang dicatat. Stok belum berkurang, karena Ani belum membayar.';
      } else if (aksi.jenis === 'pesan') {
        k.keranjang = [];
        k.pesanan.push(['101', 'Ani', 'Menunggu bayar']);
        k.kabar = 'Isi keranjang berubah menjadi pesanan nomor 101.';
      } else {
        k.pembayaran.push(['101', rupiah(HARGA)]);
        k.pesanan[0][2] = 'Lunas';
        k.stok -= 1;
        k.kabar = 'Tiga catatan berubah bersamaan: uang masuk, pesanan lunas, dan stok berkurang satu.';
      }
    },
    hasilWajib: function (k) {
      return k.stok === 2 && k.pembayaran.length === 1 && k.pesanan.length === 1 && k.pesanan[0][2] === 'Lunas';
    },
    layar: function (k) {
      if (k.tahap === 'toko') return { judul: 'Baju terbaru', daftar: [KEMEJA, LINEN, DENIM] };
      if (k.tahap === 'lihat') return layarKemeja({ baris: [['Stok', k.stok]] });
      if (k.tahap === 'keranjang') return layarKemeja({ judul: 'Keranjang', baris: [['Jumlah', 1], ['Total', KEMEJA.harga]] });
      if (k.tahap === 'pesan') return layarKemeja({ judul: 'Pesanan 101', baris: [['Status', 'Menunggu bayar'], ['Total', KEMEJA.harga]] });
      return layarKemeja({ judul: 'Pesanan 101', baris: [['Status', 'Lunas']], pesan: { jenis: 'sukses', teks: 'Terima kasih, Ani. Kemejanya segera dikirim.' } });
    },
    catatan: function (k) {
      return [
        tabelBarang(k.stok),
        { judul: 'Keranjang', kolom: ['Pembeli', 'Barang', 'Jumlah'], baris: k.keranjang },
        { judul: 'Pesanan', kolom: ['Nomor', 'Pembeli', 'Status'], baris: k.pesanan },
        { judul: 'Pembayaran', kolom: ['Pesanan', 'Jumlah'], baris: k.pembayaran },
      ];
    },
    beres: { judul: 'Belanja berhasil', isi: 'Ani mendapat kemejanya, dan catatan toko cocok: satu terjual, stok tinggal dua.' },
  };

  var stokTerakhir = {
    id: 'stok-terakhir',
    judul: 'Dua orang membeli stok terakhir',
    cerita: 'Kemejanya tinggal satu. Ani dan Budi membukanya hampir bersamaan.',
    wajib: true,
    aturan: 'Stok dicek lagi saat membayar.',
    alasan: 'Tanpa aturan ini, toko menjual barang yang tidak ada.',
    awal: {
      stok: 1,
      pembeli: { Ani: { tahap: 'toko' }, Budi: { tahap: 'toko' } },
      pesanan: [],
      tunggu: [],
    },
    aksi: [
      { jenis: 'lihat', oleh: 'Ani', tombol: 'Lihat kemeja' },
      { jenis: 'lihat', oleh: 'Budi', tombol: 'Lihat kemeja', petunjuk: 'Sekarang giliran Budi.' },
      { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar', petunjuk: 'Keduanya melihat stok 1. Ani lebih cepat.' },
      { jenis: 'bayar', oleh: 'Budi', tombol: 'Bayar', petunjuk: 'Layar Budi masih menulis stok 1.' },
    ],
    jalankan: function (k, aksi, aturanAktif, pilihan) {
      var p = k.pembeli[aksi.oleh];
      if (aksi.jenis === 'lihat') {
        p.tahap = 'lihat';
        p.stokTerlihat = k.stok;
        k.kabar = aksi.oleh + ' melihat stok ' + k.stok + '. Belum ada yang berubah di catatan.';
        return;
      }
      var stokAcuan = aturanAktif ? k.stok : p.stokTerlihat;
      if (stokAcuan < 1) {
        p.tahap = pilihan === 'tawarkan-mirip' ? 'mirip' : 'tunggu';
        if (p.tahap === 'tunggu') k.tunggu.push([aksi.oleh, KEMEJA.nama]);
        k.kabar = 'Stok dicek lagi dan ternyata sudah 0. Uang ' + aksi.oleh + ' tidak ditarik.' +
          (p.tahap === 'tunggu' ? ' Namanya masuk daftar tunggu.' : '');
        return;
      }
      k.stok -= 1;
      p.tahap = 'lunas';
      k.pesanan.push([String(102 + k.pesanan.length), aksi.oleh, 'Lunas']);
      k.kabar = aturanAktif
        ? 'Stok dicek lagi dan masih ada. Pesanan ' + aksi.oleh + ' dicatat, stok berkurang satu.'
        : 'Toko percaya pada stok yang tadi tampil di layar ' + aksi.oleh + '. Pesanan dicatat, stok berkurang satu.';
    },
    hasilWajib: function (k) {
      return k.stok === 0 && k.pesanan.length === 1;
    },
    layar: function (k, orang) {
      var p = k.pembeli[orang];
      if (p.tahap === 'toko') return layarKemeja({});
      if (p.tahap === 'lihat') return layarKemeja({ baris: [['Stok', p.stokTerlihat]] });
      if (p.tahap === 'lunas') return layarKemeja({ pesan: { jenis: 'sukses', teks: 'Pembayaran berhasil. Kemejanya segera dikirim.' } });
      if (p.tahap === 'mirip') return { judul: 'Baru saja habis. Mungkin suka ini?', daftar: [LINEN, DENIM], pesan: { teks: 'Uang Anda tidak ditarik.' } };
      return layarKemeja({ pesan: { teks: 'Baru saja habis. Uang Anda tidak ditarik. Kami kabari kalau ada lagi.' } });
    },
    catatan: function (k) {
      var daftar = [
        tabelBarang(k.stok),
        { judul: 'Pesanan', kolom: ['Nomor', 'Pembeli', 'Status'], baris: k.pesanan },
      ];
      if (k.tunggu.length) daftar.push({ judul: 'Daftar tunggu', kolom: ['Pembeli', 'Barang'], baris: k.tunggu });
      return daftar;
    },
    masalah: { judul: 'Satu kemeja terjual dua kali', isi: 'Stok menjadi -1. Ani dan Budi sama-sama sudah membayar, tetapi salah satu tidak akan menerima barang.' },
    pertanyaan: 'Apa yang dilihat pembeli yang kehabisan?',
    pilihan: [
      { id: 'daftar-tunggu', judul: 'Kabari kalau ada lagi', akibat: 'Budi masuk daftar tunggu. Toko perlu mencatat namanya dan mengirim kabar saat stok datang.', saran: true },
      { id: 'tawarkan-mirip', judul: 'Tawarkan baju yang mirip', akibat: 'Budi bisa langsung belanja yang lain. Toko tidak tahu siapa yang masih menunggu kemeja ini.' },
    ],
    beres: { judul: 'Hanya satu yang terjual', isi: 'Ani mendapat kemejanya. Budi langsung tahu barangnya habis, dan uangnya tidak ditarik.' },
    pahami: {
      perumpamaan: 'Seperti kasir yang melihat rak sekali lagi sebelum menerima uang, bukan mengandalkan ingatan tadi pagi.',
      istilah: [{ nama: 'race condition', arti: 'Dua orang berebut hal yang sama pada waktu hampir bersamaan, dan hasilnya tergantung siapa yang lebih cepat.' }],
      dicatat: 'Sisa stok setiap barang, dan pesanan siapa yang mendapatkannya.',
      dicek: 'Saat tombol Bayar ditekan, stok dicek dan dikurangi dalam satu gerakan, sehingga tidak ada yang bisa menyela.',
    },
  };

  var bayarDuaKali = {
    id: 'bayar-dua-kali',
    judul: 'Tombol bayar ditekan dua kali',
    cerita: 'Internet Ani sedang lambat. Layarnya masih berputar, jadi Ani menekan tombol Bayar lagi.',
    wajib: true,
    aturan: 'Satu pesanan hanya bisa dibayar sekali.',
    alasan: 'Uang pembeli tidak boleh ditarik dua kali untuk pesanan yang sama.',
    awal: { tekan: 0, status: 'Menunggu bayar', pembayaran: [] },
    aksi: [
      { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar Rp185.000' },
      { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar Rp185.000', petunjuk: 'Layarnya masih berputar, dan Ani tidak sabar.' },
    ],
    jalankan: function (k, aksi, aturanAktif) {
      k.tekan += 1;
      if (aturanAktif && k.status === 'Lunas') {
        k.kabar = 'Pesanan 104 ternyata sudah lunas. Tekanan kedua tidak menarik uang lagi.';
        return;
      }
      k.pembayaran.push(['104', rupiah(HARGA)]);
      k.status = 'Lunas';
      k.kabar = k.tekan === 1
        ? 'Uang sudah masuk dan pesanan lunas, tetapi kabarnya belum sampai ke layar Ani.'
        : 'Toko mengira ini pembayaran baru, jadi uang Ani ditarik lagi.';
    },
    hasilWajib: function (k) {
      return k.pembayaran.length === 1 && k.status === 'Lunas';
    },
    layar: function (k) {
      if (k.tekan === 0) return layarKemeja({ judul: 'Pesanan 104', baris: [['Status', 'Menunggu bayar']] });
      if (k.tekan === 1) return layarKemeja({ judul: 'Pesanan 104', pesan: { teks: 'Sedang memproses…' } });
      var ditarik = ['Uang ditarik', rupiah(HARGA * k.pembayaran.length)];
      return layarKemeja({
        judul: 'Pesanan 104',
        baris: [ditarik],
        pesan: k.pembayaran.length > 1
          ? { jenis: 'bahaya', teks: 'Satu kemeja, tetapi uangnya ditarik dua kali.' }
          : { jenis: 'sukses', teks: 'Pesanan ini sudah lunas. Terima kasih, Ani.' },
      });
    },
    catatan: function (k) {
      return [
        { judul: 'Pesanan', kolom: ['Nomor', 'Pembeli', 'Status'], baris: [['104', 'Ani', k.status]] },
        {
          judul: 'Pembayaran',
          kolom: ['Pesanan', 'Jumlah'],
          baris: k.pembayaran.map(function (b, i) { return [b[0], i > 0 ? { teks: b[1], bahaya: true } : b[1]]; }),
        },
      ];
    },
    masalah: { judul: 'Ani membayar dua kali', isi: 'Ada dua pembayaran untuk satu pesanan. Ani kehilangan Rp185.000 dan toko harus mengurus keluhannya.' },
    beres: { judul: 'Uang hanya ditarik sekali', isi: 'Berapa kali pun tombolnya ditekan, pesanan 104 tetap dibayar satu kali.' },
    pahami: {
      perumpamaan: 'Seperti menekan tombol lift berkali-kali. Liftnya tetap datang satu kali.',
      istilah: [{ nama: 'idempoten', arti: 'Perintah yang sama boleh dikirim berkali-kali, tetapi hasilnya tetap sama seperti dikirim sekali.' }],
      dicatat: 'Setiap pembayaran menyebut nomor pesanannya, dan satu nomor hanya boleh punya satu pembayaran yang berhasil.',
      dicek: 'Sebelum menarik uang, backend melihat apakah pesanan itu sudah lunas. Kalau sudah, cukup tunjukkan hasilnya.',
    },
  };

  var bayarSetelahBatal = {
    id: 'bayar-setelah-batal',
    judul: 'Uang masuk setelah pesanan dibatalkan',
    cerita: 'Ani sudah transfer, tetapi bank lambat memberi kabar. Ani mengira gagal, lalu membatalkan pesanannya.',
    aturan: 'Uang yang masuk untuk pesanan batal selalu diurus.',
    awal: { stok: 3, status: 'Menunggu bayar', transfer: 'belum' },
    aksi: [
      { jenis: 'transfer', oleh: 'Ani', tombol: 'Transfer' },
      { jenis: 'batal', oleh: 'Ani', tombol: 'Batalkan', petunjuk: 'Kabar dari bank belum datang.' },
      { jenis: 'kabar', oleh: 'Bank', tombol: 'Kabari toko', petunjuk: 'Bank baru selesai memproses.' },
    ],
    jalankan: function (k, aksi, aturanAktif, pilihan) {
      if (aksi.jenis === 'transfer') {
        k.transfer = 'diproses';
        k.kabar = 'Ani sudah mengirim uang, tetapi toko belum tahu. Catatannya belum berubah.';
      } else if (aksi.jenis === 'batal') {
        k.status = 'Dibatalkan';
        k.kabar = 'Pesanan dibatalkan. Toko masih belum tahu ada uang di jalan.';
      } else if (!aturanAktif) {
        k.transfer = 'diterima';
        k.kabar = 'Uang dicatat masuk, tetapi pesanannya sudah batal. Tidak ada yang mengurusnya.';
      } else if (pilihan === 'lanjutkan-pesanan' && k.stok > 0) {
        k.transfer = 'diterima';
        k.status = 'Lunas';
        k.stok -= 1;
        k.kabar = 'Pesanan ternyata batal, tetapi stok masih ada. Pesanan dilanjutkan dan stok berkurang satu.';
      } else {
        k.transfer = 'dikembalikan';
        k.kabar = 'Pesanan ternyata batal, jadi uangnya langsung dikirim balik ke Ani.';
      }
    },
    hasilWajib: function (k) {
      return (k.transfer === 'dikembalikan' && k.status === 'Dibatalkan' && k.stok === 3) ||
        (k.transfer === 'diterima' && k.status === 'Lunas' && k.stok === 2);
    },
    layar: function (k, orang) {
      if (orang === 'Bank') {
        if (k.transfer === 'belum') return { judul: 'Transfer masuk', pesan: { teks: 'Belum ada transfer.' } };
        var status = { diproses: 'Sedang diproses', diterima: 'Diterima toko', dikembalikan: 'Dikembalikan' }[k.transfer];
        return { judul: 'Transfer masuk', baris: [['Dari', 'Ani'], ['Jumlah', rupiah(HARGA)], ['Status', status]] };
      }
      var isi = { judul: 'Pesanan 105', baris: [['Status', k.status]] };
      if (k.status === 'Menunggu bayar' && k.transfer === 'diproses') isi.pesan = { teks: 'Menunggu kabar dari bank…' };
      if (k.status === 'Lunas') isi.pesan = { jenis: 'sukses', teks: 'Uang diterima. Pesanan Anda dilanjutkan.' };
      if (k.status === 'Dibatalkan' && k.transfer === 'diterima') isi.pesan = { jenis: 'bahaya', teks: 'Uang terkirim, tetapi tidak ada barang.' };
      if (k.transfer === 'dikembalikan') isi.pesan = { jenis: 'sukses', teks: 'Uang Anda dikembalikan penuh.' };
      return layarKemeja(isi);
    },
    catatan: function (k) {
      var bayar = [];
      if (k.transfer === 'diterima') bayar.push(['105', rupiah(HARGA), k.status === 'Dibatalkan' ? { teks: 'Masuk', bahaya: true } : 'Masuk']);
      if (k.transfer === 'dikembalikan') bayar.push(['105', rupiah(HARGA), 'Dikembalikan']);
      return [
        tabelBarang(k.stok),
        { judul: 'Pesanan', kolom: ['Nomor', 'Pembeli', 'Status'], baris: [['105', 'Ani', k.status]] },
        { judul: 'Pembayaran', kolom: ['Pesanan', 'Jumlah', 'Status'], baris: bayar },
      ];
    },
    masalah: { judul: 'Uangnya masuk, barangnya tidak ada', isi: 'Toko memegang Rp185.000 milik Ani untuk pesanan yang sudah batal, dan tidak ada yang tahu harus berbuat apa.' },
    pertanyaan: 'Uangnya mau diapakan?',
    pilihan: [
      { id: 'kembalikan-uang', judul: 'Kembalikan uangnya', akibat: 'Pesanan tetap batal, sesuai permintaan Ani. Toko mungkin menanggung biaya transfer balik.', saran: true },
      { id: 'lanjutkan-pesanan', judul: 'Lanjutkan pesanannya', akibat: 'Penjualan tidak hilang, tetapi Ani bisa bingung karena sudah membatalkan. Kalau stok habis, uangnya tetap dikembalikan.' },
    ],
    beres: { judul: 'Uang Ani jelas nasibnya', isi: 'Pesanan dan pembayaran sekarang cocok. Tidak ada uang yang menggantung.' },
    pahami: {
      perumpamaan: 'Seperti paket yang datang setelah penerimanya pindah. Harus ada aturan: dikirim balik atau diteruskan, bukan ditumpuk di gudang.',
      istilah: [{ nama: 'webhook', arti: 'Kabar otomatis dari bank ke toko. Datangnya bisa terlambat, jadi keadaannya mungkin sudah berubah.' }],
      dicatat: 'Status pesanan dan status pembayaran dicatat terpisah, supaya terlihat kalau keduanya tidak cocok.',
      dicek: 'Saat kabar dari bank datang, backend melihat status pesanan terbaru dulu, baru menentukan nasib uangnya.',
    },
  };

  return {
    toko: { nama: 'Toko Benang', warna: '#27408b' },
    belanjaNormal: belanjaNormal,
    kejadian: [stokTerakhir, bayarDuaKali, bayarSetelahBatal],
  };
})();
