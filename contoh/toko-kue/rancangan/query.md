# Ukuran untuk mengukur query

Dibaca oleh `query.mjs ukur`. Catatan yang tidak disebut diisi 100.000 baris.

## Ukuran
| Catatan | Baris |
|---|---|
| produk | 20.000 |
| produk.kategori | 8 |
| jadwal | 3.650 |
| tarif_ongkir | 500 |

## Boleh membaca banyak
| Potongan query | Alasan |
|---|---|
| SELECT DISTINCT kategori FROM produk | Membaca semua kue yang dijual untuk tombol kategori. Kuenya paling banyak 20.000, dan yang dibaca index-nya saja, jadi tetap di bawah 10 milidetik |
