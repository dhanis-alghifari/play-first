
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
