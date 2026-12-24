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
