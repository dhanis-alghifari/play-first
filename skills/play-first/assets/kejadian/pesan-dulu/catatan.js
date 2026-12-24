
  // Toko pesan dulu: tidak ada stok di rak, jadi keputusan tentang stok diganti catatan Jadwal.
  (function () {
    var M = globalThis.PlayRancang;
    M.langkah = M.langkah.filter(function (l) { return l.id !== 'catatan-jenis' && l.id !== 'catatan-riwayat'; });
    M.catatan = M.catatan.filter(function (c) { return c.nama !== 'Jenis barang' && c.nama !== 'Riwayat stok'; });
    M.catatan.splice(M.catatan.findIndex(function (c) { return c.nama === 'Pesanan'; }), 0, { nama: 'Jadwal', isi: ['Tanggal', 'Batas pesanan', 'Sudah terisi', 'Libur atau tidak'], ke: [] });
    var pesanan = M.catatan.find(function (c) { return c.nama === 'Pesanan'; });
    pesanan.isi = ['Nomor', 'Untuk tanggal', 'Alamat kirim', 'Status'];
    pesanan.ke = ['Pembeli', 'Jadwal'];
    M.catatan.find(function (c) { return c.nama === 'Isi pesanan'; }).isi.push('Permintaan khusus');
    Object.keys(M.perlu).forEach(function (id) {
      M.perlu[id] = M.perlu[id].filter(function (n) { return n !== 'Jenis barang' && n !== 'Riwayat stok'; });
    });
    ['pilah-lihat-barang', 'pilah-pesan-bayar', 'pilah-batalkan'].forEach(function (id) { M.perlu[id].push('Jadwal'); });
    M.perlu['pilah-pilih-tanggal'] = ['Jadwal', 'Pesanan'];
    M.perlu['pilah-permintaan-khusus'] = ['Isi pesanan'];
    M.perlu['pilah-atur-jatah'] = ['Jadwal'];
    M.perlu['pilah-daftar-buat'] = ['Jadwal', 'Pesanan', 'Isi pesanan'];
  })();
