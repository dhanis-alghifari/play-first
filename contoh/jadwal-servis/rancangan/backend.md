# Backend

Layar hanya meminta. Backend yang memutuskan. Pintu yang tidak ada di daftar ini berarti tertutup.

## Pintu backend

| Pintu | Siapa yang boleh | Yang dicek | Kalau ditolak |
|---|---|---|---|
| `GET /jam-kosong` | Semua orang | Hari ini sampai 14 hari ke depan; hanya "kosong" atau "penuh", tanpa nama pelanggan | Daftar kosong |
| `POST /akun` | Tamu | Bentuk email, password minimal 12 huruf, dibatasi per jaringan; perannya selalu pelanggan | Pesan yang sama, baik email sudah terdaftar atau belum |
| `POST /sesi` | Tamu | 5 kali salah ditahan 15 menit, per akun dan per jaringan | "Email atau password salah" |
| `DELETE /sesi` | Yang sedang masuk | Sesi dihapus di database | Tetap dianggap sudah keluar |
| `POST /lupa-password` | Tamu | Dibatasi per akun dan per jaringan | Pesan yang sama, baik email terdaftar atau tidak |
| `POST /password-baru` | Pemegang tautan | Berlaku 30 menit dan sekali pakai; sesi lama ditutup | "Tautan sudah tidak berlaku" |
| `GET /jadwal` | Pelanggan, teknisi, admin | Pelanggan dan teknisi hanya melihat miliknya, 25 per halaman | Daftar kosong |
| `POST /jadwal` | Pelanggan | Jamnya masih kosong, teknisinya belum 4 rumah, alamat paling panjang 300 huruf, kode isian dari layar | Jam terdekat yang kosong ditampilkan |
| `GET /jadwal/{id}` | Pelanggannya, teknisinya, admin | Pemiliknya, setiap kali dibuka | "Jadwal tidak ditemukan" |
| `POST /jadwal/{id}/batal` | Pelanggannya, admin | Belum selesai, dan masih 3 jam atau lebih sebelum mulai | "Hubungi admin untuk membatalkan" |
| `POST /jadwal/{id}/foto` | Teknisinya | JPG, PNG, atau WebP sampai 10 MB, jenis dibaca dari isi file | "File ini bukan foto" |
| `POST /jadwal/{id}/selesai` | Teknisinya | Minimal satu foto sudah tersimpan | "Unggah fotonya dulu" |
| `PATCH /jadwal/{id}/teknisi` | Admin | Jam teknisi barunya kosong, belum 4 rumah, alasan diisi | Teknisi lama tetap |
| `GET /laporan` | Admin | Paling banyak 12 bulan | Daftar kosong |
| `GET /sehat` | Pemantau | Hanya "hidup" atau "mati" | Tidak menyebut isi server |
