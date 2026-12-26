# Membangun satu langkah setiap kali

Mulai setelah rancangannya DITERIMA **dan** pengguna setuju. Tujuannya: pengguna mencoba sesuatu yang nyata secepat mungkin, dan selalu tahu satu hal berikutnya.

## 1. Bagi menjadi langkah
Tulis `rancangan/langkah.md` dari "Urutan membangun" di PLAN.md:

```markdown
| Langkah | Kebutuhan | Cara mencoba | Keadaan | Kata pengguna |
|---|---|---|---|---|
| Melihat jam yang kosong | - | Buka halaman utama di HP, cari hari Sabtu | belum | - |
| Daftar dan masuk | FR-3 | Daftar dengan email karangan, keluar, lalu masuk lagi | belum | - |
| Memesan satu jam | FR-1, NFR-3 | Pesan jam 10 hari Sabtu, lalu coba pesan jam yang sama sekali lagi | belum | - |
```
- Teknologinya mengikuti rancangan proyek ini. Cara kerja di bawah sama untuk web, aplikasi HP, dan bahasa apa pun.
- Langkah pertama adalah tampilan yang bisa dibuka, dengan data karangan. Kebutuhannya boleh `-`.
- Namanya dari sisi pengguna. "Menyiapkan database" bukan langkah, itu bagian dari langkah yang membutuhkannya.
- Paling banyak tiga FR per langkah. Setiap FR ada di tepat satu langkah.
- NFR yang hanya bisa dibuktikan orang sungguhan tidak dimasukkan ke langkah. Sebutkan setelah semua langkah selesai.
- "Cara mencoba" adalah hal yang ditekan atau diketik, termasuk satu percobaan yang harus ditolak.

Tunjukkan nama langkahnya saja, lalu mulai. Tidak perlu persetujuan kedua, kecuali untuk paket yang mau dipasang.

## 2. Kerjakan satu langkah
```sh
node <folder skill>/scripts/lanjut.mjs <folder proyek> catat 2 dikerjakan
```
1. Bangun hanya langkah itu, sesuai [membangun.md](membangun.md).
2. Jalankan tesnya, lalu `hasil-uji.mjs`. Jalankan juga pemeriksa susunan, design system, dan query.
3. Buka sendiri aplikasinya, di browser atau emulator, dan lakukan "Cara mencoba". Perbaiki dulu yang salah.
4. Jalankan `catat 2 siap`. Skrip menolak kalau ada kasus yang belum LULUS.

## 3. Pengguna mencoba
Nyalakan aplikasinya untuk pengguna. Balasannya cukup empat baris:
- apa yang sekarang bisa dilakukan
- cara membukanya, misalnya alamat `http://localhost:3000`
- "Cara mencoba", satu per satu
- "Ceritakan hasilnya, termasuk yang terasa aneh."

Jangan menunjukkan daftar file, nama tes, atau kode kecuali diminta.

- **Cocok:** `catat 2 selesai "<kata pengguna>"`, lalu sebutkan langkah berikutnya. Jangan mengarang kata pengguna.
- **Ada yang aneh:** `catat 2 dikerjakan`, perbaiki, lalu minta mencoba lagi.
- **Ada ide baru:** tulis di SPEC.md dan sebagai langkah baru di bawah. Jangan menyela langkah yang terbuka, kecuali pengguna memintanya.

## Melanjutkan di hari lain
Pengguna cukup mengetik `/play-first`. Jalankan `lanjut.mjs <folder proyek>`, tunjukkan bagian atasnya apa adanya dalam bahasa pengguna, lalu kerjakan satu hal di baris "Berikutnya".
