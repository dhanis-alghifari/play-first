  // Tahap 2 bagian 2: galeri halaman. Halamannya berasal dari kartu "Wajib sekarang" di kebutuhan/pilah.js.
  // Kalau kartunya ditambah, sesuaikan potongan dan keadaannya di sini. Yang tidak disebut tetap tampil sebagai kotak bernama.
  globalThis.PlayDesain = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    papan: 'galeri',
    tahap: 'Tampilan',
    barang: RAK,

    // Potongan layar untuk setiap kartu. Pilihannya: rak, keranjang, status, batal, lupa, ulasan, favorit, atur, kirim, nota.
    potongan: {
      'pilah-lihat-barang': 'rak', 'pilah-pesan-bayar': 'keranjang', 'pilah-status-pesanan': 'status', 'pilah-batalkan': 'batal',
      'pilah-lupa-password': 'lupa', 'pilah-ulasan': 'ulasan', 'pilah-favorit': 'favorit', 'pilah-atur-barang': 'atur',
      'pilah-kirim-pesanan': 'kirim', 'pilah-kabar-otomatis': 'nota',
    },

    // Yang tampil saat halamannya kosong, memuat, atau gagal: [kalimat, tombol]. null = halaman ini tidak punya keadaan itu.
    keadaan: {
      'Rak toko': { kosong: ['Belum ada barang di kategori ini', 'Lihat semua'], memuat: ['', ''], gagal: ['Daftar barang belum bisa dibuka', 'Coba lagi'] },
      'Keranjang dan bayar': { kosong: ['Keranjang masih kosong', 'Lihat barang'], memuat: ['Menghitung ongkir...', ''], gagal: ['Pembayaran sedang gangguan. Uang Anda tidak ditarik.', 'Coba lagi'] },
      'Pesanan saya': { kosong: ['Belum ada pesanan', 'Lihat barang'], memuat: ['', ''], gagal: ['Daftar pesanan belum bisa dibuka. Pesanan Anda tetap aman.', 'Coba lagi'] },
      'Daftar dan masuk': { kosong: null, memuat: ['Sebentar...', ''], gagal: ['Email atau password salah', 'Coba lagi'] },
      'Atur barang': { kosong: ['Rak Anda masih kosong', 'Tambah barang pertama'], memuat: ['Menyimpan...', ''], gagal: ['Belum tersimpan. Harga lama masih dipakai.', 'Coba lagi'] },
      'Semua pesanan': { kosong: ['Tidak ada yang perlu dikirim', ''], memuat: ['', ''], gagal: ['Daftar pesanan belum bisa dibuka', 'Coba lagi'] },
      'Email nota': { kosong: null, memuat: null, gagal: null },
    },
    keadaanUmum: { kosong: ['Belum ada isinya', ''], memuat: ['', ''], gagal: ['Halaman ini belum bisa dibuka', 'Coba lagi'] },

    pahami: [
      ['Perumpamaannya', 'Denah sebelum membangun rumah. Memindahkan pintu di denah cukup dengan penghapus.'],
      ['Istilahnya: wireframe', 'Gambar kasar sebuah halaman: apa isinya dan di mana letaknya, belum soal cantiknya.'],
      ['Istilahnya: keadaan (state)', 'Rupa halaman yang sama saat kosong, memuat, atau gagal. Pembeli melihat semuanya, bukan hanya yang penuh barang.'],
      ['Yang Anda lakukan tadi', 'Mencari satu hal di beberapa halaman disebut uji coba menemukan (findability test). Kalau Anda bingung, pembeli juga.'],
    ],
    ceritakan: 'Halaman mana yang paling sering dibuka pembeli Anda, dan apa yang harus langsung terlihat di sana?',
  };
