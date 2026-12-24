# Tahap 7: Desain sistem

Tujuan: toko tetap bisa dipakai saat ramai dan saat ada bagian yang mati.

## Mainkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> sistem
```
Kejadiannya: pembeli serentak, email lambat, layanan pembayaran mati, kabar pembayaran hilang. Katakan bahwa angkanya contoh. Permainan ini bukan uji beban.

## Tanya
Perkiraan pembeli di hari biasa dan hari paling ramai. Kalau belum tahu, pakai angka kecil dan tulis sebagai perkiraan.

## Tulis: rancangan/sistem.md
1. **Gambar alur** dengan teks sederhana: pembeli → toko → database, dan layanan luar di sampingnya.
2. **Kalau ada yang mati:**
```markdown
## Kalau ada yang mati
| Bagian | Batas menunggu | Yang dilihat pembeli | Yang dilakukan sistem |
|---|---|---|---|
| Layanan pembayaran | 10 detik | "Pembayaran sedang gangguan, uang Anda tidak ditarik" | Pesanan disimpan, stok dikembalikan, dicocokkan lagi |
```
3. **Boleh telat dan tidak boleh telat.** Email dan laporan boleh. Stok, uang, dan status pesanan tidak.
4. **Kapan ditambah.** Tanda yang bisa diukur untuk menambah salinan sementara, antrean, atau server. Contoh: "halaman rak lebih dari 3 detik di jam ramai".

Mulai dari yang paling sederhana: satu aplikasi, satu database, satu pekerja untuk tugas belakang layar. Jangan menyarankan microservice, Kubernetes, atau banyak server untuk toko baru. Kalau pengguna memintanya, jelaskan biayanya dalam pekerjaan sehari-hari.

Hati-hati dengan batas menunggu pembayaran: "tidak ada jawaban" bukan berarti "uang tidak ditarik". Tanya status ke layanannya dulu sebelum membatalkan atau mengulang.

## Selesai kalau
Setiap layanan luar punya baris di tabel, dan pengguna bisa menyebut satu hal yang boleh telat dan satu yang tidak.
