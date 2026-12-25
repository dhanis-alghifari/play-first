# Struktur kode

- bahasa: typescript
- kerangka: tanpa kerangka
- ukuran: kecil
- kode: .

Ditulis setelah aplikasinya jadi, mengikuti folder yang sebenarnya. Ukurannya kecil: satu file untuk satu fitur, dan aturan beserta query-nya ada di file itu. Naik ke sedang kalau satu file fitur lewat 300 baris, atau ada orang lain yang ikut mengerjakan.

## Peta folder

Baris yang lebih atas didahulukan.

| Peran | Tempat | Isinya |
|---|---|---|
| halaman | `layar/` | Yang dilihat pembeli dan penjual |
| mulai | `backend/alat/` | Perintah: latihan, tes, migrasi, dan cadangan |
| mulai | `backend/latihan/` | Layanan pembayaran dan email pura-pura |
| mulai | `backend/sumber/mulai.mjs` | Menyalakan toko sungguhan |
| mulai | `backend/sumber/toko.mjs` | Menyambungkan server dan pekerja belakang |
| pintu | `backend/sumber/pintu.mjs` | Daftar semua pintu dan siapa yang boleh |
| pintu | `backend/sumber/server.mjs` | Memeriksa siapa yang meminta |
| umum | `backend/sumber/halaman.mjs` | Alamat halaman dan aturan keamanannya |
| umum | `backend/sumber/isian.mjs` | Pemeriksa isian |
| umum | `backend/sumber/galat.mjs` | Pesan salah |
| data | `backend/sumber/data.mjs` | Satu-satunya sambungan ke database |
| fitur | `backend/sumber/{fitur}.mjs` | Aturan satu fitur beserta query-nya |

## Satu tempat untuk satu aturan

| Aturan | Tempatnya |
|---|---|
| Jatah per hari, hari libur, dan batas memesan | `backend/sumber/jadwal.mjs` |
| Total dan perubahan status pesanan | `backend/sumber/pesanan.mjs` |
| Uang masuk, kabar pembayaran, dan pesanan kedaluwarsa | `backend/sumber/bayar.mjs` |
| Password, sesi, dan batas percobaan masuk | `backend/sumber/akun.mjs` |
| Siapa boleh membuka pintu yang mana | `backend/sumber/pintu.mjs` |
| Warna, huruf, dan jarak | `rancangan/tokens.json` |

## Arah panggilan

halaman → pintu → fitur → data

- Halaman hanya berbicara dengan pintu lewat internet.
- Pintu tidak memanggil database langsung.
- Pekerja belakang memakai aturan yang sama, tidak menulis ulang.

## Tes

1. **Tes kasus**: setiap baris di [uji.md](uji.md), dengan PostgreSQL sungguhan.
2. **Tes kejadian**: rebutan jatah dan pembayaran dikirim bersamaan.
3. **Tes hak akses**: setiap pintu dipanggil oleh orang yang tidak berhak.
4. **Tes halaman**: tombolnya ditekan di browser.

## Pengecualian

| Tempat | Jenis | Alasan |
|---|---|---|
| `backend/` | javascript | Ditulis sebelum aturan TypeScript ada |
| `layar/` | javascript | Ditulis sebelum aturan TypeScript ada |
