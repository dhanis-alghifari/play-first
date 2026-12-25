## Susunan kode
Berlaku untuk setiap file kode, baru maupun yang diubah.
1. **Tempatnya sudah ditentukan.** Folder dan arah panggilan mengikuti `rancangan/struktur-kode.md`. Pintu dan tampilan tidak memanggil database langsung, dan satu fitur memakai fitur lain hanya lewat muka-nya.
2. **SOLID.** Satu file mengurus satu hal, dan bisa dijelaskan dalam satu kalimat. Aturan usaha menerima database, jam, dan layanan luar dari luar, jadi bisa dites sendiri.
3. **YAGNI.** Tulis hanya yang diminta SPEC.md. Jangan menyiapkan folder, pengaturan, atau lapisan untuk "nanti".
4. **KISS.** Pilih cara paling sederhana yang memenuhi kebutuhannya dan mudah dijelaskan ke pemilik.
5. **DRY.** Satu aturan usaha ditulis di satu tempat. Harga, batas jumlah, dan batas waktu tidak diulang. Kode yang hanya kebetulan mirip boleh tetap terpisah.
6. **JavaScript selalu TypeScript**, dengan `strict`, tanpa `any` dan `@ts-ignore`. Berlaku juga untuk halaman. File JavaScript lama tidak diubah tanpa bertanya.

Kalau bertabrakan, dahulukan KISS dan YAGNI, tetapi jangan pernah mengurangi pengaman. Perubahan bentuk database ditulis sebagai file migrasi, bisa diulang, dan tidak membuang data lama.

Sebelum bilang selesai, jalankan `susunan.mjs cek` dari skill play-first dan sebutkan hasilnya. Kalau GAGAL, pindahkan kodenya. Jangan melonggarkan petanya atau menambah pengecualian tanpa bertanya.
