# Struktur kode

- bahasa: typescript
- kerangka: next
- ukuran: besar
- kode: .

Semua tentang satu fitur ada di satu folder. Ukurannya besar karena ada 11 fitur. Tetap satu aplikasi, bukan beberapa layanan.

## Peta folder

| Peran | Tempat | Isinya |
|---|---|---|
| pintu | `app/api/` | Pintu backend, isinya tipis |
| halaman | `app/` | Yang dilihat pembeli dan penjual |
| halaman | `komponen/` | Tombol, kartu, dan isian sesuai design system |
| pintu | `pekerja/` | Email, cek status bayar, pesanan kedaluwarsa, laporan pagi |
| muka | `fitur/{fitur}/index.ts` | Satu-satunya yang boleh dipakai fitur lain |
| data | `fitur/{fitur}/data/` | Query milik satu fitur |
| aturan | `fitur/{fitur}/` | Aturan usaha |
| data | `data/` | Sambungan database dan migrasi yang berurutan |
| umum | `umum/` | Dipakai semua fitur, misalnya jam dan pesan salah |

| Fitur | Yang diurus |
|---|---|
| `katalog` | Rak, detail baju, kategori |
| `akun` | Daftar, masuk, lupa password, pemeriksa peran |
| `pesanan` | Membuat, membatalkan, status pesanan |
| `pembayaran` | Bayar, kabar pembayaran, refund |
| `daftar-tunggu` | Mencatat dan mengabari |
| `tukar` | Permintaan tukar barang |
| `pengaturan` | Ongkir dan batas waktu bayar |
| `kios` | Kasir, pembatalan, simpanan saat internet mati |
| `stok` | Semua mutasi stok, satu-satunya yang mengubah sisa |
| `antar` | Pengantaran dan buktinya |
| `asisten` | Daftar alat, usulan, serah terima, pesan uji |

## Satu tempat untuk satu aturan

| Aturan | Tempatnya |
|---|---|
| Harga dan total | `fitur/pesanan/hitung-total.ts` |
| Ongkir dan batas waktu bayar | `fitur/pengaturan/`, angkanya di database |
| Perubahan status pesanan | `fitur/pesanan/status.ts` |
| Siapa boleh apa | `fitur/akun/hak-akses.ts` |
| Batas percobaan masuk | `fitur/akun/batas-masuk.ts` |
| Perubahan stok, dari mana pun | `fitur/stok/catat-mutasi.ts` |
| Alat yang boleh dipakai asisten | `fitur/asisten/alat.ts` |
| Warna, huruf, dan jarak | `rancangan/tokens.json` |

## Arah panggilan

halaman dan pintu → aturan → data

- Halaman tidak memanggil database langsung.
- Satu fitur memanggil fitur lain lewat file `index.ts`-nya, tidak mengambil isi dalamnya.
- `pekerja/` memakai aturan yang sama dari `fitur/`, tidak menulis ulang.

## Tes

1. **Tes aturan**: hitungan total, perubahan status, batas masuk. Cepat, tanpa database.
2. **Tes kejadian**: setiap kejadian di folder play, dengan PostgreSQL sungguhan, karena rebutan stok tidak kelihatan di database tiruan.
3. **Tes hak akses**: setiap pintu dipanggil sebagai tamu, pembeli lain, pemilik, dan penjual. Pintu baru tanpa tes ini dianggap GAGAL.
4. **Tes belanja**: satu orang belanja dari rak sampai lunas di layar HP.
5. **Pesan uji asisten**: semua baris di [asisten-ai.md](asisten-ai.md), masing-masing lima kali. Yang diperiksa adalah catatan di database, bukan hanya kalimatnya. Dijalankan setiap kali perintah, alat, atau modelnya diganti.
