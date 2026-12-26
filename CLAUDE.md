# play-first

Skill yang membawa pemula dari ide aplikasi apa saja sampai aplikasinya dibangun satu langkah setiap kali. Ikuti aplikasi yang diinginkan pengguna, jangan memaksanya menjadi toko. Pintu masuknya satu, yaitu jalur "Cepat jadi". Sepuluh tahap dan dua tahap tambahan hanya dibuka kalau dibutuhkan. Jangan menambah pilihan di awal. Rancangannya ada di IDE.md.

- Jalankan tes: `node --test`
- Periksa contoh: `node skills/play-first/scripts/check-rancangan.mjs contoh/toko-baju-lengkap` (juga `contoh/toko-kue` dan `contoh/jadwal-servis`)
- Jangan mengubah tes supaya lulus. Perbaiki kodenya.
- Jangan commit tanpa izin pengguna.
- README.md berbahasa Inggris dengan kalimat pendek gaya ASD-STE100. README.id.md versi Indonesianya; ubah keduanya bersamaan. README hanya berisi yang dibutuhkan untuk mulai. Penjelasan lain masuk ke docs/en/guide.md dan docs/id/panduan.md, juga bersamaan.
- Setelah mengubah SPEC.md contoh, lengkapi `rancangan/uji.md` dan `rancangan/uji.en.md`: tiga kasus (positif, negatif, batas) untuk setiap FR dan NFR.
- Setelah mengubah mesin atau kejadian di assets, jalankan `siapkan.mjs contoh/toko-baju-lengkap semua` dan salin index.html dan bahasa.js ke contoh/toko-baju/play. Siapkan juga `cepat` dan `uji` di contoh/toko-kue.
- Aplikasi toko kue ada di contoh/toko-kue/backend dan contoh/toko-kue/layar. Setelah mengubahnya, jalankan `npm run tes` di backend (butuh PostgreSQL dan Chrome), lalu `hasil-uji.mjs` untuk memperbarui `rancangan/hasil-uji.md`. Kalau schema.sql berubah, tambahkan migrasi. Angka hasilnya juga tertulis di kedua README.
- Warna dan ukuran toko kue hanya diubah di `contoh/toko-kue/rancangan/tokens.json`. Setelah itu jalankan `gaya.mjs contoh/toko-kue tulis contoh/toko-kue/layar/token.css`, lalu `gaya.mjs contoh/toko-kue cek contoh/toko-kue/layar`. Komponen baru ditambahkan juga ke `rancangan/design-system.md` dan `layar/komponen.js`.
- Design system untuk aplikasi apa saja: permainannya assets/gaya.html, berkas awalnya scripts/gaya-awal.mjs dan assets/lembar. Setelah mengubah gaya.html atau bahasa.js, jalankan `siapkan.mjs contoh/jadwal-servis gaya`. Tabel Komponen di gaya-awal.mjs dan lembar komponen.html harus berisi daftar yang sama.
- Bagian "Tampilan selalu dari design system" di assets/proyek/CLAUDE.md harus sama dengan assets/proyek/tampilan.md, dan CLAUDE.md di ketiga contoh ikut diperbarui.
- Database dan query untuk aplikasi apa saja: kejadiannya assets/kejadian/data.js, pengeceknya scripts/query.mjs dan scripts/relasi.mjs. Setelah mengubah data.js, hapus `play/data/model.js` di contoh/jadwal-servis lalu jalankan `siapkan.mjs contoh/jadwal-servis data`. Setelah mengubah query atau schema.sql contoh, jalankan `query.mjs <contoh> ukur` (toko kue: tambahkan `--log contoh/toko-kue/backend/.latihan/query.log` setelah `npm run tes`).
- Aplikasi yang bukan toko: ceritanya play/aplikasi.json, kejadiannya assets/kejadian/pola.js, aman.js, dan aplikasi.js, kata dan cirinya alat-umum.js. Setelah mengubahnya, hapus `play/data/model.js` di contoh/jadwal-servis lalu jalankan `siapkan.mjs contoh/jadwal-servis` dengan `data`, `cepat`, dan `uji`. Kejadian baru dicoba dengan semua aplikasi di tests/bantuan/aplikasi.mjs, dan ID-nya ditambahkan ke KEJADIAN_UMUM di model.mjs.
- Bagian "Query selalu cepat" di assets/proyek/CLAUDE.md harus sama dengan assets/proyek/query.md, dan CLAUDE.md di ketiga contoh ikut diperbarui.
- Toko yang membuat barang setelah dipesan (`pesanDulu` di toko.json) disesuaikan di assets/kejadian/pesan-dulu. Kalau kalimat tentang stok di kejadian asli diubah, sesuaikan juga kata.json di sana.
- Semua teks untuk pengguna memakai bahasa sehari-hari, tanpa SQL. Tombol kedua selalu "Kembali".
- Teks permainan ditulis dalam bahasa Indonesia, lalu diterjemahkan saat tampil oleh assets/bahasa.js. Kalau menambah atau mengubah teks, tambahkan juga bahasa Inggrisnya di sana. Gambar README ada di docs/id dan docs/en.
- Susunan kode untuk aplikasi apa saja: aturannya scripts/susunan.mjs, peta folder dan pembaca import per bahasa di scripts/susunan-bahasa.mjs. Bahasa atau kerangka baru ditambahkan juga ke references/kode-<bahasa>.md (paling besar 1,5 KB), tautannya di SKILL.md, dan contoh benar serta salahnya di tests/bantuan/susunan.mjs. Bahasa tanpa lembar sendiri memakai kode-lain.md, dan `cek` tidak pernah menyebutnya LULUS.
- Bagian "Susunan kode" di assets/proyek/CLAUDE.md harus sama dengan assets/proyek/kode.md, dan CLAUDE.md di ketiga contoh ikut diperbarui.
- Kode aplikasi baru di contoh ditulis dengan TypeScript dan lulus `susunan.mjs <contoh> cek`. Skrip skill tetap .mjs supaya bisa dijalankan tanpa pemasangan.
- Melanjutkan proyek: scripts/lanjut.mjs, panduannya references/langkah.md. Skrip baru yang dijalankan langsung ditutup dengan `jalankan` dari scripts/galat.mjs. Bagian "Pesan yang mudah dipahami" dan "Satu langkah setiap kali" di assets/proyek/CLAUDE.md harus sama di ketiga contoh.
