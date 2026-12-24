# Backend

Layar hanya meminta. Backend yang memutuskan. Pintu yang tidak ada di daftar ini berarti tertutup.

## Pintu backend

| Pintu | Siapa yang boleh | Yang dicek | Kalau ditolak |
|---|---|---|---|
| `GET /produk` | Semua orang | Hanya yang masih dijual, 24 per halaman; bisa dicari, dipilih kategorinya, atau disebut nomornya | Daftar kosong |
| `GET /foto/{nama}` | Semua orang | Nama foto yang dibuat toko sendiri | "Foto tidak ditemukan" |
| `GET /tanggal` | Semua orang | Dari batas memesan sampai 60 hari ke depan; hanya "masih bisa", "penuh", atau "libur" | Daftar kosong |
| `GET /ongkir` | Semua orang | Hanya kota yang dilayani | Daftar kosong |
| `GET /saya` | Semua orang | Hanya nama dan peran orang yang sedang masuk, dan kontak penjual | Tamu mendapat jawaban kosong |
| `POST /akun` | Tamu | Bentuk email, password minimal 12 huruf, dibatasi per jaringan | Pesan yang sama, baik email sudah terdaftar atau belum |
| `DELETE /akun` | Pemilik akun | Password dicek lagi, dan tidak ada pesanan yang masih berjalan | Akun tetap ada, dan alasannya dijelaskan |
| `POST /masuk` | Tamu | 5 kali salah ditahan 15 menit, per akun dan per jaringan | "Email atau password salah" |
| `POST /keluar` | Yang sedang masuk | Sesi dihapus di database | Tetap dianggap sudah keluar |
| `POST /lupa-password` | Tamu | Dibatasi per akun dan per jaringan | Pesan yang sama, baik email terdaftar atau tidak |
| `POST /password-baru` | Pemegang tautan | Berlaku 30 menit dan sekali pakai; sesi lama ditutup | "Tautan sudah tidak berlaku" |
| `POST /pesanan` | Pembeli | Kue dijual, jumlah 1 sampai 10, tanggal masih bisa, permintaan khusus paling panjang 200 huruf, harga dan ongkir dari database, tanda permintaan | Alasannya dijelaskan, pesanan tidak dibuat |
| `GET /pesanan` | Pembeli | Hanya miliknya, 20 per halaman | Daftar kosong |
| `GET /pesanan/{id}` | Pemilik pesanan, penjual | Pemiliknya, setiap kali dibuka | "Pesanan tidak ditemukan" |
| `POST /pesanan/{id}/bayar` | Pemilik pesanan | Belum lunas, belum batal, batas memesan belum lewat, jatah masih ada | Uang tidak ditarik, tanggal terdekat ditampilkan |
| `POST /pesanan/{id}/tanggal` | Pemilik pesanan | Belum dibayar, tanggal baru masih bisa | Tanggal lama tetap |
| `POST /pesanan/{id}/batal` | Pemilik pesanan | Belum lunas | "Pesanan sudah lunas, hubungi penjual" |
| `POST /kabar-pembayaran` | Layanan pembayaran | Tanda tangan, nomor pesanan, jumlah uang, belum pernah diproses | Ditolak dan dicatat, lalu statusnya ditanyakan langsung ke layanan |
| `GET /penjual/produk` | Penjual | Termasuk kue yang disembunyikan, 50 per halaman | Daftar kosong |
| `POST /penjual/produk` | Penjual | Nama, harga di atas 0, foto benar-benar gambar | Isian yang salah dijelaskan |
| `PATCH /penjual/produk/{id}` | Penjual | Harga di atas 0; menyembunyikan tidak membuang; perubahan dicatat | Isi lama tetap |
| `GET /penjual/jadwal` | Penjual | Satu bulan per permintaan | Daftar kosong |
| `PUT /penjual/jadwal/{tanggal}` | Penjual | Tanggal belum lewat, batas tidak di bawah yang sudah terisi, perubahan dicatat | Jadwal lama tetap, dan jumlah yang sudah terisi disebut |
| `GET /penjual/yang-dibuat` | Penjual | Satu tanggal per permintaan, hanya pesanan lunas | Daftar kosong |
| `GET /penjual/pesanan` | Penjual | 50 per halaman | "Pesanan tidak ditemukan" |
| `POST /penjual/pesanan/{id}/kirim` | Penjual | Pesanan sudah lunas | Status tidak berubah |
| `GET /sehat` | Pemantau | Database bisa dibaca | "tidak sehat", tanpa rincian |

## Langkah yang penting

**Buat pesanan**
1. Pastikan pembeli sudah masuk, kuenya masih dijual, dan tanggalnya masih bisa.
2. Hitung total dari harga dan ongkir di database, lalu salin ke pesanan.
3. Jatah belum berkurang. Batas bayarnya 24 jam, atau lebih cepat kalau batas memesannya lewat lebih dulu.

**Bayar**
1. Pastikan pesanan milik orang itu, belum lunas, dan belum batal.
2. Kalau sudah ada pembayaran berjalan, tampilkan pembayaran itu. Jangan membuat yang baru.
3. Ambil satu jatah sambil mengecek batas memesan, libur, dan yang sudah terisi, semuanya sekaligus.
4. Kalau tidak bisa, pesanan tetap menunggu bayar, uang tidak diminta, dan tanggal terdekat ditampilkan.
5. Kalau bisa, simpan pembayarannya dulu, baru hubungi layanan pembayaran.

**Terima kabar pembayaran**
1. Pastikan kabarnya asli, jumlahnya cocok, dan belum pernah diproses.
2. Berhasil: pesanan menjadi lunas dan email dijadwalkan. Jatahnya sudah diambil sebelumnya, jadi kabar yang datang setelah batas memesan tetap diterima.
3. Berhasil, tetapi pesanan sudah batal: buat satu pengembalian uang.
4. Gagal: buka jatahnya lagi. Pembeli boleh mencoba lagi selama batasnya belum lewat.

**Batalkan atau kedaluwarsa**
1. Pastikan pesanan belum lunas, lalu ubah menjadi batal.
2. Kalau jatahnya sempat diambil, buka lagi tepat satu kali.
3. Minta layanan pembayaran menutup pembayaran yang masih berjalan.
4. Khusus pesanan yang kedaluwarsa, pembayarannya ditutup lebih dulu. Kalau layanan menjawab bahwa uangnya sudah masuk, pesanannya menjadi lunas, bukan batal.

**Atur jadwal**
1. Batas baru tidak boleh lebih kecil daripada yang sudah terisi.
2. Hari libur menolak pesanan baru. Pesanan yang sudah dibayar untuk hari itu tetap ada, dan penjual diperingatkan sebelum menyimpan.

## Kesepakatan

- **Error seragam:** `kode`, `pesan` untuk pembeli, dan `nomor_kejadian`. Rinciannya hanya di log.
- **Permintaan yang bisa terulang** membawa kunci idempoten.
- **Tanggal kirim** disimpan sebagai tanggal, bukan jam. "Hari ini" selalu dihitung dengan WIB.
- **Uang** adalah rupiah utuh.
