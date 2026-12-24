
  // Toko pesan dulu: barang yang dibuat khusus biasanya tidak bisa dijual lagi, jadi saran tukarnya berbeda.
  (function () {
    var tukar = globalThis.PlayModel.kejadian.find(function (k) { return k.id === 'barang-tidak-cocok'; });
    tukar.pilihan.forEach(function (p) {
      p.saran = p.id === 'tidak-bisa-tukar';
      if (p.id === 'tukar-7-hari') p.akibat = 'Pembeli lebih berani membeli. Kekurangannya, barang yang dibuat khusus biasanya tidak bisa dijual lagi.';
      else p.akibat = 'Cocok untuk barang yang dibuat sesuai pesanan. Kekurangannya, aturan ini harus terlihat sebelum pembeli membayar.';
    });
  })();
