# Design system

Seragam toko. Warna, huruf, jarak, dan sudut disimpan di [tokens.json](tokens.json). Layar tidak menulis warna sendiri, tetapi memanggil namanya. Mengganti `color.utama` mengubah semua tombol sekaligus, termasuk di email nota.

## Komponen

| Komponen | Dipakai di | Keadaan |
|---|---|---|
| Tombol utama | Semua halaman, satu per layar | biasa, ditekan, mati, memuat |
| Tombol kedua | Kembali, Batalkan pesanan, Lihat semua | biasa, ditekan, mati |
| Kartu baju | Rak Toko | biasa, promo, habis, memuat |
| Pilihan ukuran | Detail baju, Rak Toko | biasa, dipilih, habis |
| Kolom isian | Masuk, alamat, atur produk, pengaturan | kosong, terisi, salah, mati |
| Pesan | Semua halaman | berhasil, gagal, keterangan |
| Penanda status | Pesanan saya, Semua pesanan | menunggu bayar, diproses, lunas, dikirim, batal |
| Baris pesanan | Pesanan saya, Semua pesanan, Permintaan tukar | biasa, memuat |

## Di Figma

Contoh ini belum dibuat di Figma. Kalau mau dilanjutkan: tokens.json menjadi variabel Figma lewat FigCraft, delapan komponen di atas dibuat, lalu disusun menjadi Rak Toko, Detail baju, Keranjang, dan Pesanan saya. Perubahan di Figma dibawa kembali ke tokens.json, karena file itu tetap sumber utamanya.
