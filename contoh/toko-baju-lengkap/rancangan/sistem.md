# Desain sistem

## Perkiraan

Ini tebakan awal, bukan hasil ukur: 100 pengunjung di hari biasa dan 2.000 di hari promo, dengan 20 pesanan sehari. Ganti dengan angka sebenarnya setelah sebulan berjalan.

## Gambar alur

```
Pembeli -> Toko (tampilan + backend) -> Database
             |                             ^
             | mencatat tugas              | mengambil tugas
             v                             |
        Daftar tugas  ----------------> Pekerja belakang -> Email
                                           |
                                           +-------------> Layanan pembayaran
```

Satu aplikasi, satu database, dan satu pekerja belakang. Daftar tugas disimpan di database yang sama, jadi tidak perlu layanan antrean tambahan.

## Boleh telat dan tidak boleh telat

| Tidak boleh telat | Boleh telat |
|---|---|
| Stok, pembayaran, status pesanan | Nota, kabar stok, dan kabar ke penjual, beberapa menit |
| Harga di halaman bayar | Daftar baju di Rak Toko, paling lama 1 menit |

## Kalau ada yang mati

| Bagian | Batas menunggu | Yang dilihat pembeli | Yang dilakukan sistem |
|---|---|---|---|
| Layanan pembayaran | 10 detik | "Pembayaran sedang gangguan. Pesanan Anda tersimpan, coba lagi nanti" | Status ditanyakan dulu. Tidak ada jawaban bukan berarti uang belum ditarik, jadi pembayaran baru tidak dibuat dan stok baru dilepas setelah pasti gagal |
| Kabar pembayaran | 10 menit | "Pembayaran sedang dicek" | Pekerja bertanya ke layanan setiap 10 menit sampai jelas atau batas waktu bayar lewat |
| Layanan email | 10 detik, di belakang | Pesanan tetap lunas, nota bisa dilihat di Pesanan saya | Diulang 5 kali dengan jeda makin lama, lalu penjual dikabari |
| Penyimpanan foto | 5 detik | Kotak abu-abu dengan nama baju, tetap bisa dibeli | Foto dicoba lagi saat halaman dibuka lagi |
| Pekerja belakang | 5 menit | Tidak terlihat, tetapi nota terlambat | Dinyalakan lagi otomatis. Tugasnya tidak hilang karena ada di database |
| Database | 5 detik | "Toko sedang diperbaiki, coba beberapa menit lagi" | Tidak ada pesanan yang diterima, penjual dikabari |

## Saat ramai

- Daftar baju disimpan sementara selama 1 menit. Stok tetap dicek langsung ke database saat membayar.
- Foto dilayani dari tempat terpisah, dalam tiga ukuran.
- Jumlah sambungan ke database dibatasi, supaya lonjakan membuat orang menunggu sebentar, bukan membuat toko mati.

## Kapan ditambah

| Tanda | Yang dilakukan |
|---|---|
| Rak Toko lebih dari 3 detik di jam ramai | Salinan sementara diperpanjang, lalu cari pencarian yang paling lambat |
| Tugas belakang menumpuk lebih dari 15 menit | Tambah satu pekerja |
| Aplikasi memakai lebih dari 70% tenaganya selama satu jam | Tambah satu salinan aplikasi; sesi ada di database, jadi pembeli tetap masuk |
| Database memakai lebih dari 70% tenaganya | Naikkan ukuran database sebelum memikirkan pemisahan |
