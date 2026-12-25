# Belajar per tahap

Baca ini kalau pengguna meminta satu tahap, atau ingin belajar pelan-pelan dan memutuskan semuanya sendiri. Kalau tidak diminta, jalan utamanya tetap [Cepat jadi](jalur-cepat.md).

- **Satu tahap saja:** siapkan tahap itu, ikuti pola di bawah, lalu kembali ke pekerjaan sebelumnya. Baris `- jalur: ...` di SPEC.md tidak berubah.
- **Semuanya:** sebutkan dulu bahwa jalur ini jauh lebih panjang, terdiri dari sepuluh tahap dan semua kasus uji, dan boleh dicicil. Catat `- jalur: dipilih pengguna. Belajar pelan-pelan.` di SPEC.md, lalu mulai dari tahap 1.

## Sepuluh tahap
Baca panduan tahapnya tepat sebelum memulai tahap itu, jangan semuanya sekaligus.

| Tahap | Yang dimainkan | Panduan |
|---|---|---|
| 1 `kebutuhan` | Satu hari di toko, lalu memilah kebutuhan dan memberi ukuran | [1-kebutuhan.md](1-kebutuhan.md) |
| 2 `tampilan` | Belanja di dua toko, lalu memeriksa semua halaman dari kebutuhan sendiri | [2-tampilan.md](2-tampilan.md) |
| 3 `design-system` | Ganti satu warna, lalu melengkapi keadaan komponen. Figma hanya kalau mau | [3-design-system.md](3-design-system.md) |
| 4 `database` | Rebutan stok dan bayar dua kali, lalu membongkar nota menjadi catatan dan petanya | [4-database.md](4-database.md) |
| 5 `backend` | Menjadi orang iseng di toko sendiri, lalu menentukan siapa boleh apa | [5-backend.md](5-backend.md) dan [keamanan.md](keamanan.md) |
| 6 `frontend` | Keranjang yang hilang dan layar yang bilang berhasil terlalu cepat, lalu menyambungkan halaman ke backend | [6-frontend.md](6-frontend.md) |
| 7 `sistem` | Hari promo dan layanan yang mati | [7-sistem.md](7-sistem.md) |
| 8 `tech-stack` | Tiga paket melewati satu tahun yang sama | [8-tech-stack.md](8-tech-stack.md) |
| 9 `kode` | Mengubah ongkir dan mengawasi AI | [9-kode.md](9-kode.md) |
| 10 `infra` | Hari peluncuran yang tidak beruntung | [10-infra.md](10-infra.md) |

Kebutuhan sengaja sebelum tampilan: halaman yang didesain berasal dari kebutuhan yang sudah dipilah dan punya ukuran.

Frontend sengaja setelah backend: halaman baru bisa disambungkan kalau pintunya sudah ada.

Tech stack sengaja setelah database dan sistem: pilih alat setelah tahu kebutuhannya.

Tahap tambahan, setelah tahap 5:

| Tahap | Yang dimainkan | Panduan |
|---|---|---|
| 11 `operasional` | Satu hari kerja di kios: satu akun bertiga, stok diketik ulang, internet mati | [11-operasional.md](11-operasional.md) |
| 12 `asisten` | AI yang menjawab chat dan bekerja terjadwal: menebak, dibujuk, memegang uang, gagal diam-diam | [12-asisten.md](12-asisten.md) |

## Uji semua kebutuhan
Setelah tahap yang dipilih pengguna selesai, dan sebelum membangun: setiap FR dan NFR diberi tiga kasus, yaitu positif, negatif, dan batas (edge case), lalu semuanya dimainkan. Ikuti [uji.md](uji.md). Rancangan tanpa ini belum DITERIMA. Di jalur cepat kasusnya tetap ditulis, tetapi tidak harus dimainkan.

## Uji desain dengan orang
Setelah tahap 2 dan 3, tawarkan toko yang bisa diklik untuk dicoba orang lain tanpa dibantu. Ikuti [uji-orang.md](uji-orang.md). Boleh menyusul kalau orangnya belum ada, tetapi tulis "belum diuji". Jangan mengarang hasil orang.

## Pola setiap tahap
1. **Cerita.** Satu kalimat tentang apa yang akan dimainkan dan kenapa. Tanya hanya yang belum terjawab.
2. **Mainkan.** Siapkan halamannya:
   ```sh
   node <folder skill>/scripts/siapkan.mjs <folder proyek> <tahap>
   ```
   Skrip ini membaca `play/toko.json`, menyalin mesin permainan, dan menulis `play/peta.html` berisi semua tahap. Jangan membuat mesin sendiri dan jangan mengubah index.html. Minta pengguna membuka `play/peta.html`, bermain sampai selesai (tahap 1 sampai 5 punya dua bagian), mengisi satu kalimat dengan kata sendiri, menekan **Salin keputusan saya** (**Copy my decisions**), lalu menempelkannya di chat. Tunggu hasilnya; jangan menebak.
3. **Putuskan.** Salin baris keputusannya ke SPEC.md apa adanya.
4. **Pahami.** Jawab pertanyaan dengan perumpamaan dari kejadian yang baru dimainkan.
5. **Ceritakan balik.** Baca "Kata saya sendiri". Kalau sudah tepat, bilang bagian mana yang tepat. Kalau ada yang keliru, betulkan satu hal saja dengan contoh dari permainan. Jangan memberi nilai. Kalau pengguna melewatinya, boleh.
6. **Catat dan cek.** Tulis dokumen tahap itu, tambahkan ke BELAJAR.md, jalankan pengecek, lalu tawarkan tahap berikutnya atau berhenti dulu.

Cara menulis dokumennya ada di [menyusun.md](menyusun.md). Untuk menambah kejadian sendiri, baca [menulis-model.md](menulis-model.md).
