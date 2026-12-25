# Keamanan

Dipakai sejak tahap 1, ditulis lengkap di tahap 5, dan dicek lagi di tahap 9 dan 10. Pengaman ini wajib. Angkanya boleh disesuaikan, pengamannya tidak boleh dimatikan. Untuk aplikasi yang bukan toko, pengaman tanpa bahan boleh ditandai tidak berlaku sesuai [jalur-aplikasi.md](jalur-aplikasi.md#4-kamu-yang-melengkapi), dan kejadiannya dimainkan di `play/aman`. Kalau pengguna meminta mematikannya, jelaskan akibatnya dalam satu kalimat dan tawarkan cara lain.

## Enam belas pengaman
Kolom terakhir menunjukkan permainan yang mengajarkannya.

| ID | Artinya untuk pemula | Yang dirancang | Dimainkan di |
|---|---|---|---|
| `akses-milik-sendiri` | Orang hanya bisa membuka miliknya | Pemilik dicek di setiap permintaan, bukan hanya di halaman | database: pesanan-orang-lain |
| `peran-dicek` | Pembeli tidak bisa jadi penjual | Tertutup kecuali diizinkan, dicek di backend | backend: pembeli-jadi-penjual |
| `harga-dari-server` | Angka dari browser tidak dipercaya | Harga, diskon, ongkir, dan total dihitung backend | backend: harga-dari-browser |
| `login-dibatasi` | Password tidak bisa ditebak terus | Batas per akun dan per jaringan, juga untuk daftar, lupa password, dan kode verifikasi | backend: tebak-password |
| `password-di-hash` | Password asli tidak pernah disimpan | Argon2id dari pustaka yang terpercaya | backend: password-bocor |
| `sesi-aman` | Masuk tidak berarti selamanya | Cookie HttpOnly, Secure, SameSite; sesi baru setelah masuk; keluar benar-benar menghapus sesi | dijelaskan saat tebak-password |
| `isian-dicek` | Tulisan orang bukan perintah | Bentuk dan panjang dicek di backend, query berparameter, tulisan ditampilkan sebagai teks | backend: ulasan-berisi-kode |
| `unggahan-dibatasi` | Yang diunggah harus benar-benar foto | Jenis dari isi file, ukuran, nama baru, disimpan terpisah dari kode | dijelaskan saat ulasan-berisi-kode |
| `kabar-pembayaran-asli` | Kabar "sudah dibayar" dibuktikan dulu | Tanda tangan, jumlah, nomor pesanan, dan tidak diproses dua kali | backend: kabar-bayar-palsu |
| `rahasia-di-luar-kode` | Kunci tidak ditempel di denah | `.env`, kunci berbeda per tempat, ganti kunci kalau bocor | infra: kunci-bocor |
| `data-pribadi-seperlunya` | Yang tidak disimpan tidak bisa bocor | Daftar data, gunanya, lama simpan, cara menghapus, data karangan di toko latihan | infra: data-asli-di-latihan |
| `catatan-kejadian` | Tahu siapa mengubah apa | Catatan masuk, ubah harga, refund, dan hak akses; tanpa password dan data kartu | infra: mati-tengah-malam |
| `cadangan-diuji` | Toko bisa bangun lagi | Cadangan di tempat lain, terenkripsi, dan pernah dipulihkan | infra: server-hilang |
| `paket-dicek` | Tidak memasang barang asing | Cek sumber resmi, versi dikunci, pemeriksaan celah rutin | kode: paket-palsu |
| `https-dan-header` | Percakapan toko tidak bisa diintip | HTTPS di semua halaman, header keamanan, asal permintaan dibatasi, perlindungan CSRF | dijelaskan di tahap 10 |
| `pesan-error-netral` | Error tidak membocorkan isi server | Pesan umum untuk pembeli, detail hanya di log, "email atau password salah" tanpa menyebut mana | backend: tebak-password |

## Tulis: rancangan/keamanan.md
```markdown
| Pengaman | Rancangannya | Cara uji | Status |
|---|---|---|---|
| harga-dari-server | `POST /pesanan` hanya menerima barang dan jumlah | Kirim harga 1, total harus tetap harga asli | dirancang |
```
Keenam belas ID harus ada. Status:
- `dirancang`: belum ada aplikasinya. Ini status yang benar selama play-first.
- `LULUS`, `GAGAL`, `TERHALANG`, `BELUM DIUJI`: dipakai setelah aplikasinya ada, dengan bukti.
- `tidak berlaku: <alasan>`: misalnya tidak ada unggahan foto dari pembeli.

Jangan menulis LULUS untuk rancangan. Rancangan yang baik belum membuktikan aplikasinya aman.

Tambahkan bagian `## Data pribadi`: tabel `| Data | Untuk apa | Disimpan berapa lama | Siapa yang bisa melihat |`, dan bagian `## Kalau bocor`: siapa yang dihubungi, kunci apa yang diganti, dan cara mengabari pembeli.

## Angka awal
Cek lagi sumbernya saat dipakai, karena anjurannya bisa berubah.
- Password: Argon2id dengan memori minimal 19 MiB, 2 putaran, paralel 1 ([OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)). Password tidak dienkripsi, karena enkripsi bisa dibuka lagi.
- Percobaan masuk: 5 kali salah, lalu ditahan 15 menit. Sediakan lupa password supaya pemilik asli tidak terkunci.
- Kebocoran data pribadi: pemberitahuan tertulis paling lambat 3 x 24 jam ([UU 27/2022 pasal 46](https://pasal.id/peraturan/uu/uu-no-27-tahun-2022/pasal-46)). Ini bukan nasihat hukum.
- Kabar pembayaran: ikuti cara verifikasi di dokumen resmi layanannya, misalnya [Midtrans](https://docs.midtrans.com/reference/receiving-notifications).
- Data kartu tidak pernah lewat atau disimpan di toko. Pakai halaman bayar milik layanan pembayaran.

Untuk pemeriksaan lebih dalam sebelum toko menerima uang sungguhan, pakai [OWASP Top 10](https://owasp.org/www-project-top-ten/) sebagai daftar periksa dan sarankan orang yang paham keamanan ikut memeriksa.
