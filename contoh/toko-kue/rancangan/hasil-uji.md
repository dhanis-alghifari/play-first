# Hasil uji aplikasi asli

Ditulis oleh play-first dari `hasil-tes.tap`, hasil tes 2026-12-24 pukul 15.34 WIB. Jangan diubah dengan tangan. Jalankan tesnya lagi, lalu buat ulang file ini.

| | LULUS | BARU SEBAGIAN | BELUM DIUJI | GAGAL |
|---|---|---|---|---|
| Kasus kebutuhan | 57 | 7 | 5 | 0 |
| Kejadian yang dimainkan | 5 | 0 | 0 | 0 |
| Pengaman | 12 | 4 | 0 | 0 |

- **BARU SEBAGIAN:** ada bagian yang sudah dites, tetapi belum semuanya.
- **BELUM DIUJI:** belum ada tesnya, atau tesnya dilewati.

## Kasus kebutuhan

| Yang diuji | Harus terjadi | Hasil |
|---|---|---|
| FR-1 positif | Kue dan harganya tampil, Jumat bertanda penuh, Sabtu bisa dipilih | LULUS |
| FR-1 negatif | Nastar tidak ada di rak | LULUS |
| FR-1 batas | Sabtu masih bisa dipilih | LULUS |
| FR-2 positif | Ani masuk dan melihat Pesanan saya | LULUS |
| FR-2 negatif | Muncul "Email atau password salah" | LULUS |
| FR-2 batas | Ani masuk ke akun yang sama | LULUS |
| FR-3 positif | Sabtu tersimpan di pesanan | LULUS |
| FR-3 negatif | Ditolak dengan penjelasan paling lambat 1 hari sebelumnya | LULUS |
| FR-3 batas | Masih diterima karena harinya belum berganti | LULUS |
| FR-4 positif | Tulisannya terlihat di pesanan dan di daftar penjual | LULUS |
| FR-4 negatif | Ditolak, kolomnya ditandai, dan tulisannya masih ada | BARU SEBAGIAN |
| FR-4 batas | Diterima dan tampil lengkap | LULUS |
| FR-5 positif | Ongkir terlihat sebelum membayar, dan totalnya sama di pesanan | LULUS |
| FR-5 negatif | Ditolak, dan kolom alamat ditandai | BARU SEBAGIAN |
| FR-5 batas | Tetap ada satu pesanan | LULUS |
| FR-6 positif | Pesanan lunas dan jatah Sabtu berkurang satu | LULUS |
| FR-6 negatif | Uang tidak ditarik, dan tanggal terdekat ditampilkan | LULUS |
| FR-6 batas | Uang ditarik sekali dan jatah berkurang satu | LULUS |
| FR-7 positif | Pesanan menjadi untuk Minggu dan lunas | LULUS |
| FR-7 negatif | Ditolak, dan tanggal lama tetap dipakai | LULUS |
| FR-7 batas | Ditolak karena sudah dibayar, dan jatahnya tidak berubah | LULUS |
| FR-8 positif | Statusnya menjadi batal dan masih terlihat di daftar | LULUS |
| FR-8 negatif | Ditolak, dan muncul cara menghubungi penjual | LULUS |
| FR-8 batas | Jatah dibuka tepat satu kali | LULUS |
| FR-9 positif | Dua pesanan tampil dengan tanggal dan statusnya | LULUS |
| FR-9 negatif | Muncul "Pesanan tidak ditemukan" | LULUS |
| FR-9 batas | Muncul "Belum ada pesanan" dan tombol Lihat barang | BARU SEBAGIAN |
| FR-10 positif | Ani masuk dengan password baru | LULUS |
| FR-10 negatif | Pesannya sama dengan email yang terdaftar | LULUS |
| FR-10 batas | Ditolak, dan ada tombol Kirim lagi | BARU SEBAGIAN |
| FR-11 positif | Rak menampilkan Rp99.000 | LULUS |
| FR-11 negatif | Ditolak dan harga lama tetap dipakai | LULUS |
| FR-11 batas | Ani membayar harga saat memesan | LULUS |
| FR-12 positif | Minggu tidak bisa dipilih lagi di toko | LULUS |
| FR-12 negatif | Ditolak, dan tertulis sudah ada 15 pesanan | LULUS |
| FR-12 batas | Diterima, dan Sabtu langsung penuh | LULUS |
| FR-13 positif | Tertulis 2 brownies dan permintaan khususnya | LULUS |
| FR-13 negatif | Pesanan itu tidak ikut dihitung | LULUS |
| FR-13 batas | Muncul "Belum ada yang harus dibuat untuk hari ini" | LULUS |
| FR-14 positif | Status Ani berubah menjadi Dikirim | LULUS |
| FR-14 negatif | Ditolak dan statusnya tetap Menunggu bayar | LULUS |
| FR-14 batas | Statusnya tetap, dan tidak ada kabar kedua | LULUS |
| FR-15 positif | Pesanan lunas, lalu Ani dan penjual mendapat email | LULUS |
| FR-15 negatif | Ditolak, dan statusnya ditanyakan ke layanan pembayaran | LULUS |
| FR-15 batas | Pesanan tetap lunas karena jatahnya sudah disisihkan | LULUS |
| FR-16 positif | Satu pengembalian uang dibuat dan pesanan tetap batal | LULUS |
| FR-16 negatif | Tidak ada pengembalian uang yang dibuat | LULUS |
| FR-16 batas | Uang dikembalikan tepat satu kali | LULUS |
| FR-17 positif | Pesanan menjadi batal sendiri | LULUS |
| FR-17 negatif | Pesanan tetap lunas | LULUS |
| FR-17 batas | Pesanan batal saat batas memesannya lewat, tidak menunggu 24 jam | LULUS |
| NFR-1 positif | Daftar kue tampil dalam 3 detik | BELUM DIUJI |
| NFR-1 negatif | Kue lain tetap tampil, dan yang gagal memakai kotak polos | BELUM DIUJI |
| NFR-1 batas | 24 kue pertama tetap tampil dalam 3 detik | BARU SEBAGIAN |
| NFR-2 positif | Isi pesanan dan alamat kirim terlihat | LULUS |
| NFR-2 negatif | Ditolak backend, dan jatahnya tidak berubah | LULUS |
| NFR-2 batas | Diminta masuk lagi | LULUS |
| NFR-3 positif | Semua melihat daftar kue dalam 3 detik | BARU SEBAGIAN |
| NFR-3 negatif | Semua ditolak tanpa uang ditarik | LULUS |
| NFR-3 batas | Tepat 20 pesanan lunas | LULUS |
| NFR-4 positif | Toko hidup lagi dalam 4 jam | BARU SEBAGIAN |
| NFR-4 negatif | Penjual dikabari bahwa cadangannya rusak | LULUS |
| NFR-4 batas | Yang hilang paling banyak satu hari, dan pembayarannya dicocokkan lagi | LULUS |
| NFR-5 positif | Minimal 4 orang berhasil tanpa bertanya | BELUM DIUJI |
| NFR-5 negatif | Tanggalnya tidak bisa ditekan dan tertulis penuh | BELUM DIUJI |
| NFR-5 batas | Belum tercapai, dan satu perbaikan dipilih sebelum mencoba lagi | BELUM DIUJI |
| NFR-6 positif | Batasnya tertulis dan dihitung dalam WIB | LULUS |
| NFR-6 negatif | Ditolak karena backend memakai jam toko | LULUS |
| NFR-6 batas | Ditolak karena di toko harinya sudah berganti | LULUS |

## Kejadian yang dimainkan

| Yang diuji | Harus terjadi | Hasil |
|---|---|---|
| jatah-terakhir | Satu lunas, satu tidak ditagih dan ditawari tanggal lain | LULUS |
| bayar-dua-kali | Uang ditarik sekali | LULUS |
| tanggal-mepet | Tidak ada uang ditarik, dan tanggal terdekat ditampilkan | LULUS |
| pesanan-orang-lain | "Pesanan tidak ditemukan" | LULUS |
| kabar-bayar-palsu | Pesanan tetap belum lunas | LULUS |

## Pengaman

| Yang diuji | Harus terjadi | Hasil |
|---|---|---|
| akses-milik-sendiri | Budi membuka, membayar, memindahkan, dan membatalkan pesanan Ani; semuanya "Pesanan tidak ditemukan" | LULUS |
| peran-dicek | Panggil setiap pintu penjual sebagai tamu dan pembeli; semuanya ditolak | LULUS |
| harga-dari-server | Kirim harga Rp1; total tetap dari database | LULUS |
| login-dibatasi | Kirim enam password salah lalu yang benar; tetap ditahan | LULUS |
| password-di-hash | Dua password sama menghasilkan hash berbeda, dan isinya diawali `$argon2id$` | LULUS |
| sesi-aman | Salin cookie, keluar, pakai lagi; ditolak | LULUS |
| isian-dicek | Tulis potongan kode di permintaan khusus; di halaman penjual muncul sebagai tulisan biasa | BARU SEBAGIAN |
| unggahan-dibatasi | Unggah file teks bernama kue.jpg; ditolak | LULUS |
| kabar-pembayaran-asli | Kirim kabar tanpa tanda tangan, jumlah berbeda, dan yang sama dua kali | LULUS |
| rahasia-di-luar-kode | Jalankan pengecek rancangan sebelum mengunggah kode; tidak ada kunci ditemukan | LULUS |
| data-pribadi-seperlunya | Hapus akun latihan; nama, email, dan telepon tidak ditemukan lagi, angka pesanannya tetap | LULUS |
| catatan-kejadian | Ubah batas hari Sabtu; catatannya menyebut siapa, kapan, dari berapa ke berapa | LULUS |
| cadangan-diuji | Pulihkan ke database kosong setiap bulan, hitung pesanannya | BARU SEBAGIAN |
| paket-dicek | Pasang ulang dari nol dengan `npm ci`; `npm audit` tidak menemukan celah tinggi | BARU SEBAGIAN |
| https-dan-header | Kirim `POST /pesanan` dari situs lain; ditolak | BARU SEBAGIAN |
| pesan-error-netral | Paksa error; layar tidak menyebut nama tabel, letak file, atau versi | LULUS |
