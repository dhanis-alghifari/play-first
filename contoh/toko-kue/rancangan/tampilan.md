# Tampilan

Tanggal kirim ada paling atas, sebelum kuenya. Kue dibuat setelah dipesan, jadi pertanyaan pertama pembeli adalah apakah harinya masih bisa.

Gayanya mengikuti keputusan di SPEC.md: banyak kue sekaligus, tombol kategori, tenang, sudut lembut, jarak lega, dan warna utama #8a2f2b. Semua warna dan jarak ada di bagian atas [gaya.css](../layar/gaya.css).

## Halaman

| Halaman | Isinya | Siapa | Kosong | Memuat | Gagal |
|---|---|---|---|---|---|
| Rak toko | Pilihan tanggal, pencarian, kategori, gambar, harga, tombol Tambah, tombol Muat lagi | Semua | "Belum ada kue di sini" dan tombol Lihat semua kue | Kotak abu-abu seukuran kartu | "Daftar kue belum bisa dibuka" dan tombol Coba lagi |
| Keranjang dan bayar | Jumlah kue, permintaan khusus, tanggal, kota, alamat, total | Semua, memesan setelah masuk | "Keranjang masih kosong" dan tombol Lihat kue | Kotak abu-abu seukuran baris | Isian yang salah ditandai dan dijelaskan, isian lain tidak hilang |
| Pesanan saya | Status, isi, alamat, tombol Bayar, Ganti tanggal, dan Batalkan | Pembeli | "Belum ada pesanan" dan tombol Lihat kue | Kotak abu-abu seukuran baris | Alasannya, dan tanggal terdekat kalau harinya penuh |
| Daftar dan masuk | Email dan password, lupa password, password baru | Semua | tidak perlu | Tombol berubah menjadi "Sebentar..." | "Email atau password salah", tanpa menyebut yang mana |
| Akun saya | Keluar dan hapus akun | Yang sudah masuk | tidak perlu | Tombol berubah menjadi "Keluar..." | "Anda belum keluar" dan alasannya |
| Semua pesanan | Tanggal, isi, permintaan khusus, alamat, tombol Tandai dikirim | Penjual | "Belum ada pesanan" | Kotak abu-abu seukuran baris | "Daftar pesanan belum bisa dibuka" dan tombol Coba lagi |
| Yang harus dibuat | Jumlah setiap kue untuk satu hari, lalu permintaan khususnya | Penjual | "Belum ada yang harus dibuat untuk hari ini" | Kotak abu-abu seukuran baris | "Daftar kue belum bisa dibuka" dan tombol Coba lagi |
| Atur jadwal | Kalender sebulan, batas pesanan, hari libur | Penjual | tidak perlu | Kotak abu-abu seukuran baris | Angka lama dikembalikan dan alasannya ditulis |
| Atur kue | Tambah, ubah, foto, kategori, sembunyikan | Penjual | "Tambahkan kue pertama Anda" | Tombol berubah menjadi "Menyimpan..." | Isian yang salah ditandai, isi lama tetap di toko |

## Alur belanja

tanggal → kue → keranjang → alamat → pesan → bayar → pesanan saya

## Aturan tampilan

- Dirancang untuk lebar 390 piksel dulu, dan tetap muat di 320 piksel dan laptop.
- Tombol minimal 44 piksel, tulisan isian minimal 16 piksel.
- Status dan tanggal penuh memakai tulisan, tidak hanya warna.
- Tombol utama halaman menempel di bawah layar. Tombol kedua dalam pertanyaan selalu "Kembali".
