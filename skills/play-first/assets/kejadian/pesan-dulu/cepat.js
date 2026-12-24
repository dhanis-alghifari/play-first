
  // Toko pesan dulu: jatah dan tanggal lebih berisiko daripada stok dan harga.
  globalThis.PlayModel.kejadian = [
    ambil(DATABASE, 'index.html', 'jatah-terakhir'),
    ambil(DATABASE, 'index.html', 'bayar-dua-kali'),
    ambil(DATABASE, 'index.html', 'tanggal-mepet'),
    ambil(DATABASE, 'index.html', 'pesanan-orang-lain'),
    ambil(BACKEND, 'backend/index.html', 'kabar-bayar-palsu'),
  ];
