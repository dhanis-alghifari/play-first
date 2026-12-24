# Tahap 11 (tambahan): Kasir, gudang, dan tim

Tujuan: aplikasi kerja yang catatannya bisa dipercaya, walaupun dipakai banyak orang yang sedang sibuk.

Tawarkan hanya kalau toko punya kasir, gudang, kurir sendiri, atau karyawan. Kalau penjualnya sendirian dan semuanya online, lewati dan katakan alasannya.

## Tanya dulu
Satu per giliran: siapa saja yang bekerja di sana, apa yang mereka catat setiap hari dan di mana (kertas, chat, Excel), dan bagian mana yang paling sering tidak cocok. Jawaban terakhir menentukan apa yang dibangun lebih dulu.

## Mainkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> operasional
```
Kejadiannya: satu akun dipakai bertiga, penjualan dibatalkan diam-diam, stok diketik ulang, angka kelebihan nol, internet mati, selesai tanpa bukti. Dua yang pertama aturan wajib. Kalau hanya sebagian yang cocok, pakai `--hanya`.

## Tulis: rancangan/operasional.md
```markdown
## Peran
| Peran | Boleh | Tidak boleh |
|---|---|---|
| Kasir | Mencatat penjualan, meminta pembatalan | Mengubah harga, menyetujui pembatalannya sendiri |

## Perubahan stok
| Perubahan stok | Dicatat oleh | Bukti |
|---|---|---|
| Barang rusak | Kasir atau penjaga gudang | Foto barang dan alasannya |
```
Lalu:
- `## Tutup kasir`: langkahnya, siapa yang menghitung, dan berapa selisih yang harus dijelaskan.
- `## Kalau internet mati`: apa yang masih boleh, dan apa yang terjadi saat tersambung lagi.

Tambahkan pintunya ke backend.md, catatannya ke schema.sql, dan barisnya ke peta kebutuhan. Stok kios dan stok online sebaiknya satu catatan. Kalau barang yang sudah dipegang pembeli di kios ternyata tercatat habis, simpan penjualannya dan tandai stoknya untuk dicek, jangan dibuat minus.

Foto wajah, lokasi, dan jam kerja staf adalah data pribadi. Ambil seperlunya, beri tahu orangnya, dan tulis di tabel data di keamanan.md.

## Bangun satu modul dulu
Pilih yang paling sering membuat masalah, pakai sungguhan selama satu atau dua minggu berdampingan dengan cara lama, cocokkan hasilnya, baru lanjut ke modul berikutnya. Tulis urutannya di PLAN.md, termasuk siapa yang dilatih dan kapan cara lama berhenti dipakai.

## Selesai kalau
Pengguna bisa menjawab: kalau malam ini uang atau stoknya tidak cocok, catatan mana yang dibuka dan apa yang terlihat di sana.
