# Keamanan

Semuanya masih rancangan. Backend-nya belum dibangun, jadi belum ada yang LULUS.

## Enam belas pengaman

| Pengaman | Rancangannya | Cara uji | Status |
|---|---|---|---|
| akses-milik-sendiri | Pencarian jadwal memakai nomor jadwal dan pemiliknya sekaligus | Budi membuka dan membatalkan jadwal Ani; semuanya "Jadwal tidak ditemukan" | dirancang |
| peran-dicek | Setiap pintu menyebut perannya; pintu baru otomatis tertutup | Panggil setiap pintu admin sebagai tamu, pelanggan, dan teknisi; semuanya ditolak | dirancang |
| harga-dari-server | Tidak ada harga di aplikasi ini. Jumlah rumah, status, dan peran selalu dari database, bukan dari layar | Kirim "terisi: 0" dan "peran: admin"; keduanya diabaikan | dirancang |
| login-dibatasi | 5 kali salah ditahan 15 menit per akun, 20 kali per jaringan; juga untuk daftar dan lupa password | Kirim enam password salah lalu yang benar; tetap ditahan | dirancang |
| password-di-hash | Argon2id, memori 19 MiB, 2 putaran, paralel 1; minimal 12 huruf | Dua password sama menghasilkan hash berbeda | dirancang |
| sesi-aman | Cookie HttpOnly, Secure, SameSite=Lax, berakhir 14 hari; sesi baru setelah masuk | Salin cookie, keluar, pakai lagi; ditolak | dirancang |
| isian-dicek | Setiap pintu punya daftar isian yang sah; query berparameter; tulisan ditampilkan sebagai teks | Tulis potongan kode di alamat; di layar teknisi muncul sebagai tulisan biasa | dirancang |
| unggahan-dibatasi | Hanya teknisi; JPG, PNG, WebP sampai 10 MB; jenis dibaca dari isi file; diberi nama baru | Unggah file teks bernama servis.jpg; ditolak | dirancang |
| kabar-pembayaran-asli | tidak ada | tidak ada | tidak berlaku: pelanggan membayar langsung ke teknisi, aplikasi tidak menerima uang |
| rahasia-di-luar-kode | Kunci di `.env` di laptop dan di penyimpanan rahasia di server | Jalankan pengecek rancangan sebelum mengunggah kode; tidak ada kunci ditemukan | dirancang |
| data-pribadi-seperlunya | Hanya data di tabel bawah; latihan memakai data karangan | Hapus akun latihan; nama, telepon, dan alamat tidak ditemukan lagi | dirancang |
| catatan-kejadian | Masuk, pindah teknisi, batal, dan ubah peran dicatat dengan pelaku dan alasannya | Pindahkan satu jadwal; riwayatnya menyebut siapa, dari siapa, ke siapa, dan kenapa | dirancang |
| cadangan-diuji | Setiap malam, terenkripsi, di tempat lain, disimpan 7 hari | Pulihkan ke database kosong setiap bulan, hitung jadwalnya | dirancang |
| paket-dicek | Versi dikunci; pemeriksaan celah berjalan di setiap perubahan | Pasang ulang dari nol; tidak ada celah tinggi | dirancang |
| https-dan-header | HTTPS di semua halaman; HSTS, CSP; asal permintaan dicek | Kirim `POST /jadwal` dari situs lain; ditolak | dirancang |
| pesan-error-netral | Pengguna melihat pesan umum dan nomor kejadian | Paksa error; layar tidak menyebut nama tabel atau letak file | dirancang |

## Data pribadi

| Data | Untuk apa | Disimpan berapa lama | Siapa yang bisa melihat |
|---|---|---|---|
| Nama, email, telepon | Masuk akun dan menghubungi pelanggan | Sampai akun dihapus | Pemiliknya, admin |
| Alamat rumah | Teknisi datang ke sana | Disarankan 1 tahun, lalu disamarkan | Pemiliknya, teknisinya, admin |
| Foto hasil servis | Bukti pekerjaan | Disarankan 1 tahun, lalu dihapus | Pemiliknya, teknisinya, admin |
| Password | Masuk akun | Hanya hash, sampai akun dihapus | Tidak ada |

## Kalau bocor

1. Catat jam ketahuan dan apa yang terlihat. Jangan menghapus log.
2. Ganti kunci database dan email, lalu keluarkan semua orang dari akunnya.
3. Cari tahu data siapa saja yang kena. Alamat rumah adalah yang paling berbahaya di aplikasi ini.
4. Kabari pelanggan yang kena dan lembaga yang berwenang secara tertulis paling lambat 3 x 24 jam. Dasarnya [UU 27/2022 pasal 46](https://pasal.id/peraturan/uu/uu-no-27-tahun-2022/pasal-46). Ini bukan nasihat hukum.
5. Jadikan kejadian itu tes baru supaya tidak terulang.
