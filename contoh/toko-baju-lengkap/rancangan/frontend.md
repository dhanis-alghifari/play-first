# Frontend

Layar bertanya ke backend, lalu menunjukkan jawabannya. Tampilan setiap halaman saat kosong, memuat, dan gagal ada di [tampilan.md](tampilan.md).

## Sambungan halaman

| Halaman | Mengambil | Mengirim | Setelah berhasil |
|---|---|---|---|
| Rak Toko | `GET /produk` | tidak ada | Foto, harga, dan ukuran yang masih ada |
| Detail baju | `GET /produk/{id}` | tidak ada | Tombol beli menyala setelah ukuran dipilih |
| Daftar dan masuk | tidak ada | `POST /akun`, `POST /masuk`, `POST /keluar` | Kembali ke halaman sebelum masuk |
| Lupa password | tidak ada | `POST /lupa-password`, `POST /password-baru` | Pesan yang sama untuk semua email, lalu halaman masuk |
| Keranjang dan alamat | `GET /produk/{id}`, `GET /ongkir` | `POST /pesanan` | Halaman pesanan yang baru dibuat |
| Pesanan saya | `GET /pesanan`, `GET /pesanan/{id}` | `POST /pesanan/{id}/bayar`, `POST /pesanan/{id}/batal`, `POST /pesanan/{id}/diterima`, `POST /pesanan/{id}/tukar` | Status dari backend, bukan tebakan layar |
| Atur produk | `GET /produk` | `POST /penjual/produk`, `PATCH /penjual/produk/{id}`, `DELETE /penjual/produk/{id}`, `PATCH /penjual/ukuran/{id}/stok` | Baris memakai angka dari backend |
| Semua pesanan | `GET /penjual/pesanan` | `POST /penjual/pesanan/{id}/kirim` | Pesanan pindah ke bagian Dikirim |
| Permintaan tukar | `GET /penjual/pesanan` | `POST /penjual/tukar/{id}/jawab` | Jawaban dan jamnya terlihat |
| Kasir kios | `GET /produk` | `POST /kios/masuk`, `POST /kios/penjualan`, `POST /kios/penjualan/{id}/batal` | Nota, atau tanda "menunggu internet" |
| Catatan stok | `GET /produk` | `POST /kios/stok` | Perubahan baru di baris paling atas |
| Antar pesanan | `GET /kurir/pesanan` | `POST /kurir/pesanan/{id}/sampai` | Antaran hilang dari daftar |
| Chat | `GET /chat` | `POST /chat` | Balasan dengan tanda "Dijawab AI" |
| Persetujuan | `GET /penjual/usulan` | `POST /penjual/usulan/{id}/putuskan`, `POST /penjual/chat/{id}/pegang` | Usulan pindah ke bagian Sudah diputuskan |
| Laporan harian | `GET /penjual/laporan` | tidak ada | Laporan tanggal yang dipilih |
| Pengaturan toko | `GET /ongkir` | `PUT /penjual/pengaturan` | Angka baru dari backend |

## Tempat menyimpan data

| Data | Disimpan di | Kenapa |
|---|---|---|
| Menu terbuka dan ukuran yang sedang dipilih | Layar | Tidak perlu diingat setelah ditutup |
| Keranjang sebelum masuk akun | Perangkat | Pembeli bisa memilih tanpa mendaftar; digabung saat masuk |
| Isian alamat yang belum dikirim | Perangkat | Tidak hilang saat error atau dimuat ulang; dihapus setelah pesanan dibuat |
| Penjualan kios saat internet mati | Perangkat | Dikirim ulang dengan nomor yang sama setelah internet menyala |
| Harga, ongkir, dan total | Backend | Layar hanya menampilkan; yang ditagih adalah hitungan backend |
| Stok dan status pesanan | Backend | Pembeli dan penjual harus melihat hal yang sama |
| Tanda sudah masuk | Backend | Browser hanya membawa cookie yang tidak bisa dibaca kode halaman |

Kalau dua keranjang digabung, barang yang sama dijumlahkan sampai batas 10, lalu harga dan stoknya ditanyakan lagi.

## Alamat halaman

- Setiap baju dan setiap pesanan punya alamat sendiri. Kategori, ukuran, dan kata pencarian ikut di alamat rak.
- Pembeli lain yang membuka alamat pesanan Ani melihat "Pesanan tidak ditemukan".
- Kalau waktu masuk habis, pembeli masuk lagi lalu kembali ke alamat tadi. Hanya alamat di dalam toko yang diterima.

## Yang ditunggu dan yang tidak

- **Menunggu backend:** memesan, membayar, membatalkan, stok, harga, dan status. Tombolnya mati selama menunggu.
- **Harga berubah:** layar menunjukkan harga lama dan baru, lalu meminta persetujuan sebelum memesan.
- **Boleh lebih dulu:** membuka menu dan mengubah isi keranjang.
