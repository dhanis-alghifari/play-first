# Tahap 1: Kebutuhan

Tujuan: pengguna menemukan apa yang harus bisa dilakukan toko dan seberapa baik, dari kejadian, bukan dari istilah.

## Tanya dulu (maksimal lima, satu per giliran)
Lewati yang sudah terjawab. Setiap pertanyaan punya saran dan pilihan "belum tahu, sarankan saja".

1. Jualan apa, dan satu contoh barang beserta harganya?
2. Siapa yang mengurus toko: sendiri atau ada orang lain?
3. Pembeli membayar lewat apa?
4. Barang dikirim, diambil sendiri, atau keduanya?
5. Ada toko atau aplikasi yang Anda suka? (dipakai lagi di tahap 2)

Tulis jawabannya ke `play/toko.json`. Nama dan barang harus dari cerita pengguna. `gambar` berisi `baju` atau satu emoji yang cocok, misalnya 🎂 atau 👟.

## Mainkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> kebutuhan
```
Kejadiannya: alamat tidak ditanya, pesanan tidak ketahuan, lambat di HP, barang tidak cocok. Kalau cerita pengguna punya masalah khas lain (misalnya kue yang cepat basi), tambahkan satu kejadian sesuai [menulis-model.md](menulis-model.md).

## Tulis: SPEC.md
- **Cerita toko**: jawaban pengguna, dengan tanda dipilih pengguna atau ikut saran.
- **Apa yang aplikasi lakukan (FR)**: `- FR-1: ...`, dikelompokkan pembeli, penjual, otomatis.
- **Seberapa baik aplikasi bekerja (NFR)**: `- NFR-1 Cepat: ...`. Harus punya ukuran yang bisa dicek. "Cepat" saja tidak cukup; "tampil dalam 3 detik di HP dengan 4G" cukup.
- **Belum dibuat dulu**: hal yang ditunda, supaya versi pertama tetap kecil.
- **Keputusan**: baris dari halaman permainan.

Tawarkan yang sering terlupa: lupa password, pembatalan, ongkir, batas waktu bayar, kabar ke pembeli, dan hapus akun. Tanyakan sebagai kejadian ("Apa yang terjadi kalau pembeli salah alamat?"), bukan sebagai daftar istilah.

## Selesai kalau
Setiap FR bisa dimulai dengan "Pembeli/penjual bisa ...", setiap NFR punya ukuran, dan pengguna bisa memberi satu contoh masing-masing dengan kata sendiri.
