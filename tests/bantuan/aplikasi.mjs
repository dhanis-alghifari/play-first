// Aplikasi karangan yang sangat berbeda, untuk mencoba apakah jalan utama tetap mengikuti cerita penggunanya.

export const APLIKASI = {
  'cuti kantor': {
    nama: 'Cuti Kantor', warna: '#27408b', jenis: 'kerja', ciri: { akun: true, pengelola: true, uang: false, rebutan: false },
    kata: { benda: 'pengajuan cuti', isian: 'Pengajuan Ani', aksiPengelola: 'Setujui cuti' },
    khas: [
      { pola: 'batas', id: 'khas-cuti-lebih', judul: 'Cuti melewati jatah', cerita: 'Sisa cuti Ani 3 hari, tetapi ia mengajukan 5 hari.', hal: 'Cuti Ani', tombol: 'Ajukan 5 hari', batas: 12, sudah: 9, minta: 5, satuan: 'hari', aturan: 'Pengajuan tidak bisa melewati sisa cuti.', akibat: 'Jatahnya terlewati dan baru ketahuan di akhir tahun.' },
      { pola: 'urutan', id: 'khas-cuti-tanpa-setuju', judul: 'Cuti berjalan sebelum disetujui', cerita: 'Ani menandai cutinya berjalan, padahal atasannya belum membaca.', hal: 'Pengajuan cuti Ani', tombol: 'Mulai cuti', syarat: 'Persetujuan atasan', aturan: 'Cuti baru berlaku setelah disetujui.', akibat: 'Jadwal kerja kosong tanpa ada yang tahu.' },
    ],
  },
  'klinik gigi': {
    nama: 'Klinik Gigi Senyum', warna: '#17663f', jenis: 'jadwal', ciri: { uang: true },
    khas: [{
      pola: 'rebutan', id: 'khas-jam-dokter', judul: 'Dua pasien di jam yang sama', cerita: 'Ani dan Budi memilih dokter Sari pukul 10.00.', hal: 'Dokter Sari pukul 10.00', tombol: 'Pesan jam ini', aturan: 'Satu jam dokter hanya untuk satu pasien.', akibat: 'Dua pasien datang bersamaan, dan satu harus pulang.',
      pertanyaan: 'Apa yang dilihat pasien kedua?',
      pilihan: [{ id: 'jam-lain', judul: 'Tawarkan jam terdekat', akibat: 'Pasien tetap bisa datang hari itu. Kekurangannya, perlu menghitung jam kosong.', saran: true }, { id: 'antre', judul: 'Masuk daftar tunggu', akibat: 'Dikabari kalau ada yang batal. Kekurangannya, belum tentu dapat.' }],
    }],
  },
  'nilai sekolah': {
    nama: 'Buku Nilai', warna: '#7a3e00', jenis: 'kelas', ciri: { rebutan: false },
    khas: [
      { pola: 'tanpa-jejak', id: 'khas-nilai-berubah', judul: 'Nilai berubah tanpa penjelasan', cerita: 'Nilai ulangan Ani turun, dan gurunya merasa tidak mengubahnya.', hal: 'Nilai ulangan Ani', orang: ['Guru', 'Ani'], tombol: 'Ubah nilai', dari: '85', menjadi: '58', aturan: 'Setiap perubahan nilai menyebut siapa dan alasannya.', akibat: 'Orang tua protes, dan tidak ada yang bisa menjelaskan.' },
      { pola: 'salah-orang', id: 'khas-nilai-teman', judul: 'Budi membaca rapor Ani', cerita: 'Budi mengganti nomor siswa di alamat web.', hal: 'Rapor Ani', rahasia: 'Catatan guru', aturan: 'Rapor hanya terbuka untuk siswa itu, orang tuanya, dan gurunya.', akibat: 'Catatan pribadi Ani dibaca teman sekelas.' },
    ],
  },
  'catatan pribadi': {
    nama: 'Catatan Harian', warna: '#5b2a86', jenis: 'lain', ciri: { akun: false, pengelola: false },
    khas: [{ pola: 'gagal-diam', id: 'khas-cadangan-gagal', judul: 'Catatan tidak ikut tersimpan', cerita: 'Internet putus tepat saat catatan disimpan.', hal: 'Catatan hari Senin', orang: ['Saya'], tombol: 'Simpan catatan', aturan: 'Catatan yang gagal disimpan dicoba lagi dan ditandai.', akibat: 'Satu hari catatan hilang, dan baru ketahuan bulan depan.' }],
  },
  library: {
    nama: 'Village Library', warna: '#0b5c6b', jenis: 'lain', bahasa: 'en', ciri: { rebutan: true },
    kata: { benda: 'loans', satu: 'The last copy', ambil: 'Borrow this book', induk: 'Book', namaInduk: 'Rice Fields', isian: 'Loan 101', rahasia: 'Home address', aksiPengelola: 'Remove a member', angka: 'Late fee', angkaAsli: '5 days', angkaPalsu: '0 days' },
    khas: [
      { pola: 'berulang', id: 'khas-loan-twice', judul: 'One loan becomes two', cerita: 'The network is slow, and Ani presses the button again.', hal: 'Loan of one book', tombol: 'Borrow', aturan: 'One request creates one loan.', akibat: 'Ani must return a book that she never had.' },
      { pola: 'batas', id: 'khas-too-many-books', judul: 'Too many books', cerita: 'Ani has 2 books and takes 2 more.', hal: 'Books of Ani', tombol: 'Borrow 2 books', batas: 3, sudah: 2, minta: 2, satuan: 'books', aturan: 'A member has 3 books or fewer.', akibat: 'Other members find empty shelves.' },
      { pola: 'urutan', id: 'khas-return-check', judul: 'Returned without a check', cerita: 'A volunteer closes the loan before a look at the book.', hal: 'Loan 101', orang: ['Volunteer'], tombol: 'Close the loan', syarat: 'Book check', aturan: 'A loan closes only after the book check.', akibat: 'A damaged book goes back to the shelf.' },
    ],
  },
  'tour guide': {
    nama: 'River Tours', warna: '#8a2f2f', jenis: 'jadwal', bahasa: 'en', ciri: { uang: true },
    khas: [
      { pola: 'rebutan', id: 'khas-last-seat', judul: 'Two people take the last seat', cerita: 'The boat has one free seat.', hal: 'Seat 8, Saturday', tombol: 'Book this seat', aturan: 'One seat has one owner.', akibat: 'One guest stays on the dock.' },
      { pola: 'salah-orang', id: 'khas-guest-list', judul: 'A guest opens the guest list', cerita: 'Budi changes the number in the web address.', hal: 'Booking of Ani', rahasia: 'Phone number', aturan: 'Guests see only their own booking.', akibat: 'A stranger calls Ani.' },
      { pola: 'tanpa-jejak', id: 'khas-price-change', judul: 'The tour time changed', cerita: 'The start time is different, and no one knows why.', hal: 'Start time', tombol: 'Change the time', dari: '08.00', menjadi: '10.00', aturan: 'Each change has a name and a reason.', akibat: 'Guests come two hours early.' },
    ],
  },
  gym: {
    nama: 'Small Gym', warna: '#333333', jenis: 'kelas', bahasa: 'en',
    khas: [{ pola: 'gagal-diam', id: 'khas-reminder-lost', judul: 'The reminder never comes', cerita: 'The email service is down.', hal: 'Class reminder', tombol: 'Send reminders', aturan: 'A failed message is sent again.', akibat: 'Half of the class does not come.' }],
  },
};
