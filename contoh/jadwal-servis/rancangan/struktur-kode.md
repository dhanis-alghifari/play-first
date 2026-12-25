# Struktur kode

- bahasa: typescript
- kerangka: fastify
- ukuran: sedang
- kode: backend

Ukurannya sedang karena ada 5 fitur. Naik ke besar kalau fiturnya 9 atau lebih, atau ada lebih dari satu tim.

## Peta folder

Fiturnya: akun, jadwal, pekerjaan, laporan, pengingat. `{fitur}` diganti nama fiturnya. Baris yang lebih atas didahulukan.

| Peran | Tempat | Isinya |
|---|---|---|
| mulai | `src/mulai.ts` | Menyalakan aplikasi dan menyambungkan semuanya |
| pintu | `src/fitur/{fitur}/pintu*.ts` | Menerima permintaan, memeriksa isian dan siapa yang boleh, lalu memanggil aturan |
| muka | `src/fitur/{fitur}/index.ts` | Satu-satunya yang boleh dipakai fitur lain |
| aturan | `src/fitur/{fitur}/aturan*.ts` | Aturan usaha, tanpa tahu soal web atau database |
| data | `src/fitur/{fitur}/data*.ts` | Membaca dan menyimpan ke database |
| data | `src/umum/database.ts` | Satu-satunya sambungan ke database |
| umum | `src/umum/` | Dipakai semua fitur, misalnya jam dan pesan salah |

Folder baru dibuat saat ada isinya, bukan disiapkan dari sekarang.

## Satu tempat untuk satu aturan

| Aturan | Tempatnya |
|---|---|
| Servis baru bisa ditandai selesai setelah fotonya ada (`khas-selesai-tanpa-foto`) | `src/fitur/pekerjaan/aturan.ts` |
| Satu teknisi paling banyak 4 rumah sehari (`khas-teknisi-penuh`) | `src/fitur/jadwal/aturan.ts` |
| Jam yang bertabrakan, dan batas 3 jam untuk membatalkan | `src/fitur/jadwal/aturan.ts` |
| Siapa boleh apa | `src/fitur/akun/aturan.ts` |
| Jam dan tanggal sekarang | `src/umum/jam.ts` |

## Arah panggilan

pintu → aturan → data

- Pintu tidak memanggil database langsung.
- Aturan tidak tahu soal web dan tidak berisi query.
- Fitur lain hanya boleh memakai yang dibuka lewat `muka`.

## Tes

1. **Tes aturan**: cepat, tanpa web.
2. **Tes kejadian**: setiap kejadian yang dimainkan dan setiap kasus di `uji.md`, dengan database sungguhan.
3. **Tes hak akses**: setiap pintu dipanggil oleh orang yang tidak berhak.
