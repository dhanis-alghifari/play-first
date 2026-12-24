# Tech stack

Versi dicek 24 Desember 2026. Cek lagi di hari mulai membangun.

## Pilihan

| Bagian | Teknologi | Versi | Sumber resmi |
|---|---|---|---|
| Tampilan dan backend | Next.js dengan TypeScript | 16 | [Kebijakan dukungan Next.js](https://nextjs.org/support-policy) |
| Yang menjalankan kode | Node.js | 24 (LTS) | [Rilis Node.js](https://nodejs.org/about/previous-releases) |
| Database | PostgreSQL | 18 | [Kebijakan versi PostgreSQL](https://www.postgresql.org/support/versioning) |
| Pengurus database | Layanan terkelola, misalnya Supabase | - (selalu diperbarui penyedia) | [Harga Supabase](https://supabase.com/pricing) |
| Pembayaran | Midtrans | - (ikuti dokumen terbaru) | [Dokumen Midtrans](https://docs.midtrans.com) |

## Alasan

- **Satu aplikasi**: dikerjakan satu orang, jadi tampilan dan backend lebih mudah dipahami di satu tempat.
- **PostgreSQL**: NFR-2 butuh stok, pesanan, dan pembayaran berubah bersama atau tidak sama sekali. Itu kekuatan database ini.
- **Versi 18, bukan 19**: versi 19 baru keluar 19 November 2026. Versi 18 sudah lebih lama dipakai dan didukung sampai November 2030.
- **Layanan terkelola**: NFR-7 butuh cadangan yang rutin, sedangkan tidak ada orang khusus yang merawat server.
- **Halaman bayar milik layanan pembayaran**: NFR-6, data kartu tidak pernah lewat di toko.

## Yang tidak dipilih

- **Shopify atau WooCommerce**: lebih cepat buka, tetapi daftar tunggu dan aturan pesanan sendiri lebih sulit dibuat. Kalau tujuannya cepat berjualan, ini justru pilihan pertama.
- **React dan Fastify terpisah**: bagus untuk tim atau aplikasi HP. Untuk satu orang, pekerjaannya bertambah tanpa manfaat.
- **MongoDB**: isi toko ini saling berhubungan dan butuh aturan yang ketat.
- **Redis dan layanan antrean**: 20 pesanan sehari masih nyaman ditangani database.

## Kapan pindah

- Ada aplikasi HP atau tim backend sendiri: pisahkan backend.
- Toko perlu buka dalam dua minggu: pakai toko siap pakai dulu, bangun sendiri setelah barangnya terbukti laku.
- Daftar tugas menumpuk walaupun pekerjanya sudah ditambah: baru pakai layanan antrean.

## Layanan luar

| Layanan | Gunanya | Data pribadi yang diterima |
|---|---|---|
| Layanan pembayaran | Menarik dan mengembalikan uang | Email, nomor pesanan, jumlah uang |
| Layanan email | Nota dan kabar | Nama, email, isi pesanan |
| Penyimpanan foto | Foto baju | Tidak ada |
| Kurir | Mengirim barang | Nama, telepon, alamat |
