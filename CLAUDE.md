# play-first

Skill untuk membantu pemula merancang toko online: sembilan tahap inti, ditambah dua tahap tambahan (kasir dan tim, asisten AI). Rancangannya ada di IDE.md.

- Jalankan tes: `node --test`
- Periksa contoh: `node skills/play-first/scripts/check-rancangan.mjs contoh/toko-baju-lengkap`
- Jangan mengubah tes supaya lulus. Perbaiki kodenya.
- Jangan commit tanpa izin pengguna.
- README.md berbahasa Inggris dengan kalimat pendek gaya ASD-STE100. README.id.md versi Indonesianya; ubah keduanya bersamaan.
- Setelah mengubah SPEC.md contoh, lengkapi `rancangan/uji.md` dan `rancangan/uji.en.md`: tiga kasus (positif, negatif, batas) untuk setiap FR dan NFR.
- Setelah mengubah mesin atau kejadian di assets, jalankan `siapkan.mjs contoh/toko-baju-lengkap semua` dan salin index.html dan bahasa.js ke contoh/toko-baju/play.
- Semua teks untuk pengguna memakai bahasa sehari-hari, tanpa SQL. Tombol kedua selalu "Kembali".
- Teks permainan ditulis dalam bahasa Indonesia, lalu diterjemahkan saat tampil oleh assets/bahasa.js. Kalau menambah atau mengubah teks, tambahkan juga bahasa Inggrisnya di sana. Gambar README ada di docs/id dan docs/en.
