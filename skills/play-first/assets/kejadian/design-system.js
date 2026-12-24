  // Tahap 3: design system. Ganti satu warna tanpa dan dengan satu sumber, lalu atur gaya toko.
  globalThis.PlayPilihan = {
    toko: { nama: TOKO.nama, warna: TOKO.warna },
    tahap: 'Design system',
    papan: 'design-system',
    berikutnya: { alamat: 'desain.html', teks: 'Lanjut ke bagian 2', cerita: 'Masih ada satu bagian: melihat tombol, kolom, dan kartu Anda saat memuat, habis, salah, atau kosong.' },
    barang: RAK,
    coba: { judul: 'Penjual minta warna tombol diganti', cerita: 'Tokonya punya empat layar. Coba ganti warnanya dengan dua cara, lalu bandingkan.' },
    pertanyaan: [
      {
        id: 'warna-utama', warna: true, judul: 'Apa warna utama toko Anda?', cerita: 'Tulisan di tombol berwarna putih, jadi warnanya harus cukup gelap. Satu warna di bawah sengaja tidak lolos.', saran: TOKO.warna,
        opsi: [{ id: TOKO.warna, judul: 'Warna toko sekarang' }].concat([
          { id: '#17663f', judul: 'Hijau daun' }, { id: '#8a2f2b', judul: 'Merah bata' }, { id: '#5b3a8c', judul: 'Ungu tua' }, { id: '#1f2937', judul: 'Arang' }, { id: '#f2c230', judul: 'Kuning cerah' },
        ].filter(function (o) { return o.id !== TOKO.warna; })),
      },
      {
        id: 'huruf', judul: 'Hurufnya mau terasa seperti apa?', cerita: 'Lihat nama barang dan harganya.', saran: 'bersih',
        opsi: [
          { id: 'bersih', judul: 'Bersih', akibat: 'Mudah dibaca di semua ukuran. Kekurangannya, mirip banyak toko lain.' },
          { id: 'klasik', judul: 'Klasik', akibat: 'Terasa hangat dan berkelas. Kekurangannya, tulisan kecil sedikit lebih sulit dibaca di HP.' },
          { id: 'ramah', judul: 'Ramah', akibat: 'Terasa santai, cocok untuk makanan atau barang anak. Kekurangannya, kurang cocok untuk kesan serius.' },
        ],
      },
      {
        id: 'sudut', judul: 'Sudut tombol dan kartunya bagaimana?', cerita: 'Hal kecil yang diulang di semua layar.', saran: 'lembut',
        opsi: [
          { id: 'tegas', judul: 'Tegas', akibat: 'Terasa rapi dan serius. Kekurangannya, bisa terkesan kaku.' },
          { id: 'lembut', judul: 'Lembut', akibat: 'Aman untuk hampir semua toko. Kekurangannya, tidak terlalu khas.' },
          { id: 'bulat', judul: 'Bulat', akibat: 'Terasa ceria. Kekurangannya, tidak pas untuk tabel dan data yang padat.' },
        ],
      },
      {
        id: 'jarak', judul: 'Isinya mau lega atau rapat?', cerita: 'Jarak menentukan berapa banyak barang yang terlihat sekali buka.', saran: 'lega',
        opsi: [
          { id: 'lega', judul: 'Lega', akibat: 'Nyaman ditekan dan enak dilihat. Kekurangannya, lebih banyak menggulir.' },
          { id: 'rapat', judul: 'Rapat', akibat: 'Lebih banyak barang terlihat. Kekurangannya, mudah salah tekan kalau tombolnya terlalu dekat.' },
        ],
      },
    ],
    akhir: { judul: 'Empat layar, satu gaya', cerita: 'Semuanya membaca dari pilihan Anda. Mengganti satu nilai nanti cukup di satu tempat.' },
    pahami: [
      ['Perumpamaannya', 'Seragam toko. Kalau warnanya berganti, Anda mengubah satu contoh, bukan menjahit ulang satu per satu tanpa patokan.'],
      ['Istilahnya: design system', 'Kesepakatan gaya beserta potongan siap pakai, supaya semua layar terlihat satu keluarga.'],
      ['Istilahnya: token', 'Nama untuk satu nilai, misalnya "warna utama". Layar menyebut namanya, bukan kode warnanya.'],
      ['Istilahnya: komponen', 'Potongan yang dipakai berulang: tombol, kartu barang, kolom isian, pesan.'],
      ['Istilahnya: kontras', 'Beda terang antara tulisan dan latarnya. Tulisan biasa butuh minimal 4,5 supaya terbaca banyak orang.'],
      ['Yang ditulis di rancangan', 'Daftar token dan komponen, termasuk bentuknya saat ditekan, mati, memuat, dan salah. File yang sama dipakai Figma dan kode.'],
    ],
    ceritakan: 'Kenapa warna sebaiknya diberi nama dan disimpan di satu tempat?',
  };
