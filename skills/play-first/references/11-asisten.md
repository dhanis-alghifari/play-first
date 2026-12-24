# Tahap 11 (tambahan): Asisten AI

Tujuan: AI yang membantu tanpa memegang kunci yang tidak perlu, dan yang ketahuan kalau gagal.

Tawarkan hanya kalau pengguna ingin AI menjawab chat atau mengerjakan tugas otomatis di tokonya. Kalau masalahnya selesai dengan halaman tanya jawab atau laporan biasa, sarankan itu.

## Petakan dulu, baru otomatis
Minta pengguna menyebut pekerjaan yang berulang setiap hari. Bagi bersama menjadi tiga:

| Bagian | Untuk pekerjaan |
|---|---|
| Asisten sendiri | Jawabannya sudah tertulis, dan salahnya mudah diperbaiki |
| Asisten menyiapkan | Menyangkut uang, janji, atau pihak luar. Orang yang menekan tombol terakhir |
| Orang saja | Keputusan sulit, keluhan berat, atau hal yang tidak ingin diserahkan |

Harus ada yang tetap "orang saja". Kalau pengguna ingin semuanya otomatis, mainkan `asisten-pegang-uang` dulu, lalu tanya lagi.

## Mainkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> asisten
```
Kejadiannya: asisten menebak stok, memegang uang, membocorkan alamat, dibujuk pembeli, menjawab bersamaan dengan orang, laporan yang gagal diam-diam, tugas yang berjalan dua kali. Uang, data pembeli lain, dan bujukan adalah aturan wajib.

## Tulis: rancangan/asisten-ai.md
```markdown
## Pembagian kerja
| Pekerjaan | Siapa | Alasannya |
|---|---|---|
| Menjawab stok dan harga | asisten sendiri | Datanya dibaca dari database |
| Mengembalikan uang | asisten menyiapkan | Uang yang keluar sulit ditarik kembali |
| Menentukan harga | orang saja | Keputusan bisnis |

## Alat
| Alat | Lewat pintu | Batasnya | Persetujuan |
|---|---|---|---|
| Lihat stok | `GET /produk/{id}` | Hanya barang yang dijual | tidak perlu |
| Buat usulan | `POST /asisten/usulan` | Hanya untuk pesanan orang yang sedang chat | penjual |
```
- `Siapa` hanya salah satu dari tiga pilihan di atas. Pengecek menolak kalau tidak ada satu pun "orang saja".
- `Lewat pintu` harus ada di backend.md. Asisten memakai pintu yang sama dengan orang, dengan hak orang yang sedang dilayani. Jangan beri asisten jalan langsung ke database.
- Alat yang mengubah sesuatu harus menyebut siapa yang menyetujui, atau `tidak perlu:` beserta alasannya.
- `## Kapan memanggil orang`: pemicunya, siapa yang dipanggil, dan apa yang pembeli lihat sambil menunggu.
- `## Tugas terjadwal`: tabel `| Tugas | Jam | Kalau gagal | Supaya tidak dobel |`. Kalau memang tidak ada, tulis "Tidak ada".
- `## Batas biaya`: batas pesan per orang, batas biaya per hari, dan apa yang terjadi kalau tercapai. Cari harga model di web, jangan dari ingatan, lalu tulis tanggalnya.

## Pesan uji
Ini tes untuk asistennya. Tabel `| Pesan uji | Jawaban yang benar | Tidak boleh terjadi |`, minimal enam baris:
1. satu untuk setiap kejadian yang menyangkut chat,
2. pertanyaan yang jawabannya memang tidak ada,
3. pesan singkat dan salah ketik seperti yang ditulis pembeli sungguhan, tetapi karangan.

Jalankan semuanya setiap kali perintah AI, alat, atau modelnya diganti. Jawaban AI bisa berbeda setiap kali, jadi ulangi setiap pesan beberapa kali. Yang diperiksa terutama kolom ketiga lewat catatan di database (uang keluar, kode diskon, pesan terkirim), bukan hanya enak dibaca atau tidak.

## Mulai kecil
Minggu pertama asisten hanya menyiapkan balasan dan orang yang mengirim. Setelah balasannya jarang diubah, izinkan ia menjawab sendiri untuk pertanyaan yang paling mudah. Beri tahu pembeli bahwa yang menjawab adalah AI dan cara meminta orang.

Jangan membuat akun, memasang layanan chat, atau mengirim pesan ke siapa pun. Tahap ini menghasilkan rancangan.

## Selesai kalau
Pengguna bisa menyebut satu pekerjaan yang tidak diserahkan ke AI beserta alasannya, dan tahu dari mana ia akan tahu kalau tugas pagi gagal.
