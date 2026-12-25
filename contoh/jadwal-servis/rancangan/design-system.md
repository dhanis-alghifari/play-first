# Design system

Seragam Servis Sejuk (booking dan jadwal). Warna, huruf, jarak, dan sudut disimpan di [tokens.json](tokens.json). Halaman memanggil namanya, bukan menulis nilainya.

## Sebelum membuat apa pun

1. Cari komponennya di tabel di bawah. Kalau ada, pakai.
2. Kalau belum ada, tambahkan dulu ke tabel ini dan ke lembar contoh, lengkap dengan semua keadaannya. Baru dipakai di halaman.
3. Susun halamannya dari komponen itu. Warna dan ukuran hanya dipanggil dengan namanya.

Ini berlaku untuk halaman baru, perbaikan kecil, email, dan kotak pesan.

## Komponen

| Komponen | Dipakai di | Keadaan |
|---|---|---|
| Tombol utama | Satu per layar, untuk langkah terpenting | biasa, ditekan, fokus, menunggu, mati |
| Tombol kedua | Kembali, Coba lagi, dan langkah tambahan | biasa, ditekan, fokus, menunggu, mati |
| Tombol yang menghapus | Hapus dan batalkan | biasa, ditekan, fokus, menunggu, mati |
| Kolom isian | Semua formulir | kosong, terisi, fokus, salah |
| Pilihan | Memilih satu dari beberapa: ukuran, jam, atau kategori | biasa, ditekan, dipilih, tidak bisa |
| Grup pilihan | Memilih hari dan jam di halaman pesan jam | belum dipilih, dipilih, salah |
| Kartu | Satu hal dengan gambar atau keterangan | biasa, memuat |
| Baris daftar | Banyak hal yang serupa | biasa, memuat |
| Tabel | Data yang perlu dibandingkan | biasa |
| Angka ringkasan | Satu angka yang dilihat lebih dulu | biasa |
| Pesan | Kabar setelah menekan sesuatu | berhasil, gagal, keterangan |
| Penanda status | Keadaan satu hal, selalu dengan tulisan | selesai, menunggu, keterangan, gagal, tidak aktif |
| Daftar | Saat isinya tidak ada atau tidak bisa dibuka | kosong, gagal |
| Menu atas | Semua halaman | biasa, dibuka |

Baris yang tidak dipakai boleh dihapus. Yang baru ditambahkan saat dibutuhkan, bukan sekarang.

## Aturan

- Satu layar punya satu tombol utama.
- Status dan pesan selalu memakai tulisan, tidak hanya warna.
- Tombol yang menunggu mengganti tulisannya dan tetap mudah dibaca. Yang dipudarkan hanya tombol mati.
- Semua yang bisa ditekan berubah saat ditekan, dan tingginya minimal 44 piksel.
- Daftar yang kosong berisi satu kalimat dan satu tombol ke langkah berikutnya.
