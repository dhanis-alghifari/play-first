# Jalur "Cepat jadi"

Ini jalan utama `/play-first`. Langsung dipakai tanpa menawarkan pilihan jalur.

Tujuan: rancangan yang siap dibangun dengan satu kali bermain dan satu kali menyalin. Yang dihemat adalah waktu pengguna, bukan keamanannya. Halaman ini untuk toko barang, baik yang punya stok maupun yang membuat barangnya setelah dipesan. Aplikasi lain ikuti [jalur-aplikasi.md](jalur-aplikasi.md).

## 1. Cerita, paling banyak dua pertanyaan
Tanya hanya yang belum terjawab, satu per giliran, dan selalu boleh dijawab "sarankan saja":
1. Apa yang dijual, dan nama tokonya?
2. Suasananya mau seperti apa: tenang, hangat, atau ceria? Kamu yang menerjemahkannya menjadi satu warna di `play/toko.json`. Warnanya harus cukup gelap untuk tulisan putih.

Kalau barangnya dibuat setelah dipesan, misalnya kue atau katering, isi juga `pesanDulu` sesuai [pesan-dulu.md](pesan-dulu.md). Dua angkanya boleh ditanyakan di luar batas dua pertanyaan tadi.

## 2. Main sekali
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> cepat
```
Minta pengguna membuka `play/cepat/index.html`, memainkan lima kejadian, menekan **Salin keputusan saya** (**Copy my decisions**), lalu menempelkannya di chat. Tunggu hasilnya.

## 3. Kamu yang melengkapi
Kerjakan tanpa bertanya lagi:
1. Tempel semua barisnya ke `## Keputusan` di SPEC.md, termasuk baris `- jalur: ...`. Baris itu yang memberi tahu pengecek jalur mana yang dipakai.
2. Minta saran untuk keputusan lain, lalu tempel keluarannya apa adanya di bawahnya:
   ```sh
   node <folder skill>/scripts/siapkan.mjs <folder proyek> saran
   ```
   Yang sudah ada di SPEC.md tidak ditulis lagi. Kalau cerita pengguna jelas berbeda dari sarannya, ikuti ceritanya dan tulis `dipilih pengguna`. Kalau pengguna tidak menyebutnya, jangan pernah menulis `dipilih pengguna`.
3. Tulis `## Cerita toko`, FR dari kartu `pilah-...` yang "Wajib sekarang", dan NFR dari baris `nfr-...`, lengkap dengan ukurannya.
4. Tulis PLAN.md (Desain database, Peta kebutuhan, Urutan membangun), `schema.sql`, `rancangan/backend.md`, dan `rancangan/keamanan.md` berisi enam belas pengaman. Ikuti [menyusun.md](menyusun.md), [4-database.md](4-database.md), [5-backend.md](5-backend.md), dan [keamanan.md](keamanan.md), tetapi lewati bagian bermainnya.
5. Tulis tiga kasus untuk setiap FR dan NFR di `rancangan/uji.md` sesuai [uji.md](uji.md). Pengguna tidak harus memainkannya. Jangan mengisi `## Sudah dimainkan`.
6. Tulis `rancangan/struktur-kode.md` dengan `susunan.mjs <folder proyek> mulai --fitur ...` sesuai [kode-umum.md](kode-umum.md). Bahasa dan ukurannya kamu yang memilih, jangan ditanyakan.
7. Salin aturan untuk AI: `siapkan.mjs <folder proyek> aturan-ai`.
8. Jalankan `check-rancangan.mjs <folder proyek>` dan perbaiki sampai DITERIMA.

## 4. Tunjukkan satu layar
- Apa yang akan dibuat dulu, dan apa yang ditunda.
- **Paling banyak lima** keputusan "ikut saran" yang paling mungkin ingin diganti, masing-masing satu kalimat. Biasanya: batas tukar barang (untuk toko pesan dulu: hitungan jatah dan jam batasnya), apa yang terjadi kalau uang masuk setelah pesanan batal, paket teknologi dan bahasanya, barang yang dihapus, dan warna.
- Yang belum terbukti: kasus ujinya belum dimainkan, dan desainnya belum diuji orang.

Lalu tanya satu hal: setuju mulai membangun, atau ada yang mau diganti? Kalau pengguna ingin tahu alasan sebuah keputusan, tawarkan memainkan tahap keputusan itu saja, sesuai [per-tahap.md](per-tahap.md).

Design system belum ditulis di jalur ini. Saat membangun, buat dari keputusannya dengan `gaya.mjs <folder proyek> mulai` sebelum membuat halaman pertama, sesuai [membangun.md](membangun.md).

Query juga belum diukur di jalur ini. Saat membangun, ukur sesuai [membangun.md](membangun.md) sebelum bilang selesai.

Saat membangun, setiap baris di `rancangan/uji.md` dan setiap kejadian menjadi tes. Pengguna belum memainkannya, jadi tunjukkan hasil tesnya sebelum bilang selesai.

## Pindah jalur
**Ke "Belajar pelan-pelan"**, kapan saja:
1. Ubah barisnya menjadi `- jalur: dipilih pengguna. Belajar pelan-pelan.`
2. Siapkan tahap yang diminta, atau mulai dari tahap 1. Lima kejadian tadi dilewati di halaman database dan backend, karena sudah diputuskan. Ini berlaku di browser yang sama.
3. Kalau pengguna memutuskan sesuatu yang tadinya `ikut saran`, **ganti** barisnya. Satu ID hanya punya satu baris.

**Ke "Cepat jadi"** dari tengah jalan: ubah barisnya menjadi `- jalur: dipilih pengguna. Cepat jadi.`, siapkan `cepat`, lalu lanjut dari langkah 2. Yang sudah diputuskan di tahap database dan backend tidak ditanyakan lagi.
