# Usaha selain toko berstok

Toko yang membuat barangnya setelah dipesan, misalnya kue atau katering, tidak memakai halaman ini. Ikuti [pesan-dulu.md](pesan-dulu.md).

Baca ini kalau ceritanya bukan toko barang: restoran, servis, sewa, pabrik, venue, atau aplikasi kerja lain.

Katakan terus terang di awal: permainan yang siap pakai bercerita tentang toko. Untuk usaha lain, sebagian tahap bisa dipakai langsung, dan sisanya kamu tulis dari cerita pengguna. Hasilnya diperiksa dengan pengecek yang sama. Tanyakan apakah mereka mau lanjut dengan cara itu. Jalur "Cepat jadi" belum tersedia untuk usaha lain, karena sarannya ditulis untuk toko barang.

## Urutannya
Satu langkah setiap kali. Jangan menunjukkan daftar ini ke pengguna.
1. **Ceritanya.** Siapa yang memakai, dan apa yang paling sering mereka lakukan. Tulis kebutuhannya di SPEC.md.
2. **Design system**, dengan [design-system-umum.md](design-system-umum.md), sebelum halaman pertama dibuat.
3. **Database dan query cepat**, dengan [database-umum.md](database-umum.md), termasuk paling banyak tiga kejadian khas usahanya dari tabel di bawah.
4. **Backend**: daftar pintu dan siapa yang boleh, dengan bentuk di [5-backend.md](5-backend.md), dan pengaman di [keamanan.md](keamanan.md).
5. **Membangun**, dengan [membangun.md](membangun.md), setelah pengguna setuju.

## Yang bisa langsung dipakai
Langkah 2 dan 3 berlaku untuk semua usaha tanpa penyesuaian, dan permainannya memakai kata dari aplikasi pengguna.

`backend`, `kode`, `infra`, `operasional`, dan `asisten` membahas hal yang ada di hampir semua usaha. Isi `play/toko.json` dengan layanan utamanya sebagai `produk`, misalnya "Cuci AC, 1 unit". Kejadian yang tidak cocok dilewati dengan `--hanya`.

## Yang perlu ditulis sendiri
Kartu di `play/kebutuhan/pilah.js` juga ditulis ulang supaya sesuai usahanya, dengan bentuk data yang sama. Galeri halaman di tahap tampilan ikut kartu itu, dan kartu yang tidak punya gambar siap pakai tampil sebagai kotak isian bertuliskan judulnya. Toko yang bisa diklik untuk [uji desain](uji-orang.md) hanya cocok untuk toko barang; untuk usaha lain pakai cara tanpa halaman di panduan itu.

Kejadian khas usahanya ditulis di akhir `play/data/model.js`. Tulis paling banyak tiga dulu, mengikuti [menulis-model.md](menulis-model.md). Tanyakan, "Kejadian apa yang paling Anda takutkan?" Itu bahan terbaik.

| Usaha | Pertanyaan yang membuka kejadian | Contoh kejadian |
|---|---|---|
| Restoran dan kafe | Bahan apa yang cepat habis tanpa jelas ke mana? | Pemakaian bahan lebih banyak daripada menu yang terjual; barang rusak dibuang tanpa dicatat |
| Servis di lapangan | Kapan Anda tahu pekerjaannya terlambat? | Dua teknisi dijadwalkan ke jam yang sama; selesai ditandai tanpa foto |
| Sewa properti atau alat | Siapa yang boleh tahu nomor pelanggan? | Satu unit disewa dua orang; uang jaminan dikembalikan sebelum barang dicek |
| Pabrik dan bengkel | Kapan Anda tahu biaya satu barang? | Sisa bahan yang dipakai lagi tidak tercatat, jadi biayanya salah |
| Venue, kelas, turnamen | Apa yang paling sering diperdebatkan? | Skor atau absen diubah tanpa alasan; dua orang memesan jam yang sama |
| Kantor dan administrasi | Data apa yang diketik ulang di beberapa tempat? | Angka di dua laporan berbeda, dan tidak ada yang tahu mana yang benar |

Pola di baliknya hampir selalu salah satu dari lima ini, dan contohnya sudah ada di `assets/kejadian/`:
1. **Rebutan**: dua orang mengambil satu hal. Lihat `stok-terakhir`.
2. **Berulang**: satu hal dikerjakan dua kali. Lihat `bayar-dua-kali` dan `tugas-dobel`.
3. **Tanpa jejak**: angkanya berubah dan tidak ada yang tahu sebabnya. Lihat `stok-diketik-ulang`.
4. **Salah orang**: yang tidak berhak bisa melihat atau mengubah. Lihat `pesanan-orang-lain`.
5. **Gagal diam-diam**: berhenti bekerja tanpa kabar. Lihat `laporan-tidak-datang`.

## Batasnya
Pengecek memastikan setiap kejadian gagal tanpa aturan dan berhasil dengan aturan. Ia tidak tahu apakah kejadiannya mewakili usaha pengguna. Jadi bacakan ceritanya ke pengguna dulu dan tanya, "Seperti ini kejadiannya?"
