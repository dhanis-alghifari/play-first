  // Uji desain dengan orang sungguhan. Tugasnya ikut kartu "Wajib sekarang" di kebutuhan/pilah.js.
  // Yang boleh disesuaikan adalah teksnya. ID tugas, kata, dan perbaikan dipakai mesin di orang.html, jadi jangan diganti.
  var UKURAN = (/^ukuran\s+(S|M|L|XL)$/i.exec(P.varian || '') || [])[1];
  globalThis.PlayOrang = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    barang: RAK,
    ukuran: UKURAN ? UKURAN.toUpperCase() : null,

    // kartu: tugas hanya muncul kalau salah satu kartunya wajib.
    tugas: [
      { id: 'beli', nama: 'Membeli barang', kartu: ['pilah-pesan-bayar'], perintah: 'Beli ' + LENGKAP + ', sampai lunas.' },
      {
        id: 'status', nama: 'Mencari kabar kiriman', kartu: ['pilah-status-pesanan'], perintah: 'Anda sudah membeli ' + NAMA + '. Cari tahu kirimannya sudah sampai mana.',
        jawab: { tanya: 'Kirimannya sudah sampai mana?', opsi: ['Belum dibayar', 'Sedang dikirim', 'Sudah diterima'], benar: 'Sedang dikirim' },
      },
      { id: 'batal', nama: 'Membatalkan pesanan', kartu: ['pilah-batalkan'], perintah: 'Anda tidak jadi membeli ' + LAIN[0].nama + ', dan belum membayarnya. Batalkan pesanannya.' },
      { id: 'lupa', nama: 'Mengganti password yang lupa', kartu: ['pilah-lupa-password'], perintah: 'Anda lupa password. Minta tautan untuk menggantinya.' },
    ],

    kesan: {
      nama: 'Kesan 5 detik', tanya: 'Apa yang bisa Anda lakukan di halaman tadi?',
      opsi: ['Melihat pesanan yang sudah dibayar', 'Memilih dan membeli barang', 'Mendaftar menjadi penjual'], benar: 'Memilih dan membeli barang',
      jual: 'Menurut Anda, toko ini menjual apa?',
    },

    // Arti tulisan. Contohnya digambar oleh mesin sesuai pilihan pemilik toko.
    kata: [
      { id: 'kata-batal', nama: 'Arti "Batalkan pesanan"', kartu: ['pilah-batalkan'], tanya: 'Kalau tombol ini ditekan, apa yang terjadi?', opsi: ['Barangnya keluar dari keranjang', 'Uang saya dikembalikan', 'Pesanannya tidak jadi dibeli'], benar: 'Pesanannya tidak jadi dibeli' },
      { id: 'kata-menunggu', nama: 'Arti "Menunggu bayar"', kartu: ['pilah-status-pesanan', 'pilah-batalkan'], tanya: 'Siapa yang harus melakukan sesuatu sekarang?', opsi: ['Saya, harus membayar', 'Penjual, harus mengirim', 'Tidak ada, tinggal ditunggu'], benar: 'Saya, harus membayar' },
      { id: 'kata-habis', nama: 'Arti ukuran yang habis', kartu: ['pilah-pesan-bayar'], tanya: 'Ada satu ukuran yang rupanya berbeda. Artinya apa?', opsi: ['Paling banyak dibeli', 'Sedang habis', 'Tidak cocok untuk saya'], benar: 'Sedang habis' },
    ],

    // Setiap perbaikan benar-benar mengubah toko yang dicoba orang berikutnya. halaman: yang diperlihatkan sebelum dan sesudahnya.
    perbaikan: {
      kesan: [{ id: 'kalimat', halaman: 'rak', judul: 'Tulis isi tokonya dalam satu kalimat di atas rak', akibat: 'Orang langsung tahu tokonya. Kekurangannya, barangnya turun sedikit.', saran: true }],
      beli: [
        { id: 'langkah', halaman: 'detail', judul: 'Tulis langkahnya di atas: Pilih, Alamat, Bayar', akibat: 'Orang tahu sedang di mana dan apa berikutnya. Kekurangannya, memakan satu baris.', saran: true },
        { id: 'langsung', halaman: 'detail', judul: 'Tombolnya menjadi "Beli sekarang"', akibat: 'Lebih jelas untuk yang membeli satu barang. Kekurangannya, orang bisa ragu cara membeli dua barang.' },
      ],
      status: [
        { id: 'pintasan', halaman: 'rak', judul: 'Tautan ke pesanan di atas rak', akibat: 'Terlihat begitu toko dibuka. Kekurangannya, orang yang belum pernah membeli ikut melihatnya.', saran: true },
        { id: 'nama-pesanan', halaman: 'rak', judul: 'Menu "Pesanan" diganti "Lacak pesanan"', akibat: 'Menunya menjawab pertanyaan orang. Kekurangannya, tulisannya lebih panjang.' },
      ],
      batal: [
        { id: 'pintasan', halaman: 'rak', judul: 'Tautan ke pesanan di atas rak', akibat: 'Terlihat begitu toko dibuka. Kekurangannya, orang yang belum pernah membeli ikut melihatnya.', saran: true },
        { id: 'nama-pesanan', halaman: 'rak', judul: 'Menu "Pesanan" diganti "Lacak pesanan"', akibat: 'Menunya menjawab pertanyaan orang. Kekurangannya, tulisannya lebih panjang.' },
      ],
      lupa: [
        { id: 'bantuan', halaman: 'akun', judul: 'Tombol "Tidak bisa masuk?" di atas kolom', akibat: 'Terlihat sebelum orang mencoba berkali-kali. Kekurangannya, kolom masuk turun sedikit.', saran: true },
        { id: 'nama-akun', halaman: 'rak', judul: 'Menu "Akun" diganti "Masuk akun"', akibat: 'Cocok untuk yang belum masuk. Kekurangannya, tulisannya harus berganti setelah orang masuk.' },
      ],
      'kata-batal': [{ id: 'kata-batal', halaman: 'pesanan', judul: 'Tombolnya menjadi "Tidak jadi beli"', akibat: 'Memakai kata yang biasa diucapkan. Kekurangannya, terasa kurang resmi.', saran: true }],
      'kata-menunggu': [{ id: 'kata-menunggu', halaman: 'pesanan', judul: 'Tulisannya menjadi "Belum Anda bayar"', akibat: 'Jelas siapa yang harus bergerak. Kekurangannya, terasa sedikit menagih.', saran: true }],
      'kata-habis': [{ id: 'kata-habis', halaman: 'detail', judul: 'Tulis "habis" di samping ukurannya', akibat: 'Tidak perlu ditebak. Kekurangannya, tombol ukurannya lebih lebar.', saran: true }],
    },
  };
