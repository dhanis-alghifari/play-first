
  // Toko pesan dulu: kartu untuk tanggal, jatah per hari, dan daftar yang harus dibuat.
  (function () {
    var M = globalThis.PlayPilah;
    var kartu = function (id) { return M.kartu.find(function (k) { return k.id === id; }); };
    var LAMBAT = TOKO.pesanDulu.palingLambat;
    var JATAH = TOKO.pesanDulu.maksimalSehari;
    var penjual = M.celah[1];
    penjual.opsi[0].judul = 'Menentukan jumlah pesanan per hari';
    penjual.sebab = 'Tanpa jumlah per hari, toko tidak tahu apakah pesanannya masih sanggup dibuat.';
    kartu('pilah-lihat-barang').judul = 'Melihat daftar barang, harga, dan tanggal yang masih bisa';
    kartu('pilah-atur-barang').judul = 'Menambah barang dan mengubah harga';
    kartu('pilah-batalkan').alasan = 'Pesanan yang ditinggalkan bisa menahan jatah untuk pembeli lain.';
    kartu('pilah-kirim-pesanan').alasan = 'Pembeli tahu pesanannya sudah jalan, dan tidak ada yang terlewat.';
    function sesudah(id, baru) { M.kartu.splice.apply(M.kartu, [M.kartu.indexOf(kartu(id)) + 1, 0].concat(baru)); }
    sesudah('pilah-lihat-barang', [
      { id: 'pilah-pilih-tanggal', oleh: 'Pembeli', judul: 'Memilih tanggal, paling lambat ' + LAMBAT + ' hari sebelumnya', pokok: true, saran: 'wajib', alasan: 'Tanpa tanggal, Anda tidak tahu kapan pesanannya harus jadi.', halaman: 'Keranjang dan bayar' },
      { id: 'pilah-permintaan-khusus', oleh: 'Pembeli', judul: 'Menulis permintaan khusus', saran: 'wajib', alasan: 'Misalnya nama yang ditulis di barangnya. Tanpa ini, pembeli mengirimnya lewat chat dan mudah terlewat.', halaman: 'Keranjang dan bayar' },
    ]);
    sesudah('pilah-atur-barang', [
      { id: 'pilah-atur-jatah', oleh: 'Penjual', judul: 'Mengatur jumlah pesanan per hari dan hari libur', pokok: true, saran: 'wajib', alasan: 'Sekarang batasnya ' + JATAH + ' pesanan sehari. Tanpa batas, pesanan bisa lebih banyak daripada yang sanggup dibuat.', halaman: 'Atur jadwal' },
      { id: 'pilah-daftar-buat', oleh: 'Penjual', judul: 'Melihat daftar yang harus dibuat untuk setiap hari', saran: 'wajib', alasan: 'Penjual perlu tahu besok harus membuat apa saja, tanpa menghitung satu per satu.', halaman: 'Yang harus dibuat' },
    ]);
    var ramai = M.ukuran.find(function (u) { return u.id === 'nfr-ramai'; });
    ramai.opsi.forEach(function (o) { o.kalimat = 'Toko tetap lancar dan jatah per hari tidak pernah terlewati saat ' + o.judul + ' membukanya bersamaan'; });
  })();
