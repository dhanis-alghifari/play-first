# PHP dengan Laravel

Pakai folder bawaan Laravel di semua ukuran. Laravel menemukan banyak file dari tempatnya, dan AI serta orang lain langsung mengenalinya.

## Susunan
- `app/Http/Controllers/` tipis: terima, panggil satu Action, jawab. Isian diperiksa di Form Request, bukan di controller.
- `app/Actions/<Fitur>/` berisi aturan, satu kelas untuk satu pekerjaan. Folder ini kesepakatan, bukan bawaan Laravel, jadi dibuat sendiri.
- `app/Policies/` menjawab siapa boleh apa. Buat dengan `make:policy`.
- `app/Jobs/` untuk pekerjaan belakang. Isinya memanggil Action yang sama.
- Folder lain, misalnya `Mail` dan `Notifications`, muncul sendiri lewat perintah `make:`.

Controller boleh membaca Model. Mengubah data dan memakai `DB` hanya di Action. Jangan membuat lapisan repository di atas Eloquent.

## Yang sering salah
- Aturan tersebar di observer dan event, jadi sulit dicari.
- `$request->all()` langsung disimpan. Pakai `validated()`.
- Query di dalam perulangan. Nyalakan `Model::preventLazyLoading()` di luar produksi.
- Dua orang yang berebut: `DB::transaction` saja belum cukup, tambahkan `lockForUpdate()` atau batasan di database.

Tulis `declare(strict_types=1);` dan tipe di setiap fungsi. JavaScript untuk tampilannya tetap TypeScript. Alat resmi untuk proyek besar: deptrac.
