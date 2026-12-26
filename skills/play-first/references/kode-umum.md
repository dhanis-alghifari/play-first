# Susunan kode untuk aplikasi apa saja

Baca ini saat menulis `rancangan/struktur-kode.md`, dan sekali lagi sebelum kode pertama. Setelah itu buka **satu** lembar bahasa saja, yang disebut oleh perintah `kenali` atau `mulai`.

## 1. Pilih, tanpa bertanya
```sh
node <folder skill>/scripts/susunan.mjs <folder proyek> kenali
node <folder skill>/scripts/susunan.mjs <folder proyek> mulai --fitur akun,jadwal,laporan
```
- **Sudah ada kode:** ikuti bahasa dan foldernya. Tulis folder yang sebenarnya di Peta folder. Yang sudah telanjur melanggar masuk Pengecualian, bukan dirombak tanpa diminta.
- **Belum ada kode:** TypeScript, kecuali pengguna atau timnya meminta bahasa lain (`--bahasa`). Bahasa apa pun boleh, ikuti permintaannya. Kalau `paket` di SPEC.md "Satu aplikasi", tambahkan `--kerangka next`.
- Nama fitur diambil dari Peta kebutuhan PLAN.md, dengan kata milik pengguna. Bukan nama teknis seperti `service`.
- Ukuran dipilih skrip dari jumlah fitur dan ada tidaknya uang. Sebutkan ke pengguna dalam satu kalimat, bukan sebagai pertanyaan.

Lalu ganti setiap `(isi)` dengan file tempat aturannya. Setiap kejadian `khas-` wajib punya tempat.

## 2. Tulis kodenya
- **SOLID.** Satu file punya satu alasan untuk berubah. Aturan usaha menerima database, jam, dan layanan luar dari luar, jadi bisa dites tanpa semuanya. Cara baru ditambahkan di sampingnya, bukan dengan `if` yang makin panjang.
- **YAGNI.** Tulis hanya yang diminta FR, NFR, atau pengaman. Belum ada folder kosong, pengaturan cadangan, atau interface dengan satu isi. Pengecualiannya layanan luar, karena tes membutuhkan tiruannya.
- **KISS.** Pilih cara yang bisa dijelaskan ke pengguna dalam satu kalimat. Fungsi biasa dulu, baru kelas.
- **DRY.** Yang tidak boleh berulang adalah aturannya. Dua potong kode yang kebetulan mirip tetapi berubah karena alasan berbeda dibiarkan terpisah.

Kalau bertabrakan, dahulukan KISS dan YAGNI. Aturan wajib dan pengaman tidak pernah dikurangi atas nama keduanya.

JavaScript selalu ditulis dengan TypeScript, termasuk halamannya.

## 3. Periksa
```sh
node <folder skill>/scripts/susunan.mjs <folder proyek> cek
```
Jalankan setelah setiap langkah di "Urutan membangun". GAGAL berarti kodenya dipindahkan, bukan petanya dilonggarkan. PERLU DILIHAT hanya tanda: baca, putuskan, dan sebutkan alasannya.

Yang memang harus berbeda ditulis di `## Pengecualian`, tabel `| Tempat | Jenis | Alasan |`, dan diceritakan ke pengguna. Jenisnya satu dari `javascript`, `tipe`, `tempat`, `arah`, `database`, atau `web`.

Skrip ini membaca teks kode dan tidak bisa menilai apakah aturannya benar atau SOLID terpenuhi. Kalau proyeknya sudah besar, tambahkan alat resmi yang disebut di lembar bahasanya.
