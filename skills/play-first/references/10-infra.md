# Tahap 10: Infra

Tujuan: toko online dengan aman, bisa kembali kalau salah, dan tidak hilang kalau servernya rusak.

## Mainkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> infra
```
Kejadiannya: versi rusak, server hilang, kunci bocor, mati tengah malam, data asli di toko latihan.

## Tulis: rancangan/infra.md
- `## Tempat`: laptop, toko latihan, toko asli. Masing-masing punya database dan kunci sendiri.
- `## Rilis`: langkahnya, siapa yang menekan tombol, dan apa yang harus LULUS dulu.
- `## Kembali ke versi sebelumnya`: langkah dan perkiraan waktunya. Ingat bahwa bentuk database juga harus bisa dipakai versi lama.
- `## Cadangan`: jadwal, tempat, berapa lama disimpan, siapa yang bisa membuka, dan jadwal uji pulih.
- `## Pemantauan`: yang dicek otomatis dan siapa yang dikabari.
- `## Biaya`: perkiraan bulanan dengan tautan harga dan tanggalnya. Cari di web, jangan dari ingatan.
- `## Daftar sebelum buka`: daftar centang.

Daftar sebelum buka minimal berisi: semua tes kejadian LULUS di toko latihan, belanja sungguhan dicoba dari HP, pembayaran mode asli dicoba dengan nominal kecil lalu dikembalikan, cadangan pernah dipulihkan, kabar "toko mati" pernah diuji, kunci asli berbeda dari kunci latihan, HTTPS aktif, akun penjual memakai verifikasi dua langkah, serta kebijakan privasi dan cara menghubungi toko sudah tampil.

Untuk toko baru, pilih layanan yang mengurus server dan database. Server sendiri hanya kalau pengguna mau dan mampu merawatnya.

**Jangan merilis, membeli domain, membuat akun, atau memakai kartu pengguna.** Tahap ini menghasilkan rancangan. Setiap langkah yang keluar dari laptop dilakukan pengguna sendiri atau dengan izin yang jelas untuk langkah itu.

## Selesai kalau
Pengguna bisa menjawab: kalau besok servernya hilang, apa yang dilakukan dulu dan data apa yang bisa hilang.
