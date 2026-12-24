# Infra

Belum ada yang dirilis. Setiap langkah yang keluar dari laptop menunggu izin pemilik.

## Tempat

| Tempat | Gunanya | Data | Kunci |
|---|---|---|---|
| Laptop | Membangun | Karangan | Kunci latihan di `.env` |
| Toko latihan | Mencoba versi baru, hanya bisa dibuka pemilik | Karangan | Kunci latihan sendiri |
| Toko asli | Pembeli | Asli | Kunci asli, hanya ada di penyimpanan rahasia server |

## Rilis

1. Semua tes LULUS.
2. Versi baru dipasang di toko latihan, lalu pemilik belanja sekali dari HP.
3. Perubahan database yang hanya menambah dijalankan lebih dulu.
4. Pemilik menekan tombol rilis. AI tidak merilis sendiri.
5. Halaman `/sehat` dan satu belanja dicek setelah rilis.

## Kembali ke versi sebelumnya

Pilih versi sebelumnya di halaman layanan server, lalu tekan tombol kembalikan. Targetnya 5 menit, dan dicoba dulu di toko latihan. Kolom database lama baru dihapus setelah dua versi, supaya versi sebelumnya tetap bisa jalan.

## Cadangan

- Setiap malam pukul 02.00 WIB, terenkripsi, disimpan 7 hari.
- Satu salinan tambahan disimpan di penyedia lain, seminggu sekali.
- Hanya pemilik yang bisa membukanya.
- Tanggal 1 setiap bulan, cadangan dipulihkan ke database kosong. Dicatat lamanya dan jumlah pesanannya.
- Yang bisa hilang: pesanan sejak cadangan terakhir. Pembayarannya dicocokkan dengan catatan layanan pembayaran.

## Pemantauan

| Yang dicek | Kapan mengabari |
|---|---|
| Halaman `/sehat`, setiap menit dari luar | Gagal 3 kali berturut-turut; aplikasi juga dinyalakan ulang otomatis |
| Tugas belakang | Ada yang menunggu lebih dari 15 menit atau menyerah |
| Pembayaran | Ada kabar yang ditolak atau status yang belum jelas setelah 1 jam |
| Cadangan | Malam itu tidak ada cadangan baru |

Kabar dikirim ke email dan HP pemilik.

## Biaya

Dicek 24 Desember 2026, belum termasuk pajak.

| Bagian | Perkiraan | Sumber |
|---|---|---|
| Database terkelola | mulai $25 per bulan, termasuk cadangan harian yang disimpan 7 hari | [Harga Supabase](https://supabase.com/pricing) |
| Pembayaran QRIS | 0,7% per transaksi untuk usaha biasa | [Dokumen Midtrans](https://docs.midtrans.com/docs/what-is-the-applicable-transaction-fee-for-qris-1) |
| Server aplikasi, email, domain | belum dihitung, bandingkan setelah tahap 9 selesai | |

## Daftar sebelum buka

- [ ] Semua tes kejadian LULUS di toko latihan
- [ ] Belanja sampai lunas dicoba dari HP
- [ ] Pembayaran asli dicoba dengan nominal kecil, lalu dikembalikan
- [ ] Cadangan pernah dipulihkan
- [ ] Kabar "toko mati" pernah diuji
- [ ] Tombol kembali ke versi sebelumnya pernah dicoba
- [ ] Kunci asli berbeda dari kunci latihan dan tidak ada di kode
- [ ] HTTPS aktif di semua halaman
- [ ] Akun penjual, server, dan layanan pembayaran memakai verifikasi dua langkah
- [ ] Enam belas pengaman di keamanan.md berstatus LULUS
- [ ] Kebijakan privasi, aturan tukar barang, dan cara menghubungi toko sudah tampil
- [ ] Orang yang paham keamanan sudah ikut memeriksa
