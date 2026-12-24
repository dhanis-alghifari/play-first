# Tahap 8: Tech stack

Tujuan: memilih teknologi dengan alasan. Tahap ini setelah database dan sistem, karena kebutuhannya sudah jelas.

## Mainkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> tech-stack
```
Pengguna melihat tiga paket melewati lima kejadian, lalu memilih. Kalau pengguna sudah punya kode atau tim dengan teknologi tertentu, tambahkan itu sebagai bahan pertimbangan utama; jangan menyuruh menulis ulang tanpa alasan kuat.

| Paket | Isi awal | Cocok kalau |
|---|---|---|
| Toko siap pakai | Shopify, atau WordPress dengan WooCommerce | Ingin cepat tahu barangnya laku atau tidak |
| Satu aplikasi | Next.js, TypeScript, PostgreSQL | Satu orang, ingin bebas dan belajar |
| Dua bagian | React atau Vue, Fastify dengan TypeScript, PostgreSQL | Ada tim, atau backend dipakai aplikasi HP juga |

Paket pertama adalah jawaban yang sah. Kalau itu yang paling cocok, katakan terus terang, dan tahap 9 dan 10 menjadi jauh lebih pendek.

## Cek di web saat itu
Versi stabil yang masih didukung, harga dan syarat layanan pembayaran, serta biaya server. Sebutkan tanggal dan tautannya. Jangan menulis versi atau harga dari ingatan.

## Tulis: rancangan/tech-stack.md
- `## Pilihan`: tabel bagian, teknologi, versi, dan tautan resminya.
- `## Alasan`: hubungkan ke kebutuhan, misalnya "NFR-2 butuh transaksi, jadi database-nya PostgreSQL".
- `## Yang tidak dipilih`: dan kenapa, satu kalimat masing-masing.
- `## Kapan pindah`: tanda bahwa pilihannya sudah tidak cocok.
- `## Layanan luar`: pembayaran, email, penyimpanan foto. Catat mana yang menerima data pribadi.

## Selesai kalau
Setiap teknologi punya alasan yang menunjuk ke kebutuhan, dan pengguna bisa menyebut kapan akan berubah pikiran.
