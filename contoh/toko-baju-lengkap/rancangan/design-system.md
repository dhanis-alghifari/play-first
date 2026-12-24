# Design system

Seragam toko. Warna, huruf, jarak, dan sudut disimpan di [tokens.json](tokens.json). Layar tidak menulis warna sendiri, tetapi memanggil namanya. Mengganti `color.utama` mengubah semua tombol sekaligus, termasuk di email nota.

## Komponen

| Komponen | Dipakai di | Keadaan |
|---|---|---|
| Tombol utama | Semua halaman, satu per layar | biasa, ditekan, mati, memuat (tulisannya menjadi "Sebentar...") |
| Tombol kedua | Kembali, Batalkan pesanan, Lihat semua | biasa, ditekan, mati |
| Kartu baju | Rak Toko | biasa, promo, habis, memuat (kotak abu-abu seukuran kartu) |
| Pilihan ukuran | Detail baju, Rak Toko | biasa, dipilih, habis (dicoret dan tidak bisa ditekan) |
| Kolom isian | Masuk, alamat, atur produk, pengaturan | kosong, terisi, salah (ditandai, alasannya di bawahnya), mati |
| Pesan | Semua halaman | berhasil, gagal (penjelasan dan tombol Coba lagi), keterangan |
| Penanda status | Pesanan saya, Semua pesanan | menunggu bayar, diproses, lunas, dikirim, batal |
| Baris pesanan | Pesanan saya, Semua pesanan, Permintaan tukar | biasa, memuat |

Penanda status selalu memakai warna dan tulisan, tidak hanya warna. Daftar yang masih kosong berisi satu kalimat dan satu tombol ke langkah berikutnya.

## Di Figma

Contoh ini belum dibuat di Figma, dan rancangannya tetap lengkap tanpa itu. Bahannya sudah siap: FigCraft membaca [tokens.json](tokens.json) langsung, dan impor bawaan Figma memakai [figma/variabel.json](figma/variabel.json). Setelah desainnya diubah di Figma, hasil ekspornya dibandingkan dengan `figma.mjs banding`, lalu pemilik toko memutuskan mana yang dibawa pulang. Sumber utamanya tetap tokens.json.
