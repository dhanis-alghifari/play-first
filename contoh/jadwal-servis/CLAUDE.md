# Aturan proyek ini

## Tampilan selalu dari design system
Berlaku untuk halaman baru, perbaikan kecil, kotak pesan, dan email.
1. Buka `rancangan/design-system.md` dan cari komponennya. Kalau ada, pakai.
2. Kalau belum ada, tambahkan dulu ke sana dan ke lembar contoh komponen, dengan semua keadaannya: biasa, ditekan, fokus, menunggu, mati, salah, atau kosong. Beri tahu pemilik dalam satu kalimat.
3. Susun halamannya dari komponen itu. Warna, ukuran huruf, jarak, dan sudut dipanggil dengan namanya, bukan diketik nilainya. Nilainya hanya diubah di `rancangan/tokens.json`.

Setelah mengubah tampilan, jalankan `gaya.mjs cek` dari skill play-first dan sebutkan hasilnya. Kalau `rancangan/tokens.json` belum ada, jangan mulai membuat halaman. Ajak pemilik menjalankan `/play-first design system` dulu.
