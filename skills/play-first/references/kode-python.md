# Python

Pakai petunjuk tipe di setiap fungsi, dan periksa dengan mypy atau pyright di perintah tes.

## Kerangka
- `fastapi`: `app/routers/` berisi pintu yang tipis, satu file per fitur. Aturannya di `app/fitur/`. Yang dipakai banyak pintu, misalnya siapa yang sedang masuk, ada di `app/dependencies.py`.
- `django`: satu app untuk satu fitur (`startapp`). `views.py` tipis, aturannya di `aturan.py`, bukan di view, form, atau signal. Halaman admin bawaannya cocok untuk aplikasi yang banyak mengolah data.

Ikuti folder bawaan kerangkanya. Jangan membuat lapisan repository di atas ORM Django.

## Yang sering salah
- Python tidak menjaga batas antarfitur. Nama berawalan `_` hanya kesepakatan.
- `__init__.py` milik fitur hanya membuka yang dipakai fitur lain. Import melingkar berarti dua fitur perlu satu tempat bersama, atau sebenarnya satu fitur.
- Fungsi `async` yang memanggil database biasa menahan semua permintaan lain. Pakai driver async, atau tulis `def` biasa.
- Di Django, `select_related` dan `prefetch_related` mencegah query di dalam perulangan. Dua orang yang berebut dijaga dengan `select_for_update` di dalam `transaction.atomic`, atau batasan di database.
- Uang memakai bilangan bulat atau `Decimal`, bukan `float`.

Alat resmi untuk proyek besar: import-linter.
