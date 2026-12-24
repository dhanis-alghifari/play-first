# Keamanan

Semua masih berupa rancangan. Status berubah menjadi LULUS hanya setelah aplikasinya ada dan tesnya benar-benar dijalankan.

## Enam belas pengaman

| Pengaman | Rancangannya | Cara uji | Status |
|---|---|---|---|
| akses-milik-sendiri | Pencarian pesanan selalu memakai nomor pesanan dan pemiliknya sekaligus | Raka membuka, membayar, membatalkan, dan menukar pesanan Ani; semuanya "Pesanan tidak ditemukan" | dirancang |
| peran-dicek | Semua alamat `/penjual/` melewati satu pemeriksa peran; pintu baru otomatis tertutup | Panggil setiap pintu penjual sebagai tamu dan pembeli; semuanya ditolak | dirancang |
| harga-dari-server | `POST /pesanan` hanya menerima barang, jumlah, dan wilayah; harga dari browser diabaikan | Kirim harga Rp1 dan ongkir Rp0; total tetap dari database | dirancang |
| login-dibatasi | 5 kali salah ditahan 15 menit per akun, 20 kali per jaringan; juga untuk daftar dan lupa password | Kirim enam password salah lalu yang benar; yang keenam ditahan | dirancang |
| password-di-hash | Argon2id, memori 19 MiB, 2 putaran, paralel 1; minimal 12 huruf | Baca catatan pengguna; isinya diawali `$argon2id$` dan dua password sama menghasilkan hash berbeda | dirancang |
| sesi-aman | Cookie HttpOnly, Secure, SameSite=Lax, berakhir 14 hari; sesi baru setelah masuk | Salin cookie, keluar, pakai lagi; ditolak | dirancang |
| isian-dicek | Setiap pintu punya daftar isian yang sah; query berparameter; tulisan ditampilkan sebagai teks | Isi nama, alamat, dan catatan dengan potongan kode; muncul sebagai tulisan biasa | dirancang |
| unggahan-dibatasi | Hanya penjual; JPG, PNG, WebP sampai 10 MB; jenis dibaca dari isi file; dibuat ulang dan diberi nama baru | Unggah file teks bernama foto.jpg; ditolak | dirancang |
| kabar-pembayaran-asli | Tanda tangan, nomor pesanan, dan jumlah dicocokkan, lalu status ditanyakan ke layanan | Kirim kabar tanpa tanda tangan, dengan jumlah berbeda, dan yang sama dua kali | dirancang |
| rahasia-di-luar-kode | Kunci di `.env` di laptop dan di penyimpanan rahasia di server; berbeda untuk latihan dan asli | Jalankan pengecek rancangan sebelum setiap unggahan kode; tidak ada kunci ditemukan | dirancang |
| data-pribadi-seperlunya | Daftar data di bawah; tanpa tanggal lahir, nomor KTP, atau data kartu | Hapus akun latihan; nama, email, dan telepon tidak ditemukan lagi, isi pesanan tetap ada | dirancang |
| catatan-kejadian | Masuk, ubah harga, stok, ongkir, refund, dan jawaban tukar dicatat dengan pelakunya | Ubah harga; catatannya menyebut siapa, kapan, dari berapa ke berapa, tanpa data rahasia | dirancang |
| cadangan-diuji | Setiap malam, terenkripsi, di tempat lain, disimpan 7 hari | Pulihkan ke database kosong setiap bulan, hitung pesanannya | dirancang |
| paket-dicek | Versi dikunci di package-lock.json; pemeriksaan celah berjalan di setiap perubahan | Pasang ulang dari nol dengan `npm ci`; `npm audit` tidak menemukan celah tinggi | dirancang |
| https-dan-header | HTTPS di semua halaman; HSTS, CSP, dan larangan disematkan di situs lain; asal permintaan dicek | Buka lewat http, dialihkan; kirim `POST /pesanan` dari situs lain, ditolak | dirancang |
| pesan-error-netral | Pembeli melihat pesan umum dan nomor kejadian | Paksa error; layar tidak menyebut nama tabel, letak file, atau versi | dirancang |

## Data pribadi

| Data | Untuk apa | Disimpan berapa lama | Siapa yang bisa melihat |
|---|---|---|---|
| Nama dan email | Masuk akun, nota, dan kabar stok | Sampai akun dihapus | Pemiliknya, penjual |
| Password | Masuk akun | Hanya hash, sampai akun dihapus | Tidak ada |
| Nama penerima, telepon, alamat | Mengirim barang | Disarankan 1 tahun setelah pesanan selesai, lalu disamarkan | Pemiliknya, penjual, kurir |
| Riwayat pesanan | Tukar barang dan pembukuan | Disarankan mengikuti kebutuhan pembukuan; tanyakan ke orang pajak | Pemiliknya, penjual |
| Isi chat | Menjawab pertanyaan dan melanjutkan obrolan | 90 hari, lalu dihapus | Pemiliknya, penjual |
| PIN staf | Mengenali siapa yang mencatat | Hanya hash, sampai stafnya berhenti | Tidak ada |
| Foto dan lokasi pengantaran | Bukti barang sampai | 30 hari setelah masa tukar lewat | Kurir yang bertugas, penjual, pemilik pesanan |
| Alamat jaringan (IP) | Membatasi penebak password | 24 jam, dalam bentuk sidik | Tidak ada |

Yang keluar dari toko: email ke layanan email, jumlah uang dan nomor pesanan ke layanan pembayaran, isi chat tanpa telepon dan alamat ke layanan AI, serta nama, telepon, dan alamat ke kurir.

## Kalau bocor

1. Catat jam ketahuan dan apa yang terlihat. Jangan menghapus log.
2. Tutup jalannya: ganti kunci database, pembayaran, dan email, lalu keluarkan semua orang dari akunnya.
3. Cari tahu data siapa saja yang kena.
4. Kabari pembeli yang kena dan lembaga yang berwenang secara tertulis paling lambat 3 x 24 jam: data apa, kapan, apa yang sudah dilakukan, dan apa yang perlu mereka lakukan. Dasarnya [UU 27/2022 pasal 46](https://pasal.id/peraturan/uu/uu-no-27-tahun-2022/pasal-46). Ini bukan nasihat hukum.
5. Setelah selesai, jadikan kejadian itu tes baru supaya tidak terulang.
