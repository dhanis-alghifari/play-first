# Bahasa lain

Untuk bahasa yang belum punya lembar sendiri, misalnya C#, Kotlin, Ruby, atau Elixir. Layani seperti biasa. Jangan membujuk pengguna pindah ke TypeScript.

## Susun dari sumber resmi
1. Buka dokumentasi resmi bahasa dan kerangkanya di web: susunan folder, cara menyimpan rahasia, dan cara menulis tes. Catat tautannya di `struktur-kode.md`. Jangan mengandalkan ingatan.
2. Jalankan `mulai --bahasa csharp --kerangka aspnet-core --fitur ...`. Bahasa yang belum dikenal ditambah `--ekor .xx`.
3. Isi tempat setiap peran di Peta folder. Folder bawaan kerangkanya didahulukan. `{fitur}` berarti nama fitur. Kalau kerangkanya menyatukan catatan dan query, seperti Rails, pakai peran `model`.
4. Tulis cara khas bahasanya untuk: menutup isi fitur dari fitur lain, uang tanpa pecahan, dua orang yang berebut, dan galat yang tidak boleh hilang.

## Periksa dengan jujur
`cek` tetap menemukan file tanpa tempat, query di pintu atau aturan, dan kode kembar. Ia **tidak** bisa membaca import bahasa ini, jadi hasil terbaiknya BARU SEBAGIAN, bukan LULUS.

Tutup sisanya dengan alat yang disebut `cek`, atau dengan tes kecil yang menolak pemanggilan antarfitur. Katakan ke pengguna apa yang belum terjaga.
