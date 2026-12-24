# Frontend

Layar bertanya ke backend, lalu menunjukkan jawabannya. Kodenya ada di folder [layar](../layar), dan tampilan setiap halaman saat kosong, memuat, dan gagal ada di [tampilan.md](tampilan.md).

## Sambungan halaman

| Halaman | Mengambil | Mengirim | Setelah berhasil |
|---|---|---|---|
| Rak toko | `GET /tanggal`, `GET /produk`, `GET /foto/{nama}` | tidak ada | Tanggal yang masih bisa, kue, dan harganya |
| Keranjang dan bayar | `GET /saya`, `GET /tanggal`, `GET /ongkir`, `GET /produk` | `POST /pesanan` | Halaman pesanan yang baru dibuat |
| Pesanan saya | `GET /pesanan`, `GET /pesanan/{id}`, `GET /tanggal` | `POST /pesanan/{id}/bayar`, `POST /pesanan/{id}/tanggal`, `POST /pesanan/{id}/batal` | Status dari backend, bukan tebakan layar |
| Daftar dan masuk | tidak ada | `POST /akun`, `POST /masuk`, `POST /lupa-password`, `POST /password-baru` | Kembali ke halaman sebelum masuk |
| Akun saya | `GET /saya` | `POST /keluar`, `DELETE /akun` | Rak toko, sebagai tamu |
| Semua pesanan | `GET /penjual/pesanan` | `POST /penjual/pesanan/{id}/kirim` | Status Dikirim di kartu yang sama |
| Yang harus dibuat | `GET /penjual/yang-dibuat` | tidak ada | Jumlah setiap kue dan permintaan khususnya |
| Atur jadwal | `GET /penjual/jadwal` | `PUT /penjual/jadwal/{tanggal}` | Kalender memakai angka dari backend |
| Atur kue | `GET /penjual/produk` | `POST /penjual/produk`, `PATCH /penjual/produk/{id}` | Baris memakai isi dari backend |

## Tempat menyimpan data

| Data | Disimpan di | Kenapa |
|---|---|---|
| Pertanyaan atau formulir yang sedang terbuka | Layar | Tidak perlu diingat setelah ditutup |
| Keranjang dan tanggal yang dipilih | Perangkat | Pembeli bisa memilih tanpa akun, dan tidak hilang saat masuk |
| Alamat yang belum dikirim | Perangkat | Tidak hilang saat error atau dimuat ulang; dihapus setelah memesan atau keluar |
| Tanda permintaan pesanan | Perangkat | Pesanan yang dikirim ulang karena internet putus tidak menjadi dua |
| Harga, ongkir, dan total | Backend | Yang ditagih adalah hitungan backend; salinan harga di keranjang selalu dicocokkan lagi |
| Jatah, tanggal, dan status pesanan | Backend | Pembeli dan penjual harus melihat hal yang sama |
| Tanda sudah masuk | Backend | Browser hanya membawa cookie yang tidak bisa dibaca kode halaman |

Password tidak pernah disimpan di HP.

## Alamat halaman

| Alamat | Halaman |
|---|---|
| `/` | Rak toko. Kategori dan kata pencarian ikut di alamatnya |
| `/keranjang` | Keranjang dan bayar |
| `/pesanan-saya` | Pesanan saya |
| `/pesanan-saya/{id}` | Satu pesanan. Pembeli lain melihat "Pesanan tidak ditemukan" |
| `/akun-saya` | Akun saya |
| `/masuk` | Daftar dan masuk |
| `/daftar` | Daftar dan masuk |
| `/lupa-password` | Daftar dan masuk |
| `/password-baru` | Daftar dan masuk, dari tautan di email |
| `/atur/pesanan` | Semua pesanan |
| `/atur/yang-dibuat` | Yang harus dibuat. Tanggalnya ikut di alamat |
| `/atur/jadwal` | Atur jadwal. Bulannya ikut di alamat |
| `/atur/kue` | Atur kue |

Isi halamannya sama untuk semua orang dan tidak berisi data pribadi. Data selalu diminta lewat pintu yang dijaga backend. Kalau waktu masuk habis, pembeli masuk lagi lalu kembali ke alamat tadi. Hanya alamat di dalam toko yang diterima.

## Yang ditunggu dan yang tidak

- **Menunggu backend:** memesan, membayar, memindahkan tanggal, membatalkan, dan semua tombol Simpan. Tombolnya mati dan tulisannya berubah selama menunggu.
- **Harga berubah:** layar menunjukkan total lama dan baru, lalu meminta persetujuan.
- **Pembayaran diproses:** halaman bertanya sendiri, makin lama makin jarang, dan berhenti saat ditinggalkan.
- **Boleh lebih dulu:** memilih tanggal dan mengubah isi keranjang.
