
  // Toko pesan dulu: orang yang mencoba harus memilih tanggal. Hari pertama sudah penuh, dan hari yang diminta adalah Sabtu.
  globalThis.PlayOrang.tanggal = { pilihan: ['Jumat', 'Sabtu', 'Minggu'], penuh: 'Jumat', benar: 'Sabtu' };
  globalThis.PlayOrang.janji = 'Dibuat setelah Anda memesan, paling lambat ' + TOKO.pesanDulu.palingLambat + ' hari sebelumnya.';
  globalThis.PlayOrang.tugas[0].perintah = 'Beli ' + LENGKAP + ' untuk hari Sabtu, sampai lunas.';
