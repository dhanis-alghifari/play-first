# Design system untuk aplikasi apa saja

Baca ini kalau pengguna ingin membuat design system, membuat tampilan, atau merapikan tampilan, dan aplikasinya bukan toko: booking, aplikasi kantor, halaman perkenalan, kelas, atau alat kecil untuk diri sendiri. Toko yang sedang mengikuti sepuluh tahap tetap memakai [3-design-system.md](3-design-system.md).

Tujuannya satu kebiasaan: **sebelum membuat halaman apa pun, design system-nya sudah ada, dan halaman itu disusun dari sana.**

## 1. Lihat dulu keadaannya

| Keadaan | Mulai dari |
|---|---|
| Belum ada halaman sama sekali | Langkah 2 |
| Sudah ada halaman, belum ada `rancangan/tokens.json` | Hitung dulu, lalu langkah 2 |
| `rancangan/tokens.json` sudah ada | Langkah 5. Jangan memilih ulang gaya |
| Sudah memakai pustaka komponen, misalnya shadcn/ui atau Material UI | Pustakanya tetap dipakai. tokens.json mengisi warnanya, dan tabel Komponen mencatat komponen mana yang dipakai |

Untuk aplikasi yang sudah ada:
```sh
node <folder skill>/scripts/gaya.mjs <folder proyek> hitung <folder tampilan>
```
Perintah ini hanya membaca. Ceritakan hasilnya dalam satu kalimat, misalnya "sekarang ada 14 warna, dan 6 di antaranya hampir sama". Itu alasan yang paling mudah dipahami.

## 2. Mainkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> gaya
```
Tidak perlu `play/toko.json`. Minta pengguna membuka `play/gaya/index.html`. Mereka memilih jenis aplikasinya, melihat permintaan "ganti ke hijau" yang meninggalkan tiga layar, memilih gaya sendiri, dan mencoba tiga kebiasaan. Di akhir mereka menekan **Salin keputusan saya** (**Copy my decisions**) dan menempelkannya di chat. Tunggu hasilnya.

Kalau pengguna tidak mau bermain, tanyakan warna utamanya saja. Sisanya kamu isi dengan `ikut saran`: huruf Bersih, sudut Lembut, jarak Lega.

## 3. Catat, lalu buat berkasnya
Tempel barisnya ke `## Keputusan` di SPEC.md. Kalau SPEC.md belum ada, buat dengan judul nama aplikasinya dan bagian itu saja. Lalu:
```sh
node <folder skill>/scripts/gaya.mjs <folder proyek> mulai
```
Hasilnya `rancangan/tokens.json` dan `rancangan/design-system.md`. File yang sudah ada tidak ditimpa. Sesuaikan tabel Komponen dengan aplikasinya: hapus yang jelas tidak dipakai, dan jangan menambah yang belum dibutuhkan.

## 4. Sambungkan ke aplikasinya

| Aplikasinya memakai | Perintah |
|---|---|
| HTML dan CSS biasa, atau belum ada | `gaya.mjs <folder proyek> lembar <folder tampilan>` |
| Tailwind CSS versi 4 | `gaya.mjs <folder proyek> tulis <folder tampilan>/token.css --tailwind` |
| React, Vue, dan lainnya tanpa Tailwind | `gaya.mjs <folder proyek> tulis <folder tampilan>/token.css` |

- `lembar` membuat `token.css`, `komponen.css`, dan `komponen.html`: tiga belas komponen dengan semua keadaannya. Minta pengguna membuka `komponen.html`, karena di situ gayanya terlihat pada komponen sungguhan.
- Dengan `--tailwind`, namanya menjadi kelas: `bg-utama`, `text-isi`, `p-sedang`, `rounded-tombol`. Muat `token.css` setelah `@import "tailwindcss"`. Warna bawaan Tailwind sengaja dimatikan, jadi `bg-blue-500` tidak menghasilkan apa-apa. Tailwind versi 3 belum didukung.
- Selain cara `lembar`, buat sendiri satu halaman lembar komponen dengan komponen asli aplikasinya, sesuai tabel.

## 5. Pasang kebiasaannya
Isi `<folder skill>/assets/proyek/tampilan.md` adalah aturan untuk AI. Aturan itu membuat permintaan berikutnya, dari siapa pun, tetap mulai dari design system.
- CLAUDE.md belum ada: buat dari isi file itu.
- CLAUDE.md sudah ada: tunjukkan bagian yang mau ditambahkan, tanya dulu, lalu tambahkan. Aturan lama tidak diubah.

## 6. Buat halamannya
Untuk setiap halaman, sebutkan dulu ke pengguna dalam dua kalimat: komponen mana yang dipakai, dan mana yang baru. Yang baru masuk ke `rancangan/design-system.md` dan lembar komponen **sebelum** dipakai. Setelah itu:
```sh
node <folder skill>/scripts/gaya.mjs <folder proyek> cek <folder tampilan>
```
Kalau DITOLAK, perbaiki halamannya. Mengubah tokens.json hanya kalau pengguna memang ingin gayanya berubah.

Design system tidak menentukan isi halaman. Kalau belum jelas siapa yang memakai halamannya dan untuk apa, tanyakan itu dulu, satu pertanyaan saja.

## Merapikan aplikasi yang sudah jadi
Jangan sekaligus, dan jangan mengubah tata letaknya di saat yang sama.
1. Pilih satu halaman yang paling sering dibuka.
2. Ganti nilai yang diketik sendiri dengan nama yang paling dekat, lalu tunjukkan sebelum dan sesudahnya.
3. Jalankan `cek` untuk foldernya. Sebutkan berapa yang tersisa, lalu tawarkan halaman berikutnya.

Warna yang hampir sama digabung. Warna yang punya arti berbeda, misalnya merah untuk gagal dan merah merek, tetap dipisah. Kalau ragu, tanyakan.

## Batasnya
`cek` membaca nilai yang tertulis di kode. Ia tidak menilai apakah halamannya enak dilihat, dan tidak tahu kalau ada dua komponen kembar yang memakai warna yang benar. Itu tetap diperiksa dengan membuka lembar komponen dan halamannya. Untuk mencoba dengan orang, ikuti cara tanpa halaman di [uji-orang.md](uji-orang.md).

## Selesai kalau
`cek` menjawab COCOK, aturannya sudah ada di CLAUDE.md, dan pengguna bisa menjawab: "Kalau besok saya membuat halaman baru, apa yang saya lakukan pertama kali?"
