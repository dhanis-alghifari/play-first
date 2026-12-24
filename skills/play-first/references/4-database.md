# Tahap 4: Database

Tujuan: catatan toko tetap benar saat orang berebut, menekan dua kali, atau berubah pikiran, dan tetap cepat saat datanya banyak.

## Mainkan
Mulai dengan tiga kejadian yang paling terasa:
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> database --hanya stok-terakhir,bayar-dua-kali,bayar-setelah-batal
```
Kejadian lain: `harga-berubah`, `produk-dihapus`, `pesanan-orang-lain`, `katalog-membesar`, `kolom-baru`. Di jalur lengkap, mainkan semuanya tanpa `--hanya`.

Untuk menambah kejadian yang tersedia, jalankan lagi perintah yang sama dengan daftar `--hanya` yang lebih panjang, atau tanpa `--hanya` untuk semuanya. Keputusan lama tetap ada, dan halaman langsung lanjut ke kejadian yang baru. Isi model.js yang sudah disesuaikan tidak ditimpa.

Untuk kejadian buatan sendiri, tulis di akhir daftar `kejadian` ([menulis-model.md](menulis-model.md)). Jangan mengubah ID kejadian dan pilihan yang lama, dan jangan memindahkan folder play, karena keputusan pengguna tersimpan di browser menurut lokasi dan ID itu.

Toko yang membuat barang setelah dipesan mendapat `jatah-terakhir` dan `tanggal-mepet` sebagai pengganti `stok-terakhir`. Lihat [pesan-dulu.md](pesan-dulu.md).

**Bagian 2, merancang catatan** (`rancang.html`). Pengguna membongkar satu nota menjadi empat catatan, menentukan hubungannya, lalu memutuskan lima hal: nomor unik, stok per jenis, alamat kirim, riwayat stok, dan penghapusan akun. Peta catatannya dibuat dari kartu "Wajib sekarang" di tahap 1, jadi siapkan juga tahap `kebutuhan`. Istilah tabel, kunci, dan relasi baru dijelaskan sesudahnya.

- Salinannya berisi baris `Catatan di peta: ...`. Itu daftar minimal catatan yang harus ada di rancanganmu. Tambahkan yang diperlukan aturan lain, misalnya sesi masuk, dan jelaskan alasannya dalam satu kalimat.
- Kalau ada kebutuhan yang ditandai "belum punya catatan", tentukan catatannya bersama pengguna.
- Pengguna yang sudah menyelesaikan bagian 1 dari versi lama cukup membuka bagian 2 dari peta.

## Tulis
**PLAN.md, bagian Desain database.** Tabel dengan bahasa sehari-hari:

```markdown
| Catatan | Isinya | Terhubung ke |
|---|---|---|
| Pembeli | Nama dan email | tidak ada |
| Pesanan | Alamat kirim, status, dan total | Pembeli |
| Isi pesanan | Jumlah dan harga saat dibeli | Pesanan, Barang |
```
Yang ditulis di "Terhubung ke" harus nama catatan yang ada di tabel itu, dan setiap hubungan menjadi relasi di schema.sql. Tulis juga status pesanan dan urutannya, serta aturan yang dijaga database sebagai pengaman terakhir. Jangan tunjukkan SQL ke pengguna.

**schema.sql**, untuk dibaca AI. Yang wajib ada:
- Uang disimpan sebagai bilangan bulat dalam rupiah.
- Stok punya batas bawah nol di database, dan dikurangi dengan satu perintah bersyarat di dalam transaksi.
- Satu pembayaran aktif per pesanan dijaga indeks unik. Nomor kabar pembayaran unik.
- Nama, varian, dan harga disalin ke isi pesanan.
- Produk dihapus halus (`dihapus_pada`).
- Setiap pesanan punya pemilik.
- Password hanya sebagai hash.
- Indeks untuk yang sering dicari: pemilik pesanan, status dan waktu, nama barang. Jangan menambah indeks tanpa alasan.
- Nomor yang terlihat pembeli tidak mudah ditebak (misalnya UUID), walaupun hak akses tetap dicek backend.
- Perubahan berikutnya ditulis sebagai migrasi.

Untuk pertumbuhan data, tulis perkiraan jumlah barang dan pesanan dalam satu tahun menurut pengguna. Jangan merancang untuk jutaan pembeli kalau tokonya baru mulai; cukup pastikan tidak ada yang harus dibongkar ulang.

## Selesai kalau
Pengecek menerima semua kejadian dan peta catatannya, dan pengguna bisa menjelaskan kenapa stok dicek lagi saat membayar.
