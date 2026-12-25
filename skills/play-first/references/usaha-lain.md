# Usaha dan aplikasi selain toko barang

Toko yang membuat barangnya setelah dipesan, misalnya kue atau katering, tidak memakai halaman ini. Ikuti [pesan-dulu.md](pesan-dulu.md).

Untuk yang lain, jalan utamanya ada di [jalur-aplikasi.md](jalur-aplikasi.md). Halaman ini berisi bahan untuk menemukan kejadian khasnya.

## Urutannya
Satu langkah setiap kali. Jangan menunjukkan daftar ini ke pengguna.
1. **Cepat jadi**, dengan [jalur-aplikasi.md](jalur-aplikasi.md): cerita, lima kejadian, lalu rancangan database dan backend yang diperiksa.
2. **Design system**, dengan [design-system-umum.md](design-system-umum.md), sebelum halaman pertama dibuat.
3. **Membangun**, dengan [membangun.md](membangun.md), setelah pengguna setuju. Query diukur sesuai [database-umum.md](database-umum.md).

Kalau pengguna hanya meminta satu bagian, misalnya `design system` atau `database`, kerjakan bagian itu saja.

## Menemukan kejadian khasnya
Tanyakan, "Kejadian apa yang paling Anda takutkan?" Itu bahan terbaik. Kalau pengguna bingung, pakai baris yang paling mirip:

| Usaha | Pertanyaan yang membuka kejadian | Contoh kejadian (pola) |
|---|---|---|
| Restoran dan kafe | Bahan apa yang cepat habis tanpa jelas ke mana? | Stok bahan diubah tanpa alasan (`tanpa-jejak`); pesanan dapur dikirim dua kali (`berulang`) |
| Servis di lapangan | Kapan Anda tahu pekerjaannya terlambat? | Dua teknisi di jam yang sama (`rebutan`); selesai tanpa foto (`urutan`) |
| Sewa properti atau alat | Siapa yang boleh tahu nomor pelanggan? | Satu unit disewa dua orang (`rebutan`); uang jaminan kembali sebelum barang dicek (`urutan`) |
| Klinik dan kesehatan | Siapa yang boleh membaca catatan pasien? | Pasien lain membaca hasil periksa (`salah-orang`); pengingat tidak terkirim (`gagal-diam`) |
| Pabrik dan bengkel | Kapan Anda tahu biaya satu barang? | Bahan dipakai melebihi rencana (`batas`); barang dikirim sebelum diperiksa (`urutan`) |
| Kelas, sekolah, turnamen | Apa yang paling sering diperdebatkan? | Nilai atau skor berubah tanpa alasan (`tanpa-jejak`); kelas melebihi kursi (`batas`) |
| Kantor dan administrasi | Apa yang harus disetujui dulu? | Pengeluaran jalan sebelum disetujui (`urutan`); cuti melewati jatah (`batas`) |
| Komunitas dan donasi | Kalau uangnya ditanya, apa buktinya? | Catatan donasi berubah (`tanpa-jejak`); data anggota terbuka (`salah-orang`) |
| Alat untuk diri sendiri | Apa yang paling menyakitkan kalau hilang? | Catatan tidak tersimpan (`gagal-diam`); tersimpan dua kali (`berulang`) |

## Bagian toko yang masih bisa dipakai
`kode`, `infra`, `operasional`, dan `asisten` membahas hal yang ada di banyak usaha, tetapi halamannya bercerita tentang toko. Untuk aplikasi lain, pakai panduannya saja ([9-kode.md](9-kode.md), [10-infra.md](10-infra.md), [11-operasional.md](11-operasional.md), [12-asisten.md](12-asisten.md)), tanpa halamannya. [Uji desain dengan orang](uji-orang.md) punya cara tanpa halaman.

## Batasnya
Pengecek memastikan setiap kejadian gagal tanpa aturan dan berhasil dengan aturan, dan setiap kejadian khas punya tempat di rancangan. Ia tidak tahu apakah kejadiannya mewakili usaha pengguna, dan tidak tahu apakah semua FR sesuai keinginannya. Jadi bacakan ceritanya dan daftar FR-nya ke pengguna, lalu tanya, "Seperti ini?"
