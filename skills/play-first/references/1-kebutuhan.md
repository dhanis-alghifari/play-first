# Tahap 1: Kebutuhan

Tujuan: pengguna menemukan apa yang harus bisa dilakukan toko dan seberapa baik, dari kejadian, bukan dari istilah.

## Tanya dulu (maksimal lima, satu per giliran)
Lewati yang sudah terjawab. Setiap pertanyaan punya saran dan pilihan "belum tahu, sarankan saja".

1. Jualan apa, dan satu contoh barang beserta harganya? Kalau barangnya dibuat setelah dipesan, lanjutkan dengan dua pertanyaan di [pesan-dulu.md](pesan-dulu.md).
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

## Bagian 2: pilah dan ukur
Bagian 1 langsung menyambung ke `pilah.html`. Perintah siapkan.mjs di atas sudah membuatnya. Isinya:

1. **Cari langkah yang hilang** dalam satu hari pembeli, penjual, dan toko yang berjalan sendiri.
2. **Pilah kartu**: wajib sekarang, nanti, atau tidak perlu. Pengguna memilih "Pakai saran Claude" atau "Saya pilah sendiri", dan boleh berpindah. Jangan memaksa salah satu.
3. **Kenali nonfungsional** dengan mencoba dua toko yang fiturnya sama, tetapi yang satu lambat. Istilahnya baru disebut setelah itu.
4. **Lima hari buruk**: cepat, aman, kuat saat ramai, bisa pulih, dan mudah dipakai. Pengguna memilih ukurannya.
5. **Latihan**: memperbaiki kalimat "tokonya harus cepat", lalu menebak mana fungsional dan mana nonfungsional.
6. **Jembatan ke desain**: setiap kartu wajib ditunjukkan menjadi halaman apa.

Sebelum pengguna membukanya, sesuaikan `play/kebutuhan/pilah.js` dengan ceritanya: tambahkan 1 sampai 4 kartu khas (misalnya "Memilih kertas kado"), lengkap dengan saran, alasan, dan halamannya. Jangan mengganti ID yang sudah ada.

Kalau pengguna bertanya apa itu nonfungsional, pakai urutan yang sama: contoh yang terasa dulu, lalu perumpamaan warung, lalu istilahnya. Cara mengingatnya: "bisa apa?" itu fungsional, "seberapa baik?" itu nonfungsional.

Di akhir bagian 2 ada satu tombol salin untuk kedua bagian. Isi "Tambahan dari saya" dibahas satu per satu, lalu menjadi FR, NFR, atau ditunda.

## Tulis: SPEC.md
- **Cerita toko**: jawaban pengguna, dengan tanda dipilih pengguna atau ikut saran.
- **Apa yang aplikasi lakukan (FR)**: `- FR-1: ...`, dikelompokkan pembeli, penjual, otomatis.
- **Seberapa baik aplikasi bekerja (NFR)**: `- NFR-1 Cepat: ...`. Harus punya ukuran yang bisa dicek. "Cepat" saja tidak cukup; "tampil dalam 3 detik di HP dengan 4G" cukup.
- **Belum dibuat dulu**: semua kartu "Nanti" dan "Tidak perlu", supaya versi pertama tetap kecil.
- **Keputusan**: baris dari kedua halaman permainan, apa adanya, termasuk baris `pilah-...` dan `nfr-...`.

Hanya kartu "Wajib sekarang" yang menjadi FR. Kalau Anda merasa perlu FR lain, tanyakan dulu dengan alasannya. Jangan menambahkannya diam-diam.

Tawarkan yang sering terlupa: lupa password, pembatalan, ongkir, batas waktu bayar, kabar ke pembeli, dan hapus akun. Tanyakan sebagai kejadian ("Apa yang terjadi kalau pembeli salah alamat?"), bukan sebagai daftar istilah.

## Selesai kalau
Tahap 2 baru disarankan setelah syarat ini terpenuhi, karena halaman yang didesain berasal dari kartu wajib. Pengguna tetap boleh kembali dan menambah kartu saat melihat layarnya.

Setiap FR bisa dimulai dengan "Pembeli/penjual bisa ...", setiap NFR punya ukuran, semua kartu sudah dipilah, dan pengguna bisa memberi satu contoh masing-masing dengan kata sendiri.
