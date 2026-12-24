# Keamanan

Semua masih berupa rancangan. Status berubah menjadi LULUS hanya setelah aplikasinya ada dan tesnya benar-benar dijalankan.

## Enam belas pengaman

| Pengaman | Rancangannya | Cara uji | Status |
|---|---|---|---|
| akses-milik-sendiri | Pencarian pesanan memakai nomor pesanan dan pemiliknya sekaligus | Budi membuka, membayar, memindahkan, dan membatalkan pesanan Ani; semuanya "Pesanan tidak ditemukan" | dirancang |
| peran-dicek | Semua alamat `/penjual/` melewati satu pemeriksa peran; pintu baru otomatis tertutup | Panggil setiap pintu penjual sebagai tamu dan pembeli; semuanya ditolak | dirancang |
| harga-dari-server | `POST /pesanan` hanya menerima kue, jumlah, tanggal, dan kota; harga dari browser diabaikan | Kirim harga Rp1; total tetap dari database | dirancang |
| login-dibatasi | 5 kali salah ditahan 15 menit per akun, 20 kali per jaringan; juga untuk daftar dan lupa password | Kirim enam password salah lalu yang benar; tetap ditahan | dirancang |
| password-di-hash | Argon2id, memori 19 MiB, 2 putaran, paralel 1; minimal 12 huruf | Dua password sama menghasilkan hash berbeda, dan isinya diawali `$argon2id$` | dirancang |
| sesi-aman | Cookie HttpOnly, Secure, SameSite=Lax, berakhir 14 hari; sesi baru setelah masuk | Salin cookie, keluar, pakai lagi; ditolak | dirancang |
| isian-dicek | Setiap pintu punya daftar isian yang sah; query berparameter; tulisan ditampilkan sebagai teks | Tulis potongan kode di permintaan khusus; di halaman penjual muncul sebagai tulisan biasa | dirancang |
| unggahan-dibatasi | Hanya penjual; JPG, PNG, WebP sampai 10 MB; jenis dibaca dari isi file; diberi nama baru | Unggah file teks bernama kue.jpg; ditolak | dirancang |
| kabar-pembayaran-asli | Tanda tangan, nomor pesanan, dan jumlah dicocokkan, lalu status ditanyakan ke layanan | Kirim kabar tanpa tanda tangan, jumlah berbeda, dan yang sama dua kali | dirancang |
| rahasia-di-luar-kode | Kunci di `.env` di laptop dan di penyimpanan rahasia di server; berbeda untuk latihan dan asli | Jalankan pengecek rancangan sebelum mengunggah kode; tidak ada kunci ditemukan | dirancang |
| data-pribadi-seperlunya | Hanya data di tabel bawah; tanpa tanggal lahir, nomor KTP, atau data kartu | Hapus akun latihan; nama, email, dan telepon tidak ditemukan lagi, angka pesanannya tetap | dirancang |
| catatan-kejadian | Masuk, ubah harga, ubah jatah, hari libur, dan refund dicatat dengan pelakunya | Ubah batas hari Sabtu; catatannya menyebut siapa, kapan, dari berapa ke berapa | dirancang |
| cadangan-diuji | Setiap malam, terenkripsi, di tempat lain, disimpan 7 hari | Pulihkan ke database kosong setiap bulan, hitung pesanannya | dirancang |
| paket-dicek | Versi dikunci; pemeriksaan celah berjalan di setiap perubahan | Pasang ulang dari nol dengan `npm ci`; `npm audit` tidak menemukan celah tinggi | dirancang |
| https-dan-header | HTTPS di semua halaman; HSTS, CSP, dan larangan disematkan di situs lain; asal permintaan dicek | Kirim `POST /pesanan` dari situs lain; ditolak | dirancang |
| pesan-error-netral | Pembeli melihat pesan umum dan nomor kejadian | Paksa error; layar tidak menyebut nama tabel, letak file, atau versi | dirancang |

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
