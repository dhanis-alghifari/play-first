  // Tahap 2: tampilan. Belanja di dua toko dulu, baru memilih susunannya.
  globalThis.PlayPilihan = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    tahap: 'Tampilan',
    papan: 'tampilan',
    berikutnya: { alamat: 'desain.html', teks: 'Lanjut ke bagian 2', cerita: 'Masih ada satu bagian: melihat semua halaman toko yang berasal dari kebutuhan Anda, juga saat kosong, memuat, dan gagal.' },
    barang: RAK,
    coba: { judul: 'Belanja di dua toko', cerita: 'Barang dan harganya sama. Yang berbeda hanya susunannya. Beli satu barang di masing-masing toko.' },
    pertanyaan: [
      {
        id: 'susunan-depan', judul: 'Apa yang pertama kali dilihat pembeli?', cerita: 'Halaman depan menentukan apakah orang mau menggulir lagi.', saran: 'rak-rapat',
        opsi: [
          { id: 'rak-rapat', judul: 'Banyak barang sekaligus', akibat: 'Mudah membandingkan, cocok kalau barangnya banyak. Kekurangannya, setiap barang terlihat kecil.' },
          { id: 'etalase-besar', judul: 'Foto besar, satu per satu', akibat: 'Barang terasa istimewa, cocok kalau pilihannya sedikit. Kekurangannya, pembeli harus menggulir lebih lama.' },
        ],
      },
      {
        id: 'cara-mencari', judul: 'Bagaimana pembeli mencari barang?', cerita: 'Bayangkan pembeli yang sedang terburu-buru.', saran: 'kategori',
        opsi: [
          { id: 'kotak-cari', judul: 'Kotak pencarian di atas', akibat: 'Cepat untuk orang yang sudah tahu nama barangnya. Kekurangannya, salah ketik harus tetap ditangani, dan orang yang belum tahu mau apa jadi bingung.' },
          { id: 'kategori', judul: 'Tombol kategori', akibat: 'Cocok untuk melihat-lihat dan tidak perlu mengetik. Kekurangannya, Anda harus rajin mengelompokkan barang.' },
        ],
      },
      {
        id: 'tombol-beli', judul: 'Di mana tombol belinya?', cerita: 'Lihat jarak jempol ke tombolnya.', saran: 'menempel-di-bawah',
        opsi: [
          { id: 'menempel-di-bawah', judul: 'Selalu menempel di bawah layar', akibat: 'Selalu terjangkau jempol. Kekurangannya, sedikit mengurangi ruang untuk isi halaman.' },
          { id: 'di-dalam-halaman', judul: 'Setelah penjelasan barang', akibat: 'Halaman terasa lebih lega. Kekurangannya, tombolnya hilang kalau pembeli menggulir jauh.' },
        ],
      },
      {
        id: 'suasana', judul: 'Suasana toko Anda seperti apa?', cerita: 'Tidak ada yang lebih benar. Yang penting cocok dengan pembeli Anda.', saran: 'tenang',
        opsi: [
          { id: 'tenang', judul: 'Tenang, barang yang menonjol', akibat: 'Terasa rapi dan tepercaya. Kekurangannya, promo kurang terlihat.' },
          { id: 'ramai', judul: 'Ramai, promo yang menonjol', akibat: 'Terasa hidup dan mengajak belanja sekarang. Kekurangannya, mata cepat lelah kalau semuanya berteriak.' },
        ],
      },
    ],
    akhir: { judul: 'Ini toko pilihan Anda', cerita: 'Coba belanja sekali lagi. Kalau ada yang mengganjal, tekan Kembali.' },
    pahami: [
      ['Perumpamaannya', 'Menata toko sungguhan. Barangnya sama, tetapi letak rak dan kasir menentukan orang betah atau tidak.'],
      ['Istilahnya: UI', 'Yang terlihat dan bisa ditekan: tombol, foto, tulisan.'],
      ['Istilahnya: UX', 'Rasanya saat dipakai: mudah, cepat, atau membingungkan.'],
      ['Istilahnya: alur pengguna (user flow)', 'Urutan layar dari mulai sampai selesai, misalnya rak, barang, keranjang, lalu bayar.'],
      ['Yang ditulis di rancangan', 'Daftar halaman, susunannya, dan apa yang tampil saat kosong, memuat, atau gagal.'],
    ],
    ceritakan: 'Toko mana yang lebih enak dipakai, dan apa yang membuatnya begitu?',
  };
