# Rancangan Dapur Manis

Contoh aplikasinya sudah dibangun dari rancangan ini. Pembayaran dan emailnya masih latihan.

## Gambaran besar

- **Tampilan:** halaman yang dilihat pembeli dan penjual.
- **Backend:** yang memeriksa aturan, termasuk jatah dan batas memesan.
- **Database:** buku catatan toko. Saran: PostgreSQL yang diurus penyedia layanan.
- **Layanan pembayaran:** pihak luar yang menarik dan mengembalikan uang.

Tampilan tidak pernah mengubah database langsung. Rinciannya ada di [tampilan](rancangan/tampilan.md), [design system](rancangan/design-system.md), [frontend](rancangan/frontend.md), [backend](rancangan/backend.md), [keamanan](rancangan/keamanan.md), dan [uji kebutuhan](rancangan/uji.md).

## Desain database

| Catatan | Isinya | Terhubung ke |
|---|---|---|
| Pengguna | Nama, email, dan peran: pembeli atau penjual | tidak ada |
| Produk | Nama kue, keterangan, kategori, foto, harga sekarang, dan tanda kalau disembunyikan | tidak ada |
| Jadwal | Satu baris untuk satu tanggal: batas pesanan, yang sudah terisi, dan libur atau tidak | tidak ada |
| Pesanan | Pemilik, untuk tanggal berapa, alamat, status, total, dan batas waktu bayar | Pengguna, Jadwal |
| Isi pesanan | Salinan nama dan harga kue saat dipesan, jumlahnya, dan permintaan khususnya | Pesanan, Produk |
| Pembayaran | Pesanan yang dibayar, jumlah uang, dan statusnya | Pesanan |
| Pengembalian uang | Pembayaran yang dikembalikan dan statusnya | Pembayaran |
| Kabar pembayaran | Kabar yang sudah diterima, supaya tidak diproses dua kali | Pembayaran |
| Tarif ongkir | Kota dan ongkirnya | tidak ada |
| Pengaturan toko | Batas pesanan yang biasa, batas memesan, dan batas waktu bayar | tidak ada |
| Sesi | Siapa sedang masuk dan sampai kapan | Pengguna |
| Percobaan masuk | Hitungan password salah | tidak ada |
| Tautan sekali pakai | Tautan lupa password, hanya sidiknya | Pengguna |
| Tugas belakang | Email dan pengecekan yang dikerjakan belakangan | tidak ada |
| Catatan kejadian | Siapa mengubah harga, jatah, dan hari libur | Pengguna |

Tiga aturan dijaga juga oleh database sebagai pengaman terakhir:
- yang terisi tidak bisa melebihi batas hari itu
- satu pesanan hanya punya satu pembayaran yang sedang berjalan atau berhasil
- satu pembayaran hanya bisa dikembalikan sekali

Keranjang disimpan di HP pembeli sampai ia membuat pesanan. Bentuk teknisnya ada di schema.sql.

### Status pesanan

`Menunggu bayar` → `Pembayaran diproses` → `Lunas` → `Dikirim`

Pesanan bisa menjadi `Batal` hanya sebelum lunas, dan tidak pernah hidup lagi.

### Kapan jatah berkurang

| Yang terjadi | Jatah tanggal itu |
|---|---|
| Pesanan dibuat | Belum berkurang |
| Tombol Bayar ditekan | Berkurang satu, sebelum uang diminta |
| Pembayaran gagal, kedaluwarsa, atau dibatalkan | Dibuka lagi, tepat satu kali |
| Lunas dan dikirim | Tetap terpakai |

## Peta kebutuhan

| Kebutuhan | Halaman | Backend | Database | Cara uji |
|---|---|---|---|---|
| FR-1 | Rak toko | `GET /produk`, `GET /tanggal` | `produk`, `jadwal` | Penuhkan satu tanggal, tanggal itu tampil penuh |
| FR-2 | Daftar dan masuk | `POST /akun`, `POST /masuk`, `POST /keluar` | `pengguna`, `sesi`, `percobaan_masuk` | Setelah keluar, Pesanan saya tertutup |
| FR-3 | Keranjang dan bayar | `GET /tanggal`, `POST /pesanan` | `jadwal`, `pesanan` | Kirim tanggal hari ini tanpa lewat tombol, ditolak |
| FR-4 | Keranjang dan bayar | `POST /pesanan` | `isi_pesanan` | Tulis 201 huruf, ditolak dan tulisannya tidak hilang |
| FR-5 | Keranjang dan bayar | `GET /ongkir`, `POST /pesanan` | `pesanan`, `isi_pesanan`, `tarif_ongkir` | Total di keranjang sama dengan total di pesanan |
| FR-6 | Keranjang dan bayar, Pesanan saya | `POST /pesanan/{id}/bayar` | `pesanan`, `jadwal`, `pembayaran` | Bayar dua kali bersamaan, uang ditarik dan jatah terpakai sekali |
| FR-7 | Pesanan saya | `POST /pesanan/{id}/tanggal` | `pesanan`, `jadwal` | Pindahkan ke tanggal penuh, ditolak dan tanggal lama tetap |
| FR-8 | Pesanan saya | `POST /pesanan/{id}/batal` | `pesanan`, `jadwal` | Batalkan dua kali, jatah dibuka tepat sekali |
| FR-9 | Pesanan saya | `GET /pesanan`, `GET /pesanan/{id}` | `pesanan`, `isi_pesanan` | Budi membuka pesanan Ani, jawabannya "Pesanan tidak ditemukan" |
| FR-10 | Daftar dan masuk | `POST /lupa-password`, `POST /password-baru` | `tautan_sekali_pakai`, `sesi` | Tautan dipakai dua kali, yang kedua ditolak |
| FR-11 | Atur kue | `GET /penjual/produk`, `POST /penjual/produk`, `PATCH /penjual/produk/{id}` | `produk`, `catatan_kejadian` | Ubah harga, pesanan lama tetap memakai harga lama |
| FR-12 | Atur jadwal | `GET /penjual/jadwal`, `PUT /penjual/jadwal/{tanggal}` | `jadwal`, `pengaturan_toko`, `catatan_kejadian` | Turunkan batas di bawah yang sudah terisi, ditolak |
| FR-13 | Yang harus dibuat | `GET /penjual/yang-dibuat` | `pesanan`, `isi_pesanan` | Jumlah di daftar sama dengan jumlah di semua pesanan lunas hari itu |
| FR-14 | Semua pesanan | `GET /penjual/pesanan`, `POST /penjual/pesanan/{id}/kirim` | `pesanan` | Pesanan yang belum lunas tidak bisa ditandai dikirim |
| FR-15 | Email nota, Pesanan saya | `POST /kabar-pembayaran` | `kabar_pembayaran`, `pembayaran`, `tugas_belakang` | Kirim kabar yang sama dua kali, hanya satu email terkirim |
| FR-16 | Pesanan saya | `POST /kabar-pembayaran` | `pengembalian_uang` | Uang masuk setelah batal, tepat satu pengembalian dibuat |
| FR-17 | Pesanan saya | tidak perlu, dikerjakan pekerja belakang | `pesanan`, `jadwal`, `tugas_belakang` | Majukan jam tes 24 jam, pesanan batal dan jatahnya kembali |
| NFR-1 | Rak toko | `GET /produk` | `produk` | Isi 5.000 kue latihan, buka dengan 4G, tampil paling lama 3 detik |
| NFR-2 | Semua halaman setelah masuk | `GET /pesanan/{id}` | `pengguna`, `sesi` | Panggil setiap pintu sebagai tamu, pembeli lain, dan penjual; hasilnya sesuai tabel |
| NFR-3 | Keranjang dan bayar | `POST /pesanan/{id}/bayar` | `jadwal`, `pembayaran` | 100 pembeli membayar untuk 20 jatah bersamaan, tepat 20 yang lunas |
| NFR-4 | tidak perlu | `GET /sehat` | `pesanan`, `pembayaran` | Pulihkan cadangan ke tempat baru, catat lamanya |
| NFR-5 | Semua halaman | tidak perlu | tidak perlu | Lima orang baru memesan dari HP, minimal empat berhasil tanpa bertanya |
| NFR-6 | Keranjang dan bayar | `GET /tanggal`, `POST /pesanan/{id}/bayar` | `jadwal`, `pesanan` | Jam HP dimundurkan sehari, batasnya tetap mengikuti WIB |

## Urutan membangun

Setiap langkah berhenti sebentar supaya hasilnya bisa dicoba.

Langkah 1 sampai 7 sudah dibangun: [halamannya](layar) dan [backend-nya](backend/README.md), dengan pembayaran dan email latihan. Langkah 8 dan minggu mencocokkan dengan catatan kertas belum dilakukan. Hasil tesnya ada di [rancangan/hasil-uji.md](rancangan/hasil-uji.md).

1. **Rak toko dengan data karangan.** Hasilnya halaman yang bisa dibuka di HP, lengkap dengan tanggal yang penuh dan libur.
2. **Akun dan hak akses.** Tes: tebak-password, password-bocor, pembeli-jadi-penjual.
3. **Halaman penjual.** Atur kue dan atur jadwal.
4. **Pesanan dan tanggal.** Tes: pesanan-orang-lain, harga-dari-browser, harga-berubah, tanggal-mepet.
5. **Pembayaran dalam mode latihan**, tanpa uang sungguhan. Tes: jatah-terakhir, bayar-dua-kali, bayar-setelah-batal, kabar-bayar-palsu.
6. **Pekerjaan belakang.** Email, pesanan kedaluwarsa, dan pengembalian uang.
7. **Yang harus dibuat dan pengiriman.** Dicocokkan dengan catatan kertas selama satu minggu.
8. **Toko latihan, cadangan, dan pemantauan.** Dibuka untuk pembeli setelah semua tes LULUS.

Setiap langkah baru selesai kalau tiga kasus dari kebutuhannya di [rancangan/uji.md](rancangan/uji.md) juga LULUS.
