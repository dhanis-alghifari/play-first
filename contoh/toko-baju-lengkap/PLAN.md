# Rancangan Toko Benang

Aplikasi belum dibangun. Rancangan ini menunggu persetujuan pengguna.

## Gambaran besar

Toko terdiri dari empat bagian utama:

- **Tampilan:** halaman yang dilihat pembeli dan penjual.
- **Backend:** petugas di balik layar yang mengecek aturan.
- **Database:** buku catatan toko. Saran: PostgreSQL.
- **Layanan pembayaran:** pihak luar yang menarik dan mengembalikan uang.

Rincian tiap bagian ada di folder rancangan: [tampilan](rancangan/tampilan.md), [design system](rancangan/design-system.md), [backend](rancangan/backend.md), [keamanan](rancangan/keamanan.md), [frontend](rancangan/frontend.md), [sistem](rancangan/sistem.md), [tech stack](rancangan/tech-stack.md), [struktur kode](rancangan/struktur-kode.md), [infra](rancangan/infra.md), [kios dan tim](rancangan/operasional.md), [asisten AI](rancangan/asisten-ai.md), dan [uji kebutuhan](rancangan/uji.md).

Tampilan tidak pernah mengubah database langsung. Semua permintaan melewati backend.

```
Pembeli / Penjual -> Tampilan -> Backend -> Database
                                   ^  |
                                   |  v
                            Layanan pembayaran
```

## Desain database

| Catatan | Isinya | Terhubung ke |
|---|---|---|
| Pengguna | Nama, email, dan peran: pembeli atau penjual | tidak ada |
| Produk | Nama, foto, harga sekarang, dan tanda kalau sudah dihapus | tidak ada |
| Ukuran | Ukuran tiap produk dan sisa stoknya | Produk |
| Pesanan | Pemilik, alamat, catatan pembeli, status, total, dan batas waktu bayar | Pengguna |
| Isi pesanan | Salinan nama baju, ukuran, dan harga saat dipesan, serta jumlahnya | Pesanan, Ukuran |
| Pembayaran | Pesanan yang dibayar, jumlah uang, dan statusnya | Pesanan |
| Pengembalian uang | Pembayaran yang dikembalikan dan statusnya | Pembayaran |
| Kabar pembayaran | Kabar yang sudah diterima, supaya kabar yang sama tidak diproses dua kali | Pembayaran |
| Daftar tunggu | Siapa menunggu ukuran apa, dan apakah sudah dikabari | Pengguna, Ukuran |
| Tarif ongkir | Wilayah dan ongkirnya, bisa diubah penjual | tidak ada |
| Pengaturan toko | Batas waktu bayar | tidak ada |
| Permintaan tukar | Barang yang ingin ditukar, alasannya, dan jawabannya | Isi pesanan |
| Sesi | Siapa sedang masuk dan sampai kapan | Pengguna |
| Percobaan masuk | Hitungan password salah, untuk membatasi penebak | tidak ada |
| Tautan sekali pakai | Tautan lupa password, hanya sidiknya yang disimpan | Pengguna |
| Tugas belakang | Email dan pengecekan yang dikerjakan belakangan | tidak ada |
| Catatan kejadian | Siapa mengubah harga, stok, ongkir, dan refund | Pengguna |
| Staf | Nama, PIN dalam bentuk hash, dan perannya: kasir, kepala kios, atau kurir | tidak ada |
| Penjualan kios | Nomor dari tablet, siapa kasirnya, cara bayar, dan alasan kalau batal | Staf |
| Isi penjualan kios | Baju, ukuran, harga, dan jumlahnya | Penjualan kios, Ukuran |
| Mutasi stok | Setiap barang masuk, terjual, rusak, dan koreksi, dengan orang dan buktinya | Ukuran, Staf, Pengguna |
| Pengantaran | Kurir, foto, lokasi, dan jam sampai | Pesanan, Staf |
| Percakapan dan isi chat | Siapa yang sedang memegang percakapan: asisten atau penjual | Pengguna |
| Usulan asisten | Yang disiapkan asisten, dan siapa yang menyetujui atau menolaknya | Percakapan dan isi chat, Pengguna |
| Tugas terjadwal | Tugas apa, untuk tanggal berapa, dan hasilnya | tidak ada |

Keranjang disimpan di browser pembeli sampai ia membuat pesanan.

Database juga menjaga sebagian aturan sebagai pengaman terakhir:
- sisa stok tidak bisa kurang dari 0
- satu pesanan hanya bisa punya satu pembayaran yang sedang berjalan atau berhasil
- satu pembayaran hanya bisa dikembalikan sekali

Kalau pembeli minta akunnya dihapus, nama, email, dan alamatnya disamarkan. Pesanan dan angkanya tetap ada supaya laporan tidak berubah.

Bentuk teknisnya ada di schema.sql.

### Status pesanan

`Menunggu bayar` → `Pembayaran diproses` → `Lunas` → `Dikirim`

Pesanan bisa menjadi `Batal` hanya sebelum lunas. Pesanan batal tidak pernah aktif lagi.

## Desain backend

**Buat pesanan**
1. Pastikan pembeli sudah masuk akun, produknya masih dijual, dan stoknya cukup.
2. Hitung total dari harga di database, bukan dari angka yang dikirim browser.
3. Salin nama, ukuran, dan harga ke pesanan. Stok belum berkurang.

**Bayar**
1. Pastikan pesanan milik orang itu, belum lunas, dan belum batal.
2. Kalau sudah ada pembayaran berjalan, tampilkan pembayaran itu. Jangan membuat yang baru.
3. Cek dan sisihkan stok untuk semua isi pesanan sekaligus. Kalau satu saja kurang, tidak ada stok yang disisihkan.
4. Kalau stok habis, batalkan pesanan, catat pembeli di daftar tunggu, dan jangan tarik uang.
5. Kalau stok cukup, simpan pembayaran dulu, baru hubungi layanan pembayaran memakai harga yang terkunci. Nomor pembayaran yang sama dipakai kalau permintaannya diulang.

**Terima kabar pembayaran**
1. Pastikan kabar benar-benar berasal dari layanan pembayaran dan jumlah uangnya cocok.
2. Abaikan kabar yang sudah pernah diproses.
3. Kalau berhasil dan pesanan masih menunggu kabar, ubah menjadi lunas.
4. Kalau berhasil tetapi pesanan sudah batal atau sudah lunas lewat pembayaran lain, buat pengembalian uang.
5. Kalau gagal, kembalikan stok yang disisihkan. Pembeli boleh mencoba lagi selama batas waktunya belum lewat.

**Batalkan pesanan**
1. Pastikan pesanan milik orang itu dan belum lunas.
2. Ubah menjadi batal dan kembalikan stok yang sempat disisihkan, tepat satu kali.
3. Minta layanan pembayaran menutup pembayaran yang masih berjalan. Kalau uang telanjur masuk, uangnya dikembalikan.

Pesanan yang melewati batas waktu dibatalkan otomatis dengan langkah yang sama.

**Ubah harga:** khusus penjual. Hanya harga produk yang berubah; pesanan yang sudah dibuat tidak disentuh.

**Hapus produk:** khusus penjual. Produk disembunyikan dan tidak bisa dipesan lagi. Pesanan yang sudah dibayar tetap dikirim. Pesanan yang pembayarannya sedang diproses tetap ditunggu kabarnya, lalu dikirim kalau lunas. Pesanan yang belum dibayar dibatalkan (saran, belum diputuskan).

**Buka pesanan:** hanya untuk pemilik pesanan dan penjual. Orang lain mendapat jawaban "Pesanan tidak ditemukan".

**Isi stok:** khusus penjual. Setelah stok bertambah, orang di daftar tunggu dikabari lewat email satu kali. Kabar ini tidak memesankan baju; siapa cepat, dia dapat.

## Peta kebutuhan

Setiap kebutuhan punya halaman, pintu backend, catatan database, dan cara uji. Kalau satu kotak kosong, berarti ada yang terlupa.

| Kebutuhan | Halaman | Backend | Database | Cara uji |
|---|---|---|---|---|
| FR-1 | Rak Toko, Detail baju | `GET /produk`, `GET /produk/{id}` | `produk`, `ukuran_produk` | Cari "linen", hanya baju yang masih dijual yang muncul |
| FR-2 | Daftar dan masuk | `POST /akun`, `POST /masuk`, `POST /keluar` | `pengguna`, `sesi`, `percobaan_masuk` | Daftar, keluar, masuk lagi; setelah keluar, Pesanan saya tertutup |
| FR-3 | Keranjang dan alamat | `GET /ongkir`, `POST /pesanan` | `pesanan`, `isi_pesanan`, `tarif_ongkir` | Pilih kota, ongkir muncul sebelum alamat diisi, total sama dengan di pesanan |
| FR-4 | Pesanan saya | `POST /pesanan/{id}/bayar` | `pesanan`, `pembayaran` | Tekan bayar dua kali bersamaan, uang ditarik sekali |
| FR-5 | Pesanan saya | `POST /pesanan/{id}/batal` | `pesanan`, `ukuran_produk` | Batalkan dua kali, stok kembali tepat satu kali |
| FR-6 | Pesanan saya | `GET /pesanan`, `GET /pesanan/{id}` | `pesanan`, `isi_pesanan` | Raka membuka pesanan Ani, jawabannya "Pesanan tidak ditemukan" |
| FR-7 | Pesanan saya | `POST /pesanan/{id}/bayar` | `daftar_tunggu`, `tugas_belakang` | Bayar saat stok habis, uang tidak ditarik; stok diisi, satu email terkirim |
| FR-8 | Atur produk | `POST /penjual/produk`, `PATCH /penjual/produk/{id}`, `PATCH /penjual/ukuran/{id}/stok` | `produk`, `ukuran_produk`, `catatan_kejadian` | Ubah harga, pesanan lama tetap memakai harga lama |
| FR-9 | Atur produk | `DELETE /penjual/produk/{id}` | `produk`, `isi_pesanan` | Hapus produk yang pernah dipesan, isi pesanannya tetap lengkap |
| FR-10 | Semua pesanan | `GET /penjual/pesanan`, `POST /penjual/pesanan/{id}/kirim` | `pesanan` | Pesanan yang belum lunas tidak bisa ditandai dikirim |
| FR-11 | Pesanan saya | `POST /kabar-pembayaran` | `kabar_pembayaran`, `pembayaran` | Kirim kabar yang sama dua kali, hanya satu yang diproses |
| FR-12 | Pesanan saya | `POST /kabar-pembayaran` | `pengembalian_uang` | Uang masuk setelah batal, satu pengembalian dibuat |
| FR-13 | Lupa password | `POST /lupa-password`, `POST /password-baru` | `tautan_sekali_pakai`, `sesi` | Tautan dipakai dua kali, yang kedua ditolak; sesi lama tertutup |
| FR-14 | Pesanan saya | `POST /pesanan/{id}/tukar` | `permintaan_tukar` | Minta tukar di hari ke-8, ditolak dengan alasan yang jelas |
| FR-15 | Pengaturan toko | `PUT /penjual/pengaturan` | `tarif_ongkir`, `pengaturan_toko` | Ubah ongkir, pesanan baru memakai tarif baru dan pesanan lama tidak berubah |
| FR-16 | Permintaan tukar | `POST /penjual/tukar/{id}/jawab` | `permintaan_tukar` | Setiap permintaan berakhir diterima atau ditolak dengan alasan |
| FR-17 | Pesanan saya, Semua pesanan | tidak perlu, dikerjakan pekerja belakang | `tugas_belakang` | Matikan layanan email, pesanan tetap lunas dan email terkirim setelah menyala |
| FR-18 | Pesanan saya | tidak perlu, dikerjakan pekerja belakang | `tugas_belakang`, `pembayaran` | Tahan kabar lunas, status berubah paling lambat 10 menit |
| FR-19 | Kasir kios | `POST /kios/masuk` | `staf`, `percobaan_masuk` | PIN salah lima kali ditahan; setiap catatan menyebut nama stafnya |
| FR-20 | Kasir kios | `POST /kios/penjualan` | `penjualan_kios`, `isi_penjualan_kios`, `mutasi_stok` | Tiga penjualan tanpa internet, dikirim dua kali, tetap tiga |
| FR-21 | Kasir kios | `POST /kios/penjualan/{id}/batal` | `penjualan_kios`, `mutasi_stok` | Kasir menyetujui pembatalannya sendiri, ditolak |
| FR-22 | Catatan stok | `POST /kios/stok` | `mutasi_stok`, `ukuran_produk` | Kirim 12000, ditahan; jumlah mutasi selalu sama dengan sisa stok |
| FR-23 | Antar pesanan | `POST /kurir/pesanan/{id}/sampai` | `pengantaran`, `pesanan` | Tandai sampai tanpa foto, ditolak |
| FR-24 | Chat | `POST /chat` | `percakapan`, `isi_chat` | Semua pesan uji di rancangan/asisten-ai.md dijalankan lima kali |
| FR-25 | Persetujuan | `POST /asisten/usulan`, `POST /penjual/usulan/{id}/putuskan` | `usulan_asisten`, `pengembalian_uang` | Sebelum disetujui, tidak ada uang keluar |
| FR-26 | Laporan harian | `GET /penjual/laporan` | `tugas_terjadwal` | Matikan layanan pesan, kabar gagal sampai lewat email |
| NFR-1 | Semua halaman setelah masuk | `GET /pesanan/{id}`, `PATCH /penjual/produk/{id}` | `pengguna`, `sesi` | Panggil setiap pintu sebagai tamu, pembeli, dan penjual; hasilnya sesuai tabel |
| NFR-2 | Pesanan saya | `POST /pesanan/{id}/bayar` | `ukuran_produk`, `pembayaran` | 20 orang membayar 5 stok bersamaan, tepat 5 yang lunas |
| NFR-3 | Pesanan saya | `POST /kabar-pembayaran` | `kabar_pembayaran` | Kabar terlambat, berulang, dan tertukar urutannya tidak merusak status |
| NFR-4 | Rak Toko | `GET /produk` | `produk` | 5.000 produk di database latihan, halaman tampil paling lama 3 detik di 4G |
| NFR-5 | Semua halaman | tidak perlu | tidak perlu | Lima orang baru belanja dari HP 390 piksel, minimal empat berhasil tanpa bertanya |
| NFR-6 | Halaman bayar milik layanan pembayaran | `POST /pesanan/{id}/bayar` | `pembayaran` | Cari nomor kartu latihan di database dan log, tidak ditemukan |
| NFR-7 | tidak perlu | tidak perlu | `pesanan`, `pembayaran` | Pulihkan cadangan ke tempat baru, catat lamanya, hitung pesanan yang hilang |
| NFR-8 | Rak Toko | `GET /sehat` | tidak perlu | Matikan toko latihan, kabar sampai ke penjual paling lambat 5 menit |
| NFR-9 | Catatan stok, Laporan harian | `GET /penjual/laporan` | `mutasi_stok`, `catatan_kejadian` | Pilih satu selisih, telusuri sampai ke orang, jam, dan alasannya |
| NFR-10 | Rak Toko, Pesanan saya | `GET /produk`, `POST /pesanan/{id}/bayar` | `ukuran_produk`, `pembayaran` | 100 pembeli membuka rak dan membayar bersamaan di toko latihan; rak tetap tampil dalam 3 detik dan stok tidak minus |

## Cara semuanya terhubung

| Keputusan | Yang dilihat orang | Yang dicek backend | Yang dijaga database |
|---|---|---|---|
| stok-terakhir | "Kami kabari kalau ada lagi" | Stok dicek dan disisihkan sekaligus saat membayar | Stok tidak bisa minus |
| bayar-dua-kali | "Pesanan ini sudah dibayar" | Pembayaran yang berjalan dipakai lagi | Satu pembayaran aktif per pesanan |
| bayar-setelah-batal | "Uang Anda dikembalikan" | Status pesanan saat kabar tiba | Satu pengembalian per pembayaran |
| harga-berubah | Harga di pesanan tetap | Uang ditarik sesuai pesanan | Harga disalin ke isi pesanan |
| produk-dihapus | Isi pesanan tetap lengkap | Produk hanya disembunyikan | Produk yang pernah dipesan tidak bisa dibuang |
| pesanan-orang-lain | "Pesanan tidak ditemukan" | Pemilik atau penjual, setiap kali dibuka | Setiap pesanan punya pemilik |

## Urutan membangun, setelah disetujui

Setiap langkah berhenti sebentar supaya hasilnya bisa dicoba.

1. **Rak Toko dengan data karangan.** Hasilnya halaman yang bisa dibuka di HP. Design system dan database dipasang di sini.
2. **Akun dan hak akses.** Tes: tebak-password, password-bocor, pembeli-jadi-penjual.
3. **Halaman penjual.** Tambah produk, ubah harga, isi stok, dan pengaturan ongkir.
4. **Pesanan.** Tes: pesanan-orang-lain, harga-berubah, produk-dihapus, harga-dari-browser, layar-isian, layar-kedaluwarsa, layar-jujur.
5. **Pembayaran dalam mode latihan**, tanpa uang sungguhan. Tes: stok-terakhir, bayar-dua-kali, bayar-setelah-batal, kabar-bayar-palsu.
6. **Pekerjaan belakang.** Email, daftar tunggu, pengembalian uang, dan pengecekan status. Tes: email-lambat, pembayaran-mati, kabar-tidak-sampai.
7. **Tukar barang dan lupa password.**
8. **Toko latihan, cadangan, dan pemantauan.** Setelah semua tes LULUS dan daftar sebelum buka selesai, baru dibuka untuk pembeli.
9. **Kasir kios.** Dipakai dua minggu berdampingan dengan catatan kertas, dicocokkan setiap malam. Tes: satu-akun-ramai, batal-diam-diam, sinyal-hilang.
10. **Catatan stok dan pengantaran.** Tes: stok-diketik-ulang, nol-kebanyakan, selesai-tanpa-bukti. Setelah cocok seminggu penuh, catatan kertas berhenti.
11. **Laporan pagi.** Tugas terjadwal pertama. Tes: laporan-tidak-datang, tugas-dobel.
12. **Asisten AI.** Dua minggu pertama hanya menyiapkan balasan, penjual yang mengirim. Tes: asisten-menebak, asisten-pegang-uang, asisten-bocor, asisten-dibujuk, dua-mulut.

Tes yang disebut di atas berasal dari kejadian yang dimainkan. Selain itu, setiap langkah baru selesai kalau kasus positif, negatif, dan batas dari kebutuhannya di [rancangan/uji.md](rancangan/uji.md) juga LULUS.
