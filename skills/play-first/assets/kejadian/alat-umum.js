  // Alat bantu bersama untuk permainan aplikasi apa saja: aplikasi, aman, dan data.
  // APLIKASI berasal dari play/aplikasi.json. Kata-katanya mengikuti jenis aplikasi, dan bisa diganti lewat "kata".
  var KATA = {
    toko: { benda: 'pesanan', satu: 'Barang terakhir di rak', ambil: 'Beli sekarang', induk: 'Barang', namaInduk: 'Tas anyaman', isian: 'Pesanan Ani', rahasia: 'Alamat rumah', aksiPengelola: 'Ubah harga', angka: 'Harga', angkaAsli: 'Rp250.000', angkaPalsu: 'Rp1' },
    jadwal: { benda: 'jadwal', satu: 'Sabtu pukul 10.00', ambil: 'Pesan jam ini', induk: 'Layanan', namaInduk: 'Cuci AC', isian: 'Jadwal Ani', rahasia: 'Alamat dan nomor telepon', aksiPengelola: 'Tutup hari Sabtu', angka: 'Biaya', angkaAsli: 'Rp250.000', angkaPalsu: 'Rp1' },
    kerja: { benda: 'tugas', satu: 'Mobil kantor hari Senin', ambil: 'Pakai mobil ini', induk: 'Proyek', namaInduk: 'Buka cabang baru', isian: 'Pengajuan Ani', rahasia: 'Alasan cuti sakit', aksiPengelola: 'Setujui pengajuan', angka: 'Sisa cuti', angkaAsli: '3 hari', angkaPalsu: '90 hari' },
    perkenalan: { benda: 'pesan masuk', satu: 'Konsultasi hari Sabtu', ambil: 'Pilih hari ini', induk: 'Layanan', namaInduk: 'Foto acara', isian: 'Pesan dari Ani', rahasia: 'Nomor telepon', aksiPengelola: 'Ubah isi halaman', angka: 'Biaya', angkaAsli: 'Rp900.000', angkaPalsu: 'Rp1' },
    kelas: { benda: 'jawaban', satu: 'Kursi terakhir di kelas Sabtu', ambil: 'Ikut kelas', induk: 'Kelas', namaInduk: 'Menggambar', isian: 'Jawaban Ani', rahasia: 'Nilai dan catatan guru', aksiPengelola: 'Ubah nilai', angka: 'Nilai', angkaAsli: '70', angkaPalsu: '100' },
    lain: { benda: 'catatan', satu: 'Tempat terakhir', ambil: 'Ambil tempat', induk: 'Kelompok', namaInduk: 'Kelompok pertama', isian: 'Catatan Ani', rahasia: 'Isi catatan pribadi', aksiPengelola: 'Hapus anggota', angka: 'Jumlah', angkaAsli: '1', angkaPalsu: '999' },
  };
  // Ciri menentukan kejadian mana yang berlaku. akun: orang masuk dengan akunnya. pengelola: ada yang boleh lebih banyak.
  // uang: menerima pembayaran. rebutan: ada yang jumlahnya terbatas dan diambil orang.
  var CIRI = Object.assign({ akun: true, pengelola: true, uang: false, rebutan: ['toko', 'jadwal', 'kelas'].indexOf(APLIKASI.jenis) >= 0 }, APLIKASI.ciri);
  // Aplikasi yang tidak menerima uang tidak bercerita tentang harga.
  var ANGKA = CIRI.uang || APLIKASI.jenis === 'kerja' || APLIKASI.jenis === 'kelas' ? {} : { angka: KATA.lain.angka, angkaAsli: KATA.lain.angkaAsli, angkaPalsu: KATA.lain.angkaPalsu };
  var AKSI = !CIRI.uang && APLIKASI.jenis === 'toko' ? { aksiPengelola: 'Hapus anggota' } : {};
  var W = Object.assign({}, KATA[APLIKASI.jenis], ANGKA, AKSI, APLIKASI.kata);
  var BANYAK = 100000;

  function tabel(judul, kolom, baris) { return { judul: judul, kolom: kolom, baris: baris }; }
  function awas(teks) { return { teks: teks, bahaya: true }; }
  function sukses(teks) { return { jenis: 'sukses', teks: teks }; }
  function bahaya(teks) { return { jenis: 'bahaya', teks: teks }; }
  function info(teks) { return { jenis: '', teks: teks }; }
  function titik(angka) { return String(angka).replace(/\B(?=(\d{3})+$)/g, '.'); }
  // Batang yang memperlihatkan berapa baris yang dibaca. Batasnya sama untuk semua kejadian cepat.
  function dibaca(baris) { return [{ nama: 'Baris yang dibaca', isi: baris, batas: 100 }]; }
  function terbaca(baris) { return baris > 100 ? awas(titik(baris)) : titik(baris); }
