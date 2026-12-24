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
