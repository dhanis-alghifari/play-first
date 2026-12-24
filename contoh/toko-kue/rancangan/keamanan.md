# Keamanan

Status LULUS berarti tesnya sudah dijalankan di backend asli, di folder `backend/`. Yang masih "BELUM DIUJI" baru lulus sebagian, dan kekurangannya tertulis di bawah tabel. Rinciannya ada di [hasil-uji.md](hasil-uji.md).

## Enam belas pengaman

| Pengaman | Rancangannya | Cara uji | Status |
|---|---|---|---|
| akses-milik-sendiri | Pencarian pesanan memakai nomor pesanan dan pemiliknya sekaligus | Budi membuka, membayar, memindahkan, dan membatalkan pesanan Ani; semuanya "Pesanan tidak ditemukan" | LULUS |
| peran-dicek | Semua alamat `/penjual/` melewati satu pemeriksa peran; pintu baru otomatis tertutup | Panggil setiap pintu penjual sebagai tamu dan pembeli; semuanya ditolak | LULUS |
| harga-dari-server | `POST /pesanan` hanya menerima kue, jumlah, tanggal, dan kota; harga dari browser diabaikan | Kirim harga Rp1; total tetap dari database | LULUS |
| login-dibatasi | 5 kali salah ditahan 15 menit per akun, 20 kali per jaringan; juga untuk daftar dan lupa password | Kirim enam password salah lalu yang benar; tetap ditahan | LULUS |
| password-di-hash | Argon2id, memori 19 MiB, 2 putaran, paralel 1; minimal 12 huruf | Dua password sama menghasilkan hash berbeda, dan isinya diawali `$argon2id$` | LULUS |
| sesi-aman | Cookie HttpOnly, Secure, SameSite=Lax, berakhir 14 hari; sesi baru setelah masuk | Salin cookie, keluar, pakai lagi; ditolak | LULUS |
| isian-dicek | Setiap pintu punya daftar isian yang sah; query berparameter; tulisan ditampilkan sebagai teks | Tulis potongan kode di permintaan khusus; di halaman penjual muncul sebagai tulisan biasa | BELUM DIUJI |
| unggahan-dibatasi | Hanya penjual; JPG, PNG, WebP sampai 10 MB; jenis dibaca dari isi file; diberi nama baru | Unggah file teks bernama kue.jpg; ditolak | LULUS |
| kabar-pembayaran-asli | Tanda tangan, nomor pembayaran, dan jumlah dicocokkan. Yang tidak cocok ditolak, lalu statusnya ditanyakan ke layanan | Kirim kabar tanpa tanda tangan, jumlah berbeda, dan yang sama dua kali | LULUS |
| rahasia-di-luar-kode | Kunci di `.env` di laptop dan di penyimpanan rahasia di server; berbeda untuk latihan dan asli | Jalankan pengecek rancangan sebelum mengunggah kode; tidak ada kunci ditemukan | LULUS |
| data-pribadi-seperlunya | Hanya data di tabel bawah; tanpa tanggal lahir, nomor KTP, atau data kartu | Hapus akun latihan; nama, email, dan telepon tidak ditemukan lagi, angka pesanannya tetap | LULUS |
| catatan-kejadian | Masuk, ubah harga, ubah jatah, hari libur, dan refund dicatat dengan pelakunya | Ubah batas hari Sabtu; catatannya menyebut siapa, kapan, dari berapa ke berapa | LULUS |
| cadangan-diuji | Setiap malam, terenkripsi, di tempat lain, disimpan 7 hari | Pulihkan ke database kosong setiap bulan, hitung pesanannya | BELUM DIUJI |
| paket-dicek | Versi dikunci; pemeriksaan celah berjalan di setiap perubahan | Pasang ulang dari nol dengan `npm ci`; `npm audit` tidak menemukan celah tinggi | BELUM DIUJI |
| https-dan-header | HTTPS di semua halaman; HSTS, CSP, dan larangan disematkan di situs lain; asal permintaan dicek | Kirim `POST /pesanan` dari situs lain; ditolak | BELUM DIUJI |
| pesan-error-netral | Pembeli melihat pesan umum dan nomor kejadian | Paksa error; layar tidak menyebut nama tabel, letak file, atau versi | LULUS |

Yang belum terbukti:

- `isian-dicek`: backend sudah lulus. Halaman penjual yang menampilkan tulisannya belum ada.
- `cadangan-diuji`: membuat, mengunci, memeriksa, dan memulihkan sudah lulus. Jadwal setiap malam dan tempat penyimpanan lain belum ada.
- `paket-dicek`: versinya terkunci dan `npm audit` bersih pada 24 Desember 2026. Pemeriksaan otomatis di setiap perubahan belum ada.
- `https-dan-header`: header dan asal permintaan sudah lulus. HTTPS baru ada setelah toko dipasang di server.

## Data pribadi

| Data | Untuk apa | Disimpan berapa lama | Siapa yang bisa melihat |
|---|---|---|---|
| Nama dan email | Masuk akun dan nota | Sampai akun dihapus | Pemiliknya, penjual |
| Password | Masuk akun | Hanya hash, sampai akun dihapus | Tidak ada |
| Nama penerima, telepon, alamat | Mengirim kue | Disarankan 1 tahun, lalu disamarkan | Pemiliknya, penjual |
| Permintaan khusus | Tulisan di kue, sering berisi nama orang | Disarankan 1 tahun, lalu dihapus | Pemiliknya, penjual |
| Riwayat pesanan | Pembukuan | Tanyakan ke orang pajak | Pemiliknya, penjual |
| Alamat jaringan (IP) | Membatasi penebak password | 24 jam, dalam bentuk sidik | Tidak ada |

## Kalau bocor

1. Catat jam ketahuan dan apa yang terlihat. Jangan menghapus log.
2. Ganti kunci database, pembayaran, dan email, lalu keluarkan semua orang dari akunnya.
3. Cari tahu data siapa saja yang kena.
4. Kabari pembeli yang kena dan lembaga yang berwenang secara tertulis paling lambat 3 x 24 jam. Dasarnya [UU 27/2022 pasal 46](https://pasal.id/peraturan/uu/uu-no-27-tahun-2022/pasal-46). Ini bukan nasihat hukum.
5. Jadikan kejadian itu tes baru supaya tidak terulang.
