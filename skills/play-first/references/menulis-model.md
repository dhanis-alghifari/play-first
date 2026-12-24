# Menulis model.js

Baca ini hanya kalau perlu menambah atau mengubah kejadian. Untuk kejadian yang sudah tersedia, cukup jalankan siapkan.mjs. Contoh lengkap ada di `assets/kejadian/`.

Kapan menambah kejadian: cerita pengguna punya masalah khas (pesanan dibuat dulu baru dimasak, barang mudah basi, stok dibagi dengan toko fisik), atau pengguna berkata "ini tidak boleh terjadi". Tambahkan di akhir daftar `kejadian` di model.js tahap yang cocok. Jangan mengubah ID yang sudah pernah diputuskan. Setelah itu jalankan siapkan.mjs lagi supaya mesinnya versi terbaru, lalu pengguna memuat ulang halaman di browser yang sama. Tombol "Mulai dari awal" menghapus semua keputusan di halaman itu, jadi jangan menyuruh pengguna menekannya kecuali memang ingin mengulang.

Teks permainan bawaan sudah punya bahasa Inggris. Kejadian yang kamu tulis sendiri belum, jadi tulis langsung dalam bahasa yang dipakai pengguna. Teks yang tidak dikenal tampil apa adanya di kedua bahasa. Jangan mengubah `play/bahasa.js`, karena siapkan.mjs menulisnya ulang.

Skrip biasa tanpa `import` atau `export`, dan tanpa `document` atau `window`, karena dijalankan browser dan pengecek. Semua teksnya untuk pemula, tanpa SQL.

```js
globalThis.PlayModel = {
  toko: { nama: 'Toko Benang', warna: '#27408b' }, // warna gelap, karena tulisan tombolnya putih
  belanjaNormal: {
    judul: 'Belanja sampai berhasil',
    cerita: 'Ani mau membeli satu kemeja.',
    awal: { lunas: false },
    aksi: [{ jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar' }],
    jalankan: function (kondisi) { kondisi.lunas = true; },
    hasilWajib: function (kondisi) { return kondisi.lunas; },
    layar: function (kondisi) { return { judul: kondisi.lunas ? 'Lunas' : 'Pesanan 101' }; },
    catatan: function (kondisi) {
      return [{ judul: 'Pesanan', kolom: ['Nomor', 'Status'], baris: [['101', kondisi.lunas ? 'Lunas' : 'Menunggu bayar']] }];
    },
    beres: { judul: 'Belanja berhasil', isi: 'Pesanan Ani lunas.' },
  },
  kejadian: [
    {
      id: 'bayar-dua-kali',
      judul: 'Tombol bayar ditekan dua kali',
      cerita: 'Internet Ani lambat, jadi tombolnya ditekan lagi.',
      wajib: true, // hanya untuk aturan wajib
      aturan: 'Satu pesanan hanya bisa dibayar sekali.',
      alasan: 'Uang pembeli tidak boleh ditarik dua kali.',
      awal: { sudahDibayar: false, uangMasuk: 0 },
      // Satu aksi = satu tombol di layar orang itu. petunjuk boleh kosong.
      aksi: [
        { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar' },
        { jenis: 'bayar', oleh: 'Ani', tombol: 'Bayar', petunjuk: 'Ani tidak sabar.' },
      ],
      // Mengubah kondisi secara langsung. aturanAktif bernilai true atau false.
      // pilihan berisi id pilihan pengguna, atau undefined. kondisi.kabar = cerita singkat yang baru terjadi.
      jalankan: function (kondisi, aksi, aturanAktif, pilihan) {
        if (aturanAktif && kondisi.sudahDibayar) {
          kondisi.kabar = 'Pesanan sudah lunas, jadi uang tidak ditarik lagi.';
          return;
        }
        kondisi.sudahDibayar = true;
        kondisi.uangMasuk += 150000;
        kondisi.kabar = 'Uang Ani ditarik.';
      },
      // Harus mengembalikan true atau false.
      hasilWajib: function (kondisi) { return kondisi.uangMasuk === 150000; },
      layar: function (kondisi, orang) {
        return { judul: 'Pesanan ' + orang, baris: [['Uang ditarik', kondisi.uangMasuk]] };
      },
      catatan: function (kondisi) {
        return [{ judul: 'Pembayaran', kolom: ['Pesanan', 'Uang masuk'], baris: [['101', kondisi.uangMasuk]] }];
      },
      masalah: { judul: 'Ani membayar dua kali', isi: 'Uangnya ditarik dua kali untuk satu pesanan.' },
      beres: { judul: 'Uang ditarik sekali', isi: 'Tekanan kedua tidak menarik uang lagi.' },
      pahami: {
        perumpamaan: 'Tombol lift ditekan berkali-kali, liftnya tetap datang satu kali.',
        istilah: [{ nama: 'idempoten', arti: 'Perintah yang diulang hasilnya tetap sama.' }],
        dicatat: 'Setiap pembayaran menyebut nomor pesanannya.',
        dicek: 'Apakah pesanan itu sudah lunas.',
      },
    },
  ],
};
```

- **Pilihan bisnis:** tambahkan `pertanyaan` dan `pilihan: [{ id, judul, akibat, saran: true }]`, dengan `saran` hanya di satu pilihan. `jalankan` harus memberi hasil berbeda untuk tiap pilihan, dan semuanya harus memenuhi `hasilWajib`.
- **Isi `layar`:** semuanya boleh kosong. `judul`, `gambar` (teks `<svg>` atau emoji), `nama`, `harga`, `daftar: [{ gambar, nama, harga }]`, `baris: [[label, nilai]]`, dan `pesan: { jenis, teks }` dengan jenis `sukses`, `bahaya`, atau kosong. Tombol muncul otomatis dari `aksi`.
- **Isi `catatan`:** sel yang salah boleh ditulis `{ teks: -1, bahaya: true }`. Perubahan ditandai kuning otomatis.
- **Orang:** paling banyak dua per kejadian supaya muat di HP. Bank atau kurir juga boleh menjadi "orang".
- **ID:** tanpa spasi atau titik dua. `awal` dan `aksi` hanya berisi data, bukan fungsi.
- Masalahnya harus muncul dari alur toko yang wajar; jangan membuat `jalankan` sengaja gagal hanya supaya lolos pengecek.

## Tambahan untuk tahap selain database
Semuanya boleh kosong, di dalam `PlayModel`:
- `tahap`: nama tahap di kepala halaman.
- `papan: { kiri, kanan }`: judul dua kolom, misalnya `{ kiri: 'Layar', kanan: 'Catatan backend' }`.
- `pemanasan: { jejak, lanjut }`: nama langkah pertama dan kalimat sebelum kejadian dimulai.
- `label: { dicatat, dicek }`: judul dua baris terakhir di bagian pahami.
- `ceritakan`: satu pertanyaan yang dijawab pengguna dengan kata sendiri di akhir.
- `peta`: alamat ke peta.html, diisi otomatis oleh siapkan.mjs.

Di dalam kejadian: `orang: ['Ani', 'Server toko']` untuk menampilkan pihak yang tidak menekan tombol.

Di dalam hasil `layar`:
- `batang: [{ nama, isi, batas, satuan }]`: batang ukuran. Merah otomatis kalau `isi` melewati `batas`.
- `berkas: [{ nama, tanda, catatan }]`: daftar file. `tanda` berisi `ubah`, `lupa`, atau kosong.

## Papan pilihan (tampilan, design system, tech stack)
Tiga tahap ini memakai `PlayPilihan`, bukan kejadian. Yang boleh disesuaikan adalah teks, `opsi`, `akibat`, dan `saran`. Setiap `akibat` harus jujur menyebut kekurangannya. ID pertanyaan dan opsi yang sudah diputuskan jangan diganti.

Bagian 2 tampilan dan design system memakai `PlayDesain` di `desain.js`, yang ditulis oleh siapkan.mjs. Halaman galeri mengikuti kartu di tahap kebutuhan, jadi untuk mengubah halamannya, ubah kartunya.
