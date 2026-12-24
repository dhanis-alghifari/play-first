# Uji kebutuhan: positif, negatif, dan batas

Tujuan: setiap kebutuhan punya bukti, dan pengguna sudah melihat ketiga jenisnya sebelum aplikasinya dibangun. Lakukan setelah semua tahap yang dipilih pengguna selesai. Boleh juga lebih awal kalau pengguna mau. Di jalur "Cepat jadi", kasusnya ditulis tetapi tidak harus dimainkan.

| Jenis | Yang dibuktikan | Contoh untuk "tukar paling lambat 7 hari" |
|---|---|---|
| `positif` | Jalan yang biasa berhasil | Hari ke-3, diterima |
| `negatif` | Yang tidak boleh ditolak dengan jelas, dan tidak ada yang rusak | Hari ke-10, ditolak dengan alasan |
| `batas` | Tepat di garisnya (edge case) | Tepat hari ke-7, masih diterima |

## Tulis: rancangan/uji.md
```markdown
## Kasus

| Kebutuhan | Jenis | Keadaan | Yang dilakukan | Harus terjadi | Tidak boleh terjadi |
|---|---|---|---|---|---|
| FR-14 | positif | Baju diterima 3 hari lalu | Minta tukar ukuran | Permintaan tercatat dan penjual dikabari | Pembeli harus mengirim pesan lewat Instagram |
| FR-14 | negatif | Baju diterima 8 hari lalu | Minta tukar ukuran | Ditolak dengan alasan batas 7 hari | Tombolnya diam tanpa penjelasan |
| FR-14 | batas | Baju diterima tepat 7 hari lalu | Minta tukar ukuran | Masih diterima karena belum lewat 7 hari | Ditolak padahal masih hari ketujuh |
```
- Setiap FR **dan** setiap NFR punya tepat tiga baris. Kalau satu kebutuhan butuh lebih, biasanya isinya dua hal, jadi pecah kebutuhannya.
- Ambil angkanya dari SPEC.md dan keputusan pengguna. Kalau batasnya belum diputuskan, tanya dulu. Jangan mengarang batas.
- "Harus terjadi" menyebut apa yang terlihat atau berubah. "Berhasil" dan "ditolak" saja akan ditolak pengecek.
- "Tidak boleh terjadi" adalah kesalahan yang masuk akal, bukan yang konyol, karena pengguna akan menebak di antara keduanya.
- Bahasa sehari-hari, satu kalimat pendek per kotak, dan data karangan.

### Mencari kasus batas
Pakai yang paling mungkin menyakiti toko: tepat di angka batas, stok tinggal satu, daftar kosong, ditekan dua kali, dua orang bersamaan, kabar datang terlambat atau berulang, internet putus di tengah, atau hak akses yang baru dicabut.

### Untuk nonfungsional
| Kebutuhan | Positif | Negatif | Batas |
|---|---|---|---|
| Cepat | Terbuka dalam 3 detik di HP dengan 4G | Satu foto gagal, yang lain tetap tampil | 5.000 barang, tetap 3 detik |
| Aman | Yang berhak bisa membuka | Yang tidak berhak ditolak backend | Hak baru dicabut, layar masih terbuka |
| Bisa pulih | Cadangan dipulihkan dalam 4 jam | File cadangan rusak ketahuan | Server hilang tepat sebelum cadangan berikutnya |

## Mainkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> uji
```
Minta pengguna membuka `play/uji/index.html`, atau **Uji semua kebutuhan** di peta. Isinya perkenalan tiga jenis kasus, papan cakupan, lalu setiap kasus dimainkan dengan menebak hasil yang benar. Boleh dicicil. Di akhir, pengguna menekan **Salin hasil uji** (**Copy the test result**) dan menempelkannya di chat.

Lalu:
1. Tempel baris `- uji-...` apa adanya ke bagian `## Sudah dimainkan` di `rancangan/uji.md`. Jangan membuat baris ini sendiri. Kodenya berubah kalau kasusnya diubah, dan hanya kasus itu yang harus dimainkan lagi.
2. "Perlu dijelaskan lagi": pilih paling banyak tiga, lalu jelaskan dengan contoh dari tokonya. Ini bukan nilai.
3. "Saya mau hasil yang lain" dan "Catatan dari saya": bahas satu per satu. Kalau pengguna memang mau berbeda, ubah SPEC.md dulu, lalu kasusnya. Aturan wajib tetap tidak bisa dimatikan.

Kalau pengguna memakai halaman bahasa Inggris dan `uji.md` berbahasa Indonesia, tulis juga `rancangan/uji.en.md`: baris `- FR-1: ...` dan tabel yang sama dalam bahasa Inggris. Judul kolom dan jenisnya tetap.

## Setelah aplikasinya dibangun
Halaman ini menguji rancangan, bukan aplikasi. Setiap baris menjadi tes di aplikasi yang asli (caranya di [membangun.md](membangun.md)), dengan nama yang menyebut nomor dan jenisnya, misalnya `FR-14 batas: tepat hari ke-7 masih diterima`. Kasus yang perlu orang, misalnya lima orang baru mencoba belanja, dicatat sebagai uji manual dengan tanggal dan hasilnya.
