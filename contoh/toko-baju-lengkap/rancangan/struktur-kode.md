# Struktur kode

Semua tentang satu fitur ada di satu folder.

## Peta folder

```
app/                 halaman dan pintu backend, isinya tipis
fitur/
  katalog/           rak, detail baju, kategori
  akun/              daftar, masuk, lupa password, pemeriksa peran
  pesanan/           membuat, membatalkan, status pesanan
  pembayaran/        bayar, kabar pembayaran, refund
  daftar-tunggu/     mencatat dan mengabari
  tukar/             permintaan tukar barang
  pengaturan/        ongkir dan batas waktu bayar
  kios/              kasir, pembatalan, simpanan saat internet mati
  stok/              semua mutasi stok, satu-satunya yang mengubah sisa
  antar/             pengantaran dan buktinya
  asisten/           daftar alat, usulan, serah terima, pesan uji
data/
  migrasi/           perubahan bentuk database, berurutan
  sambungan.ts       satu-satunya jalan ke database
komponen/            tombol, kartu, isian, sesuai design system
pekerja/             email, cek status bayar, pesanan kedaluwarsa, laporan pagi
tes/kejadian/        satu tes untuk setiap kejadian di folder play
```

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

halaman → fitur → data

- Halaman tidak memanggil database langsung.
- Satu fitur memanggil fitur lain lewat file `index.ts`-nya, tidak mengambil isi dalamnya.
- `pekerja/` memakai aturan yang sama dari `fitur/`, tidak menulis ulang.

## Tes

1. **Tes aturan**: hitungan total, perubahan status, batas masuk. Cepat, tanpa database.
2. **Tes kejadian**: setiap kejadian di folder play, dengan PostgreSQL sungguhan, karena rebutan stok tidak kelihatan di database tiruan.
3. **Tes hak akses**: setiap pintu dipanggil sebagai tamu, pembeli lain, pemilik, dan penjual. Pintu baru tanpa tes ini dianggap GAGAL.
4. **Tes belanja**: satu orang belanja dari rak sampai lunas di layar HP.
5. **Pesan uji asisten**: semua baris di [asisten-ai.md](asisten-ai.md), masing-masing lima kali. Yang diperiksa adalah catatan di database, bukan hanya kalimatnya. Dijalankan setiap kali perintah, alat, atau modelnya diganti.
