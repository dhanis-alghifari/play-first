# Backend

Layar hanya meminta. Backend yang memutuskan. Pintu yang tidak ada di daftar ini berarti tertutup.

## Pintu backend

| Pintu | Siapa yang boleh | Yang dicek | Kalau ditolak |
|---|---|---|---|
| `GET /produk` | Semua orang | Hanya yang masih dijual, 24 per halaman, kata pencarian paling panjang 80 huruf | Daftar kosong |
| `GET /produk/{id}` | Semua orang | Produk masih dijual | "Baju ini sudah tidak dijual" |
| `GET /ongkir` | Semua orang | Hanya wilayah yang aktif | Daftar kosong |
| `POST /akun` | Tamu | Bentuk email, password minimal 12 huruf, dibatasi per jaringan | Pesan yang sama, baik email sudah terdaftar atau belum |
| `POST /masuk` | Tamu | 5 kali salah ditahan 15 menit, per akun dan per jaringan | "Email atau password salah" |
| `POST /keluar` | Yang sedang masuk | Sesi dihapus di database, bukan hanya di browser | Tetap dianggap sudah keluar |
| `POST /lupa-password` | Tamu | Dibatasi per akun dan per jaringan | Pesan yang sama, baik email terdaftar atau tidak |
| `POST /password-baru` | Pemegang tautan | Tautan berlaku 30 menit dan sekali pakai; semua sesi lama ditutup | "Tautan sudah tidak berlaku" |
| `POST /pesanan` | Pembeli | Produk dijual, stok cukup, jumlah 1 sampai 10, harga dan ongkir dihitung dari database | Alasannya dijelaskan, pesanan tidak dibuat |
| `GET /pesanan` | Pembeli | Hanya pesanan miliknya | Daftar kosong |
| `GET /pesanan/{id}` | Pemilik pesanan, penjual | Pemiliknya, setiap kali dibuka | "Pesanan tidak ditemukan" |
| `POST /pesanan/{id}/bayar` | Pemilik pesanan | Belum lunas, belum batal, belum lewat batas waktu, stok cukup; kunci idempoten | Pembayaran yang sudah berjalan dipakai lagi |
| `POST /pesanan/{id}/batal` | Pemilik pesanan | Belum lunas | "Pesanan sudah lunas, tidak bisa dibatalkan" |
| `POST /pesanan/{id}/diterima` | Pemilik pesanan | Statusnya sudah dikirim | Status tidak berubah |
| `POST /pesanan/{id}/tukar` | Pemilik pesanan | Paling lambat 7 hari setelah diterima, satu permintaan per barang | Alasannya dijelaskan |
| `POST /kabar-pembayaran` | Layanan pembayaran | Tanda tangan, nomor pesanan, jumlah uang, belum pernah diproses | Ditolak dan dicatat, lalu statusnya ditanyakan langsung ke layanan |
| `POST /penjual/produk` | Penjual | Nama, harga di atas 0, foto benar-benar gambar | Isian yang salah dijelaskan |
| `PATCH /penjual/produk/{id}` | Penjual | Harga di atas 0, perubahan dicatat | Harga lama tetap |
| `DELETE /penjual/produk/{id}` | Penjual | Disembunyikan, tidak dibuang | Produk tetap ada |
| `PATCH /penjual/ukuran/{id}/stok` | Penjual | Stok tidak kurang dari 0, perubahan dicatat | Stok lama tetap |
| `GET /penjual/pesanan` | Penjual | 50 per halaman | "Pesanan tidak ditemukan" |
| `POST /penjual/pesanan/{id}/kirim` | Penjual | Pesanan sudah lunas | Status tidak berubah |
| `POST /penjual/tukar/{id}/jawab` | Penjual | Belum dijawab, alasan wajib kalau ditolak | Jawaban lama tetap |
| `PUT /penjual/pengaturan` | Penjual | Ongkir tidak kurang dari 0, batas bayar 1 sampai 168 jam, perubahan dicatat | Pengaturan lama tetap |
| `POST /kios/masuk` | Tablet kios yang terdaftar | PIN 6 angka, 5 kali salah ditahan 15 menit per staf | "PIN salah" |
| `POST /kios/penjualan` | Kasir, kepala kios | Nomor dari tablet belum pernah diterima, harga dari database, tanpa internet hanya tunai | Penjualan yang sudah ada ditampilkan lagi |
| `POST /kios/penjualan/{id}/batal` | Kasir, dengan PIN kepala kios | Alasan terisi, yang menyetujui bukan yang meminta, belum pernah batal | Penjualan tetap tercatat terjual |
| `POST /kios/stok` | Kasir, kepala kios | Jenis perubahan, foto, dan alasan; jumlah lebih dari 10 kali biasanya perlu dipastikan | Stok tidak berubah |
| `GET /kurir/pesanan` | Kurir yang ditugaskan | Hanya antarannya sendiri yang belum sampai: nama, alamat, dan telepon | Daftar kosong |
| `POST /kurir/pesanan/{id}/sampai` | Kurir yang ditugaskan | Foto dan lokasi ada, pesanannya sudah dikirim | Status tetap "Dikirim" |
| `GET /chat` | Pembeli yang sudah masuk | Hanya percakapan miliknya | Daftar kosong |
| `POST /chat` | Pembeli yang sudah masuk | 20 pesan per jam; asisten hanya menerima data milik akun itu | "Penjual akan membalas", asisten tidak dipanggil |
| `POST /asisten/usulan` | Asisten, atas nama pembeli yang sedang chat, dan tugas pagi | Pesanannya milik pembeli itu, jenis usulannya ada di daftar, kuncinya belum pernah dipakai | Usulan tidak dibuat |
| `GET /penjual/usulan` | Penjual | 50 per halaman, yang menunggu lebih dulu | Daftar kosong |
| `POST /penjual/usulan/{id}/putuskan` | Penjual | Belum diputuskan, isi usulan belum berubah sejak dilihat | Keputusan lama tetap |
| `POST /penjual/chat/{id}/pegang` | Penjual | Percakapannya ada; asisten diam sampai diserahkan lagi | Pemegang lama tetap |
| `GET /penjual/laporan` | Penjual | Satu tanggal per permintaan | "Laporan belum ada", disertai status tugasnya |
| `GET /sehat` | Pemantau | Database bisa dibaca | "tidak sehat", tanpa rincian |

Langkah untuk memesan, membayar, menerima kabar, dan membatalkan ada di bagian Desain backend di [PLAN.md](../PLAN.md).

## Kesepakatan

- **Error seragam.** Selalu berisi `kode`, `pesan` untuk pembeli, dan `nomor_kejadian`. Rinciannya hanya ada di log, dicari dengan nomor itu.
- **Daftar panjang dibagi.** Dilanjutkan dari barang terakhir yang terlihat ("Muat lagi").
- **Permintaan yang bisa terulang** (membuat pesanan, membayar, refund) membawa kunci idempoten.
- **Jam** disimpan dalam UTC dan ditampilkan dalam WIB.
- **Uang** adalah rupiah utuh, tidak pernah pecahan.
- **Asisten AI** memakai pintu yang sama dengan orang, dengan hak pembeli yang sedang dilayani. Ia tidak punya jalan ke database dan tidak bisa membuka alamat `/penjual/`.
