  // Tujuh pola masalah yang ada di hampir semua aplikasi. AI hanya menulis ceritanya di play/aplikasi.json,
  // sedangkan jalannya kejadian tetap di sini. Jadi setiap cerita pasti gagal tanpa aturan dan berhasil dengan aturan.
  var POLA = {
    // Dua orang mengambil satu hal.
    rebutan: function (x) {
      var pertama = x.orang[0];
      return {
        awal: { pemilik: [], layar: {} },
        aksi: x.orang.map(function (o) { return { jenis: 'ambil', oleh: o, tombol: x.tombol }; }),
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aturanAktif && kondisi.pemilik.length) {
            kondisi.layar[aksi.oleh] = 'terlambat';
            kondisi.kabar = 'Backend memeriksa lagi tepat saat menyimpan. Sudah ada pemiliknya, jadi yang kedua ditolak.';
            return;
          }
          kondisi.pemilik.push(aksi.oleh);
          kondisi.layar[aksi.oleh] = 'dapat';
          kondisi.kabar = kondisi.pemilik.length > 1 ? 'Layarnya masih menulis tersedia, jadi yang kedua ikut disimpan.' : 'Yang pertama disimpan. Layar orang kedua belum tahu.';
        },
        hasilWajib: function (kondisi) { return kondisi.pemilik.length === 1 && kondisi.pemilik[0] === pertama; },
        layar: function (kondisi, orang) {
          var hasil = kondisi.layar[orang];
          return {
            judul: 'Pilihan Anda', gambar: x.gambar || '📌', nama: x.hal, baris: hasil ? [] : [['Keadaan', 'Tersedia']],
            pesan: !hasil ? null : hasil === 'dapat' ? sukses('Berhasil. Ini milik Anda.') : info(x.ditolak || 'Baru saja diambil orang lain. Silakan pilih yang lain.'),
          };
        },
        catatan: function (kondisi) { return [tabel('Pemilik', ['Yang terbatas', 'Milik'], kondisi.pemilik.map(function (p, i) { return [x.hal, i ? awas(p) : p]; }))]; },
        pahami: {
          perumpamaan: 'Satu kunci ruangan di meja depan. Siapa yang mengambil lebih dulu, dia yang masuk.',
          istilah: [{ nama: 'race condition', arti: 'Dua permintaan datang hampir bersamaan, dan hasilnya tergantung siapa yang lebih cepat.' }],
          dicatat: 'Larangan dua pemilik dipasang di database, bukan hanya di layar.',
          dicek: 'Kirim sepuluh permintaan sekaligus. Yang berhasil harus tepat satu.',
        },
      };
    },
    // Satu hal dikerjakan dua kali.
    berulang: function (x) {
      return {
        awal: { tekan: 0, hasil: 0 },
        aksi: [{ jenis: 'tekan', oleh: x.orang[0], tombol: x.tombol }, { jenis: 'tekan', oleh: x.orang[0], tombol: x.tombol, petunjuk: 'Layarnya diam karena internet lambat.' }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          kondisi.tekan += 1;
          if (aturanAktif && kondisi.hasil) {
            kondisi.kabar = 'Permintaannya membawa kode yang sama dengan tadi. Backend menjawab "sudah", tanpa mengerjakannya lagi.';
            return;
          }
          kondisi.hasil += 1;
          kondisi.kabar = kondisi.hasil > 1 ? 'Backend mengira ini permintaan baru, lalu mengerjakannya lagi.' : 'Sudah dikerjakan, tetapi jawabannya belum sampai ke layar.';
        },
        hasilWajib: function (kondisi) { return kondisi.tekan === 2 && kondisi.hasil === 1; },
        layar: function (kondisi) {
          return {
            judul: x.hal, gambar: x.gambar || '👆', baris: [['Sudah ditekan', kondisi.tekan + ' kali']],
            pesan: !kondisi.tekan ? null : kondisi.tekan < 2 ? info('Sebentar...') : kondisi.hasil > 1 ? bahaya('Terjadi dua kali.') : sukses('Terjadi satu kali.'),
          };
        },
        catatan: function (kondisi) {
          var baris = [];
          for (var i = 0; i < kondisi.hasil; i++) baris.push([String(i + 1), i ? awas(x.hal) : x.hal]);
          return [tabel('Yang tercatat', ['Nomor', 'Isi'], baris)];
        },
        pahami: {
          perumpamaan: 'Menekan tombol lift dua kali tidak memanggil dua lift.',
          istilah: [{ nama: 'idempoten', arti: 'Dikerjakan sekali atau sepuluh kali, hasilnya sama.' }],
          dicatat: 'Setiap permintaan membawa kode dari layar, dan kode itu tidak boleh kembar di database.',
          dicek: 'Kirim permintaan yang sama dua kali bersamaan. Hasilnya harus tetap satu.',
        },
      };
    },
    // Jumlah yang diminta melewati batasnya.
    batas: function (x) {
      var satuan = x.satuan ? ' ' + x.satuan : '';
      return {
        awal: { terpakai: x.sudah, diminta: false, ditolak: false },
        aksi: [{ jenis: 'minta', oleh: x.orang[0], tombol: x.tombol }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          kondisi.diminta = true;
          if (aturanAktif && kondisi.terpakai + x.minta > x.batas) {
            kondisi.ditolak = true;
            kondisi.kabar = 'Backend menghitung lagi dari catatan, bukan dari layar. Permintaannya melewati batas, jadi ditolak.';
            return;
          }
          kondisi.terpakai += x.minta;
          kondisi.kabar = 'Permintaannya langsung disimpan. Tidak ada yang menghitung batasnya.';
        },
        hasilWajib: function (kondisi) { return kondisi.diminta && kondisi.terpakai <= x.batas; },
        layar: function (kondisi) {
          return {
            judul: x.hal, gambar: x.gambar || '📏', baris: [['Yang diminta', x.minta + satuan]],
            batang: [{ nama: 'Terpakai', isi: kondisi.terpakai, batas: x.batas, satuan: x.satuan }],
            pesan: !kondisi.diminta ? null : kondisi.ditolak ? info(x.ditolak || 'Melewati batas, jadi belum bisa disimpan.') : bahaya('Tersimpan, padahal melewati batas.'),
          };
        },
        catatan: function (kondisi) {
          return [tabel(x.hal, ['Batasnya', 'Terpakai'], [[x.batas + satuan, kondisi.terpakai > x.batas ? awas(kondisi.terpakai + satuan) : kondisi.terpakai + satuan]])];
        },
        pahami: {
          perumpamaan: 'Lift menolak berangkat kalau terlalu berat, walaupun semua orang sudah masuk.',
          istilah: [{ nama: 'validasi', arti: 'Backend memeriksa isi permintaan sebelum menyimpannya.' }],
          dicatat: 'Batasnya disimpan di satu tempat, dan jumlah yang terpakai dihitung dari catatan.',
          dicek: 'Coba tepat di batas, lalu satu di atasnya. Yang pertama diterima, yang kedua ditolak.',
        },
      };
    },
    // Langkah dikerjakan sebelum syaratnya selesai.
    urutan: function (x) {
      return {
        awal: { ditekan: false, selesai: false },
        aksi: [{ jenis: 'lanjut', oleh: x.orang[0], tombol: x.tombol }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          kondisi.ditekan = true;
          kondisi.selesai = !aturanAktif;
          kondisi.kabar = aturanAktif ? 'Backend melihat syaratnya belum selesai, jadi langkah ini ditolak.' : 'Langkahnya langsung dijalankan. Tidak ada yang memeriksa syaratnya.';
        },
        hasilWajib: function (kondisi) { return kondisi.ditekan && !kondisi.selesai; },
        layar: function (kondisi) {
          return {
            judul: x.hal, gambar: x.gambar || '🪜', baris: [[x.syarat, 'Belum']],
            pesan: !kondisi.ditekan ? null : kondisi.selesai ? bahaya('Sudah dijalankan, padahal syaratnya belum selesai.') : info(x.ditolak || 'Selesaikan syaratnya dulu.'),
          };
        },
        catatan: function (kondisi) { return [tabel('Langkah', ['Langkah', 'Status'], [[x.syarat, 'Belum'], [x.tombol, kondisi.selesai ? awas('Selesai') : 'Belum dijalankan']])]; },
        pahami: {
          perumpamaan: 'Pintu pesawat ditutup dulu, baru pesawatnya bergerak.',
          istilah: [{ nama: 'status', arti: 'Tanda sampai di mana sebuah pekerjaan. Setiap status hanya boleh pindah ke status tertentu.' }],
          dicatat: 'Status dan urutannya, lengkap dengan siapa yang boleh memindahkannya.',
          dicek: 'Lompati satu langkah lewat alamat backend, tanpa menekan tombol. Harus ditolak.',
        },
      };
    },
    // Isinya berubah dan tidak ada yang tahu sebabnya.
    'tanpa-jejak': function (x) {
      return {
        awal: { isi: x.dari, jejak: [], tahu: null },
        aksi: [{ jenis: 'ubah', oleh: x.orang[0], tombol: x.tombol }, { jenis: 'tanya', oleh: x.orang[1], tombol: 'Cari tahu kenapa berubah' }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'ubah') {
            kondisi.isi = x.menjadi;
            if (aturanAktif) kondisi.jejak.push([x.orang[0], x.dari, x.menjadi]);
            kondisi.kabar = aturanAktif ? 'Isinya berubah, dan satu baris riwayat ikut ditulis: siapa, kapan, dari berapa, dan alasannya.' : 'Isi yang lama ditimpa. Tidak ada yang mencatat perubahannya.';
            return;
          }
          kondisi.tahu = kondisi.jejak.length > 0;
          kondisi.kabar = kondisi.tahu ? 'Riwayatnya menunjukkan siapa yang mengubah dan alasannya.' : 'Yang tersisa hanya isi terakhir. Semua orang bisa saling menyalahkan.';
        },
        hasilWajib: function (kondisi) { return kondisi.isi === x.menjadi && kondisi.tahu === true; },
        layar: function (kondisi, orang) {
          return {
            judul: x.hal, gambar: x.gambar || '✏️', baris: [['Isi sekarang', kondisi.isi]],
            pesan: orang !== x.orang[1] || kondisi.tahu === null ? null : kondisi.tahu ? sukses('Ada riwayatnya, lengkap dengan alasan.') : bahaya('Tidak ada yang tahu siapa yang mengubahnya.'),
          };
        },
        catatan: function (kondisi) { return [tabel('Riwayat perubahan', ['Oleh', 'Dari', 'Menjadi'], kondisi.jejak)]; },
        pahami: {
          perumpamaan: 'Buku kas yang salah tidak dihapus. Barisnya dicoret, lalu ditulis baris baru di bawahnya.',
          istilah: [{ nama: 'audit log', arti: 'Riwayat perubahan yang hanya bisa ditambah, tidak bisa diubah.' }],
          dicatat: 'Siapa, kapan, isi lama, isi baru, dan alasannya, untuk setiap perubahan penting.',
          dicek: 'Ubah satu isi, lalu buka riwayatnya. Isi lama dan nama pengubahnya harus terlihat.',
        },
      };
    },
    // Yang tidak berhak bisa melihat.
    'salah-orang': function (x) {
      var pemilik = x.orang[0];
      var lain = x.orang[1];
      return {
        orang: [lain],
        awal: { dibuka: '', akses: [] },
        aksi: [{ jenis: 'buka', oleh: lain, tombol: x.tombol || 'Ganti nomor di alamat web' }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          kondisi.dibuka = aturanAktif ? 'ditolak' : 'terbuka';
          kondisi.akses.push([lain, x.hal, aturanAktif ? 'Ditolak, bukan miliknya' : awas('Boleh')]);
          kondisi.kabar = aturanAktif ? 'Backend mencocokkan pemiliknya di setiap permintaan. Yang bukan miliknya dijawab "tidak ditemukan".' : 'Backend hanya mencari nomornya. Ia tidak bertanya siapa yang meminta.';
        },
        hasilWajib: function (kondisi) { return kondisi.dibuka === 'ditolak'; },
        layar: function (kondisi) {
          if (kondisi.dibuka === 'terbuka') return { judul: x.hal, gambar: '👀', baris: [['Milik', pemilik], [x.rahasia, 'Terlihat']], pesan: bahaya('Ini bukan milik Anda, tetapi terbuka.') };
          return { judul: kondisi.dibuka ? 'Tidak ditemukan' : 'Halaman Anda', gambar: kondisi.dibuka ? '🔒' : '🙂', pesan: kondisi.dibuka ? info('Alamat ini tidak bisa Anda buka.') : null };
        },
        catatan: function (kondisi) { return [tabel('Permintaan yang masuk', ['Dari', 'Yang diminta', 'Jawaban backend'], kondisi.akses)]; },
        pahami: {
          perumpamaan: 'Resepsionis hotel meminta nama tamu, tidak langsung memberi kunci untuk nomor kamar yang disebut.',
          istilah: [{ nama: 'hak akses', arti: 'Daftar siapa boleh melihat dan mengubah apa. Yang tidak tertulis berarti tidak boleh.' }],
          dicatat: 'Setiap catatan pribadi punya pemilik, dan setiap pencarian menyebut pemilik itu.',
          dicek: 'Masuk sebagai orang lain, lalu buka alamatnya langsung. Jawabannya harus "tidak ditemukan".',
        },
      };
    },
    // Berhenti bekerja tanpa kabar.
    'gagal-diam': function (x) {
      return {
        awal: { jalan: false, terkirim: false, coba: 0, tahu: false },
        aksi: [{ jenis: 'jalan', oleh: 'Aplikasi', tombol: x.tombol }, { jenis: 'periksa', oleh: x.orang[0], tombol: 'Buka daftar pekerjaan' }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'jalan') {
            kondisi.jalan = true;
            kondisi.coba = aturanAktif ? 3 : 1;
            kondisi.terkirim = Boolean(aturanAktif);
            kondisi.kabar = aturanAktif ? 'Dua kali gagal, lalu berhasil di percobaan ketiga. Semuanya tercatat.' : 'Layanan di luar sedang mati. Pekerjaannya gagal, lalu dilupakan.';
            return;
          }
          kondisi.tahu = Boolean(aturanAktif);
          kondisi.kabar = aturanAktif ? 'Daftarnya menunjukkan mana yang selesai, menunggu, dan gagal.' : 'Tidak ada tanda apa pun. Masalahnya baru ketahuan kalau ada yang mengeluh.';
        },
        hasilWajib: function (kondisi) { return kondisi.terkirim && kondisi.tahu; },
        layar: function (kondisi, orang) {
          if (orang === 'Aplikasi') return { judul: x.hal, gambar: x.gambar || '📨', baris: [['Percobaan', kondisi.coba + ' kali']], pesan: !kondisi.jalan ? null : kondisi.terkirim ? sukses('Akhirnya berhasil.') : info('Layanan di luar tidak menjawab.') };
          return { judul: 'Daftar pekerjaan', gambar: '🗒️', pesan: kondisi.kabar && kondisi.jalan && (kondisi.tahu ? sukses('Semua pekerjaan terlihat keadaannya.') : info('Belum ada kabar masalah.')) };
        },
        catatan: function (kondisi) { return [tabel('Pekerjaan', ['Pekerjaan', 'Keadaan'], kondisi.jalan ? [[x.hal, kondisi.terkirim ? 'Selesai di percobaan ketiga' : awas('Hilang tanpa catatan')]] : [])]; },
        pahami: {
          perumpamaan: 'Kurir yang tidak menemukan alamat kembali lagi besok, lalu menelepon Anda. Ia tidak membuang paketnya.',
          istilah: [{ nama: 'antrean', arti: 'Daftar pekerjaan yang dicoba lagi sampai selesai, atau sampai ada orang yang diberi tahu.' }],
          dicatat: 'Setiap pekerjaan keluar punya keadaan, jumlah percobaan, dan kapan dicoba lagi.',
          dicek: 'Matikan layanan luarnya, jalankan pekerjaannya, lalu nyalakan lagi. Pekerjaannya harus selesai sendiri.',
        },
      };
    },
  };
  // Cerita dari aplikasi.json digabung dengan jalannya kejadian.
  function dariPola(x) {
    var bawaan = { 'tanpa-jejak': ['Admin', 'Ani'], 'gagal-diam': ['Admin'] }[x.pola] || ['Ani', 'Budi'];
    var k = POLA[x.pola](Object.assign({ orang: bawaan }, x));
    k.id = x.id;
    k.judul = x.judul;
    k.cerita = x.cerita;
    k.aturan = x.aturan;
    k.alasan = x.akibat;
    k.wajib = x.wajib || x.pola === 'salah-orang' || Boolean(x.pilihan);
    k.masalah = { judul: 'Ini yang terjadi tanpa aturan', isi: x.akibat };
    k.beres = { judul: 'Masalahnya tidak terjadi lagi', isi: x.aturan };
    if (x.pilihan) {
      k.pertanyaan = x.pertanyaan;
      k.pilihan = x.pilihan;
    }
    return k;
  }
