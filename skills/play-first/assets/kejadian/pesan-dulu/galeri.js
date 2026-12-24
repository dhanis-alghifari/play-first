
  // Toko pesan dulu: potongan layar untuk tanggal, jatah, dan daftar yang harus dibuat.
  Object.assign(globalThis.PlayDesain.potongan, {
    'pilah-pilih-tanggal': 'tanggal', 'pilah-permintaan-khusus': 'khusus', 'pilah-atur-jatah': 'jatah', 'pilah-daftar-buat': 'buat',
  });
  Object.assign(globalThis.PlayDesain.keadaan, {
    'Atur jadwal': { kosong: ['Belum ada jadwal. Semua hari memakai batas yang sama.', 'Atur hari libur'], memuat: ['Menyimpan...', ''], gagal: ['Belum tersimpan. Jadwal lama masih dipakai.', 'Coba lagi'] },
    'Yang harus dibuat': { kosong: ['Belum ada yang harus dibuat untuk hari ini', 'Lihat besok'], memuat: ['', ''], gagal: ['Daftarnya belum bisa dibuka. Pesanannya tetap aman.', 'Coba lagi'] },
  });
