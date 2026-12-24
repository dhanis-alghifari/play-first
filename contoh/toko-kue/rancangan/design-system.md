# Design system

Seragam toko. Warna, huruf, jarak, dan sudut disimpan di [tokens.json](tokens.json). Halaman tidak menulis warna sendiri, tetapi memanggil namanya lewat [token.css](../layar/token.css), yang dibuat otomatis.

Mengganti warna toko:

1. Ubah `color.utama` di tokens.json. Ganti juga dua temannya, `utama-ditekan` dan `utama-lembut`.
2. Jalankan `gaya.mjs tulis`. Warna yang membuat tulisan sulit dibaca langsung ditolak.
3. Buka lembar contoh di `/layar/komponen.html` saat toko latihan menyala, lalu lihat semuanya sekaligus.

Warna di `ikon.svg` dan di baris `theme-color` index.html tidak bisa memanggil nama, jadi nilainya diganti sendiri. Tesnya menolak kalau lupa.

## Komponen

| Komponen | Dipakai di | Keadaan |
|---|---|---|
| Tombol utama | Semua halaman, satu per layar | biasa, ditekan, fokus, menunggu, mati |
| Tombol kedua | Kembali, Tambah, Muat lagi, Coba lagi | biasa, ditekan, fokus, menunggu, mati |
| Tombol yang menghapus | Batalkan pesanan, Hapus akun | biasa, ditekan, fokus, menunggu, mati |
| Tombol tambah dan kurang | Rak toko, Keranjang | biasa, ditekan, mati |
| Kartu kue | Rak toko | biasa, sudah dipilih, foto gagal, memuat |
| Pilihan tanggal | Rak toko, Keranjang, Ganti tanggal | biasa, ditekan, dipilih, penuh, libur |
| Kolom isian | Masuk, Daftar, Keranjang, Atur kue, Atur jadwal | kosong, terisi, fokus, salah |
| Pesan | Semua halaman | berhasil, gagal, keterangan |
| Penanda status | Pesanan saya, Semua pesanan | menunggu bayar, diproses, lunas, dikirim, batal |
| Baris pesanan | Pesanan saya | biasa, memuat |
| Daftar | Rak toko, Keranjang, Pesanan saya, semua halaman penjual | kosong, gagal |
| Kotak kalender | Atur jadwal | biasa, ditekan, dipilih, penuh, libur, sudah lewat |
| Pertanyaan | Batalkan pesanan, Hapus akun | terbuka |

Tabel ini dan lembar contohnya dibandingkan oleh tes. Komponen atau keadaan yang hanya ada di salah satunya membuat tesnya gagal.

## Aturan

- Penanda status dan tanggal selalu memakai tulisan, tidak hanya warna.
- Tombol yang menunggu mengganti tulisannya dan tetap mudah dibaca. Yang dipudarkan hanya tombol mati.
- Di HP tidak ada kursor, jadi semua yang bisa ditekan berubah warna saat ditekan.
- Hurufnya bawaan HP. Tidak ada yang diunduh, dan ukurannya ikut membesar kalau pemilik HP memilih huruf besar.
- Tulisan minimal punya kontras 4,5 terhadap latarnya, dan pinggir kolom isian minimal 3.
