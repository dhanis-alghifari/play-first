  // Backend dan keamanan untuk aplikasi apa saja. Yang tidak berlaku untuk aplikasinya dilewati menurut "ciri".
  function permintaan(baris) { return tabel('Permintaan yang masuk', ['Dari', 'Isinya', 'Jawaban backend'], baris); }

  globalThis.PlayModel = {
    toko: { nama: APLIKASI.nama, warna: APLIKASI.warna },
    tahap: 'Backend',
    penutup: 'Ini keputusan untuk aplikasi Anda',
    papan: { kiri: 'Layar aplikasi', kanan: 'Catatan backend' },
    pemanasan: { jejak: 'Hari biasa', lanjut: 'Kalau semua orang jujur, semuanya aman. Sekarang Anda menjadi orang iseng.' },
    label: { dicatat: 'Yang disiapkan di backend', dicek: 'Cara mengujinya' },
    ceritakan: 'Data apa di aplikasi Anda yang paling tidak boleh dilihat orang lain, dan siapa yang boleh?',

    belanjaNormal: {
      judul: 'Setiap tombol mengirim permintaan',
      cerita: 'Layar hanya meminta. Backend yang memutuskan boleh atau tidak.',
      awal: { masuk: [] },
      aksi: [{ jenis: 'buka', oleh: 'Ani', tombol: 'Buka milik saya' }],
      jalankan: function (kondisi) {
        kondisi.masuk.push(['Ani', W.isian, 'Boleh']);
        kondisi.kabar = 'Backend memeriksa permintaannya, lalu mengirim isinya ke layar.';
      },
      hasilWajib: function (kondisi) { return kondisi.masuk.length === 1; },
      layar: function (kondisi) { return { judul: 'Milik saya', gambar: '📄', nama: kondisi.masuk.length ? W.isian : '', pesan: kondisi.masuk.length ? sukses('Terbuka.') : null }; },
      catatan: function (kondisi) { return [permintaan(kondisi.masuk)]; },
      beres: { judul: 'Satu permintaan, satu pengecekan', isi: 'Layar bertanya dan backend menjawab. Itu saja cara kerjanya.' },
    },

    kejadian: [
      CIRI.akun && dariPola({
        id: 'aman-milik-orang', pola: 'salah-orang', orang: ['Ani', 'Budi'], hal: W.isian, rahasia: W.rahasia,
        judul: 'Budi membuka milik Ani',
        cerita: 'Alamat halaman Budi berakhir dengan angka 102. Ia penasaran dan menggantinya menjadi 101.',
        aturan: 'Setiap orang hanya bisa membuka miliknya, dan backend memeriksanya setiap kali.',
        akibat: 'Data pribadi Ani terbaca orang lain, dan tidak ada yang sadar.',
      }),
      CIRI.akun && CIRI.pengelola && {
        id: 'aman-peran',
        judul: 'Orang biasa memakai tombol pengelola',
        cerita: 'Tombol "' + W.aksiPengelola + '" tidak terlihat oleh Budi. Ia mengirim perintahnya langsung ke backend.',
        wajib: true,
        aturan: 'Peran dicek backend di setiap permintaan, bukan hanya dengan menyembunyikan tombol.',
        alasan: 'Tombol yang tersembunyi tetap punya alamat yang bisa ditebak.',
        awal: { masuk: [], berhasil: null },
        aksi: [{ jenis: 'kirim', oleh: 'Budi', tombol: 'Kirim perintah pengelola' }],
        jalankan: function (kondisi, aksi, aturanAktif) {
          kondisi.berhasil = !aturanAktif;
          kondisi.masuk.push(['Budi', W.aksiPengelola, aturanAktif ? 'Ditolak, bukan pengelola' : awas('Boleh')]);
          kondisi.kabar = aturanAktif ? 'Backend melihat peran Budi: orang biasa. Permintaannya ditolak.' : 'Backend tidak bertanya siapa yang meminta.';
        },
        hasilWajib: function (kondisi) { return kondisi.berhasil === false; },
        layar: function (kondisi) {
          return {
            judul: 'Akun Budi', gambar: kondisi.berhasil ? '🔓' : '🙂', baris: [['Peran', 'Orang biasa']],
            pesan: kondisi.berhasil === null ? null : kondisi.berhasil ? bahaya('Perintahnya dijalankan.') : info('Anda tidak boleh melakukan ini.'),
          };
        },
        catatan: function (kondisi) { return [permintaan(kondisi.masuk)]; },
        masalah: { judul: 'Siapa pun bisa menjadi pengelola', isi: 'Tombolnya memang disembunyikan, tetapi pintunya tidak dikunci.' },
        beres: { judul: 'Pintunya terkunci', isi: 'Alamatnya boleh ditebak, tetapi backend tetap menanyakan perannya.' },
        pahami: {
          perumpamaan: 'Pintu gudang tanpa papan nama tetap harus dikunci.',
          istilah: [{ nama: 'hak akses (role)', arti: 'Daftar siapa boleh melakukan apa. Yang tidak tertulis berarti tidak boleh.' }],
          dicatat: 'Setiap alamat backend punya keterangan siapa yang boleh memakainya.',
          dicek: 'Masuk sebagai orang biasa, lalu kirim perintah pengelola langsung ke backend. Harus ditolak.',
        },
      },
      (CIRI.akun || CIRI.uang) && {
        id: 'aman-angka-layar',
        judul: 'Angka di layar diubah sebelum dikirim',
        cerita: 'Isi halaman bisa diubah siapa saja lewat browser. Orang iseng mengganti satu angka, lalu mengirimnya.',
        wajib: true,
        aturan: 'Angka penting dihitung backend dari catatannya sendiri, bukan diambil dari layar.',
        alasan: 'Layar ada di tangan pengguna, jadi isinya tidak bisa dipercaya begitu saja.',
        awal: { layar: W.angkaAsli, simpan: '', masuk: [] },
        aksi: [
          { jenis: 'ubah', oleh: 'Orang iseng', tombol: 'Ganti angkanya di browser' },
          { jenis: 'kirim', oleh: 'Orang iseng', tombol: 'Kirim' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'ubah') {
            kondisi.layar = W.angkaPalsu;
            kondisi.kabar = 'Yang berubah baru layarnya sendiri. Backend belum menerima apa-apa.';
            return;
          }
          kondisi.simpan = aturanAktif ? W.angkaAsli : W.angkaPalsu;
          kondisi.masuk.push(['Orang iseng', W.angkaPalsu, aturanAktif ? 'Angkanya diabaikan' : awas('Dipercaya')]);
          kondisi.kabar = aturanAktif ? 'Backend mengabaikan angka dari layar dan memakai catatannya sendiri.' : 'Backend menyimpan angka yang dikirim layar.';
        },
        hasilWajib: function (kondisi) { return kondisi.simpan === W.angkaAsli; },
        layar: function (kondisi) {
          return {
            judul: 'Layar orang iseng', gambar: '🖥️', baris: [[W.angka, kondisi.layar]],
            pesan: !kondisi.simpan ? null : kondisi.simpan === W.angkaPalsu ? bahaya('Angka palsunya diterima.') : info('Angka palsunya tidak berpengaruh.'),
          };
        },
        catatan: function (kondisi) { return [permintaan(kondisi.masuk), tabel('Yang disimpan', [W.angka], kondisi.simpan ? [[kondisi.simpan === W.angkaPalsu ? awas(kondisi.simpan) : kondisi.simpan]] : [])]; },
        masalah: { judul: 'Angka palsu masuk ke catatan', isi: 'Di layar pengelola semuanya terlihat wajar, karena angkanya memang tersimpan begitu.' },
        beres: { judul: 'Catatannya tetap benar', isi: 'Layar boleh diubah sesukanya. Yang dipakai tetap angka dari backend.' },
        pahami: {
          perumpamaan: 'Juri menghitung sendiri nilainya, bukan percaya pada angka yang ditulis peserta.',
          istilah: [{ nama: 'validasi di server', arti: 'Isi permintaan diperiksa dan dihitung ulang di backend, walaupun layar sudah memeriksanya.' }],
          dicatat: 'Daftar angka yang hanya boleh dihitung backend.',
          dicek: 'Kirim angka palsu langsung ke backend. Yang tersimpan harus tetap angka yang benar.',
        },
      },
      CIRI.akun && {
        id: 'aman-tebak-password',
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
        masalah: { judul: 'Akun Ani dibobol', isi: 'Semua yang bisa dibuka Ani sekarang bisa dibuka orang itu juga.' },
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
      CIRI.akun && {
        id: 'aman-password-bocor',
        judul: 'Catatan pengguna dicuri orang',
        cerita: 'Misalkan yang terburuk: seseorang berhasil menyalin catatan pengguna aplikasi Anda.',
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
        beres: { judul: 'Yang dicuri hanya tulisan acak', isi: 'Pencuri tidak bisa langsung masuk. Pengguna tetap harus dikabari untuk mengganti password.' },
        pahami: {
          perumpamaan: 'Daging yang sudah digiling tidak bisa dikembalikan menjadi potongan semula. Aplikasi hanya membandingkan hasil gilingannya.',
          istilah: [
            { nama: 'hash', arti: 'Pengacakan satu arah. Cocok untuk password, karena aplikasi tidak perlu tahu aslinya.' },
            { nama: 'enkripsi', arti: 'Pengacakan yang bisa dibuka lagi dengan kunci. Jangan dipakai untuk password, karena siapa pun yang punya kuncinya bisa membaca semuanya.' },
          ],
          dicatat: 'Hash password dari pustaka khusus password, misalnya Argon2id. Bukan buatan sendiri dan bukan hash cepat biasa.',
          dicek: 'Buat akun percobaan, lalu lihat catatannya. Password aslinya tidak boleh terlihat di database maupun di catatan error.',
        },
      },
      {
        id: 'aman-isian-kode',
        judul: 'Kolom tulisan diisi kode',
        cerita: 'Aplikasi Anda punya kolom bebas. Orang iseng tidak menulis kalimat, tetapi potongan kode.',
        wajib: true,
        aturan: 'Tulisan dari pengguna selalu diperlakukan sebagai teks, tidak pernah dijalankan.',
        alasan: 'Kode titipan bisa berjalan di browser orang lain yang membuka halamannya.',
        awal: { isi: '', dibuka: false, jalan: false },
        aksi: [
          { jenis: 'tulis', oleh: 'Orang iseng', tombol: 'Kirim tulisan berisi kode' },
          { jenis: 'buka', oleh: 'Ani', tombol: 'Baca tulisan itu' },
        ],
        jalankan: function (kondisi, aksi, aturanAktif) {
          if (aksi.jenis === 'tulis') {
            kondisi.isi = '<kode>kirim akun pembaca ke saya</kode>';
            kondisi.kabar = 'Tulisannya tersimpan. Belum terjadi apa-apa sampai ada yang membukanya.';
            return;
          }
          kondisi.dibuka = true;
          kondisi.jalan = !aturanAktif;
          kondisi.kabar = aturanAktif ? 'Kodenya tampil sebagai tulisan biasa. Aneh dibaca, tetapi tidak berbahaya.' : 'Browser Ani mengira tulisan itu bagian dari aplikasi, lalu menjalankannya.';
        },
        hasilWajib: function (kondisi) { return kondisi.dibuka && !kondisi.jalan; },
        layar: function (kondisi, orang) {
          if (orang === 'Orang iseng') return { judul: 'Tulis sesuatu', gambar: '⌨️', pesan: kondisi.jalan ? bahaya('Akun Ani sudah saya pegang.') : kondisi.isi ? info('Tulisan terkirim.') : null };
          return { judul: 'Halaman Ani', gambar: '📄', pesan: !kondisi.dibuka ? null : kondisi.jalan ? bahaya('Anda keluar dari akun tanpa menekan apa pun.') : info(kondisi.isi) };
        },
        catatan: function (kondisi) { return [tabel('Yang terjadi di browser pembaca', ['Pembaca', 'Hasil'], kondisi.dibuka ? [['Ani', kondisi.jalan ? awas('Kodenya dijalankan') : 'Hanya ditampilkan']] : [])]; },
        masalah: { judul: 'Membaca saja sudah berbahaya', isi: 'Setiap orang yang membuka halaman ini bisa kehilangan akunnya.' },
        beres: { judul: 'Kodenya hanya jadi tulisan', isi: 'Tidak ada yang berjalan di browser pembaca.' },
        pahami: {
          perumpamaan: 'Surat pembaca dimuat di koran. Isinya dicetak, bukan dituruti.',
          istilah: [
            { nama: 'XSS', arti: 'Kode titipan yang berjalan di browser orang lain.' },
            { nama: 'injeksi', arti: 'Isian yang diam-diam berubah menjadi perintah, misalnya ke database.' },
          ],
          dicatat: 'Semua isian diperiksa panjang dan bentuknya, ditampilkan sebagai teks, dan tidak pernah disambung langsung ke perintah database.',
          dicek: 'Kirim tulisan berisi kode, lalu buka halamannya. Kodenya harus terlihat sebagai tulisan.',
        },
      },
      CIRI.uang && {
        id: 'aman-kabar-bayar-palsu',
        judul: 'Ada kabar "sudah dibayar" yang palsu',
        cerita: 'Layanan pembayaran mengabari backend kalau uang masuk. Orang iseng meniru kabar itu.',
        wajib: true,
        aturan: 'Kabar pembayaran hanya dipercaya kalau tanda tangan dan jumlahnya cocok.',
        alasan: 'Alamat penerima kabar bisa ditemukan siapa saja di internet.',
        awal: { status: 'Belum dibayar', masuk: [] },
        aksi: [{ jenis: 'kabar', oleh: 'Orang iseng', tombol: 'Kirim kabar "sudah dibayar"' }],
        jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
          kondisi.status = aturanAktif ? 'Belum dibayar' : 'Lunas';
          kondisi.masuk.push(['Orang iseng', 'Sudah dibayar', aturanAktif ? 'Ditolak, tanda tangannya salah' : awas('Dipercaya')]);
          kondisi.kabar = !aturanAktif ? 'Backend langsung percaya dan menandainya lunas.'
            : pilihan === 'tolak-dan-catat' ? 'Tanda tangannya tidak cocok. Kabarnya ditolak dan dicatat.' : 'Tanda tangannya tidak cocok. Backend bertanya langsung ke layanan pembayaran, dan jawabannya: belum ada uang.';
        },
        hasilWajib: function (kondisi) { return kondisi.masuk.length === 1 && kondisi.status === 'Belum dibayar'; },
        layar: function (kondisi) {
          return { judul: 'Tagihan', gambar: '💳', baris: [['Keadaan', kondisi.status]], pesan: !kondisi.masuk.length ? null : kondisi.status === 'Lunas' ? bahaya('Lunas tanpa membayar.') : info('Masih menunggu pembayaran.') };
        },
        catatan: function (kondisi) { return [permintaan(kondisi.masuk), tabel('Pembayaran', ['Uang yang masuk', 'Keadaan'], [['Rp0', kondisi.status === 'Lunas' ? awas('Lunas') : kondisi.status]])]; },
        masalah: { judul: 'Lunas, padahal uangnya nol', isi: 'Anda bisa memberi layanan atau barang tanpa pernah menerima uangnya.' },
        pertanyaan: 'Apa yang dilakukan saat kabarnya mencurigakan?',
        pilihan: [
          { id: 'tolak-dan-tanya', judul: 'Tolak, lalu tanya langsung ke layanan pembayaran', akibat: 'Paling pasti, karena jawabannya dari sumbernya. Kekurangannya, ada satu permintaan tambahan ke layanan itu.', saran: true },
          { id: 'tolak-dan-catat', judul: 'Tolak dan catat saja', akibat: 'Lebih sederhana. Kekurangannya, kalau pengaturan kuncinya salah, kabar asli pun ikut tertolak sampai ada yang memeriksa.' },
        ],
        beres: { judul: 'Yang palsu tidak berpengaruh', isi: 'Hanya uang yang benar-benar masuk yang mengubah keadaan.' },
        pahami: {
          perumpamaan: 'Bukti transfer berupa foto bisa diedit. Yang dipercaya adalah saldo di rekening.',
          istilah: [{ nama: 'webhook', arti: 'Kabar otomatis dari satu layanan ke layanan lain.' }, { nama: 'tanda tangan', arti: 'Kode yang hanya bisa dibuat oleh pemilik kunci rahasia.' }],
          dicatat: 'Kunci rahasia dari layanan pembayaran, dan nomor kabar yang sudah diproses.',
          dicek: 'Kirim kabar tanpa tanda tangan, dengan jumlah berbeda, dan yang sama dua kali. Tidak ada yang mengubah keadaan.',
        },
      },
      CIRI.pengelola && dariPola({
        id: 'aman-tanpa-jejak', pola: 'tanpa-jejak', orang: ['Admin', 'Ani'], hal: W.angka, dari: W.angkaAsli, menjadi: W.angkaPalsu, tombol: 'Ubah angkanya', wajib: true,
        judul: 'Angkanya berubah, dan tidak ada yang mengaku',
        cerita: 'Admin mengubah satu angka penting. Ani baru melihatnya seminggu kemudian.',
        aturan: 'Setiap perubahan penting dicatat: siapa, kapan, dari apa, dan alasannya.',
        akibat: 'Tidak ada bukti, jadi kesalahan dan kecurangan terlihat sama.',
      }),
      dariPola({
        id: 'aman-gagal-diam', pola: 'gagal-diam', orang: ['Admin'], hal: 'Kabar untuk Ani', tombol: 'Kirim kabar', wajib: true,
        judul: 'Kabarnya tidak pernah sampai',
        cerita: 'Aplikasi mengirim kabar ke Ani tepat saat layanan emailnya mati.',
        aturan: 'Pekerjaan yang gagal dicoba lagi, dan orang diberi tahu kalau tetap gagal.',
        akibat: 'Ani menunggu kabar yang tidak pernah datang, dan Anda mengira semuanya lancar.',
      }),
    ].filter(Boolean),
  };
