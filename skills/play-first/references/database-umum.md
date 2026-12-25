# Database dan query cepat untuk aplikasi apa saja

Baca ini kalau pengguna merancang database, atau aplikasinya lambat, dan aplikasinya bukan toko: booking, aplikasi kantor, kelas, komunitas, atau alat kecil. Toko tetap memakai [4-database.md](4-database.md). Bagian 5 sampai 8 di sini berlaku untuk toko juga.

Tujuannya satu kebiasaan: **query yang belum diukur dengan data banyak belum selesai.**

Kalau aplikasinya tidak menyimpan apa pun dari pengunjung, misalnya halaman profil usaha, katakan bahwa ia belum butuh database. Itu jawaban yang benar.

## 1. Lihat dulu keadaannya

| Keadaan | Mulai dari |
|---|---|
| Belum ada database | Langkah 2 |
| Database sudah ada, dan pengguna mengeluh lambat | Langkah 6. Ukur dulu, jangan menebak |
| Database sudah ada, belum ada aturan query | Langkah 5, lalu 6 |

## 2. Mainkan
Tulis `play/aplikasi.json` dari ceritanya. Jangan menanyakan satu per satu yang bisa kamu simpulkan.
```json
{ "nama": "Servis Sejuk", "warna": "#17663f", "jenis": "jadwal",
  "kata": { "satu": "Sabtu pukul 10.00", "ambil": "Pesan jam ini", "namaInduk": "Cuci AC" } }
```
- `jenis`: `toko`, `jadwal`, `kerja`, `perkenalan`, `kelas`, atau `lain`. Pilih yang paling mirip. `warna` ambil dari `rancangan/tokens.json` kalau ada.
- `kata` boleh dikosongkan. Isi supaya ceritanya terasa milik pengguna: `benda` (yang paling banyak disimpan), `satu` (yang bisa diperebutkan), `ambil` (tombolnya), `induk` dan `namaInduk` (data yang dipakai catatan lain).
- Pengguna berbahasa Inggris: tambahkan `"bahasa": "en"` dan tulis `kata` dalam bahasa Inggris.
- Toko yang sudah punya `play/toko.json` tidak perlu file ini.

```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> data
```
Minta pengguna membuka `play/data/index.html`. Isinya tujuh kejadian: tiga supaya catatannya benar (`data-rebutan`, `data-dobel`, `data-induk-dihapus`) dan empat supaya tetap cepat (`cepat-cari`, `cepat-berulang`, `cepat-halaman`, `cepat-laporan`). Kalau keluhannya hanya soal lambat, tambahkan `--hanya cepat-cari,cepat-berulang,cepat-halaman,cepat-laporan`.

Setelah pengguna menempel keputusannya, catat di `## Keputusan` SPEC.md, lalu jalankan `check-play.mjs <folder proyek> data`.

Kejadian khas aplikasinya dimainkan di jalan utama, sesuai [jalur-aplikasi.md](jalur-aplikasi.md).

## 3. Dari cerita menjadi catatan
Kerjakan bersama pengguna dengan bahasa sehari-hari. Satu pertanyaan setiap kali.
1. **Kata benda menjadi catatan.** "Pelanggan memesan jam servis" berisi pelanggan, jadwal, dan layanan.
2. **Satu catatan, satu hal.** Kalau satu kolom berisi daftar, misalnya "anggota: Ani, Budi", itu catatan sendiri.
3. **Hubungannya.** "Satu pelanggan punya berapa jadwal? Satu jadwal milik berapa pelanggan?" Kalau dua-duanya bisa banyak, dibutuhkan catatan penghubung.
4. **Yang berubah dan yang terkunci.** Harga, nama, atau aturan yang berlaku saat kejadian disalin ke catatannya, bukan dibaca dari data terbaru.
5. **Tujuh pola** di [jalur-aplikasi.md](jalur-aplikasi.md#memilih-pola-untuk-khas). Untuk setiap pola, sebutkan di mana ia bisa terjadi di aplikasi ini, atau katakan tidak ada.

Tulis tabel `Catatan | Isinya | Terhubung ke` di PLAN.md, lalu bacakan kembali.

## 4. Tulis schema.sql
| Yang dijaga | Caranya di database |
|---|---|
| Satu hal, satu pemilik | Nilai unik, atau larangan bertabrakan untuk rentang waktu |
| Dikirim dua kali tetap satu | Kode dari layar yang unik |
| Jumlah tidak pernah minus | Batas bawah di kolomnya, dan dikurangi dengan satu perintah bersyarat |
| Status hanya yang dikenal | Daftar isi yang boleh |
| Data yang ditunjuk pasti ada | Relasi, dan setiap relasi menyebut apa yang terjadi saat dihapus |
| Riwayat tidak hilang | Disembunyikan dengan waktu, bukan dihapus |
| Milik orang lain | Setiap catatan pribadi punya pemilik, dan query-nya selalu menyebut pemilik itu |

Uang disimpan sebagai bilangan bulat, waktu dengan zona waktunya, password hanya sebagai hash. Perubahan berikutnya ditulis sebagai migrasi.

## 5. Tulis query yang cepat
Mulai dari layar, bukan dari tabel. Untuk setiap layar: apa yang dicari, diurutkan menurut apa, dan berapa yang tampil. Itu menentukan index-nya.

| Yang dibutuhkan layar | Yang benar | Yang membuat lambat |
|---|---|---|
| Milik satu orang, terbaru dulu | Index (pemilik, id menurun) | Index hanya di waktu, atau tidak ada |
| Mencari menurut status dan waktu | Index (status, waktu). Yang disamakan ditulis dulu, yang rentang belakangan | Urutan terbalik |
| Hanya yang belum selesai, dan jumlahnya sedikit | Index sebagian, dengan syarat yang sama persis | Index untuk semua baris |
| Mencari sebagian kata | Index trigram, atau pencarian teks | Index biasa. Ia tidak menolong `%kata%` |
| Mencari tanpa membedakan huruf besar | Index pada `lower(kolom)` | Fungsi di kolom, index di kolom polos |
| Daftar dengan nama dari catatan lain | Digabung, atau satu query lagi untuk semua id | Satu query per baris |
| Halaman berikutnya | `id < terakhir`, dengan urutan dan batas yang sama | OFFSET |
| Laporan | Tabel ringkasan, diperbarui berkala atau saat menyimpan | Menjumlahkan semua baris saat dibuka |
| Mengisi banyak baris | Satu perintah untuk semuanya | Satu perintah per baris |

Index tidak gratis: setiap penyimpanan ikut memperbaruinya. Index yang tidak dipakai query mana pun dihapus.

Tulis query-nya di `rancangan/query.sql`, supaya bisa diukur sebelum aplikasinya ada:
```sql
-- query: Jadwal saya
SELECT id, waktu, status FROM jadwal WHERE pelanggan_id = {{pelanggan.id}} ORDER BY id DESC LIMIT 25;
```
`{{pelanggan.id}}` diganti satu isi yang ada, dan `{{pelanggan.id*25}}` diganti 25 isi. Jangan menunjukkan file ini ke pengguna kecuali diminta.

## 6. Periksa dan ukur
```sh
node <folder skill>/scripts/query.mjs <folder proyek> cek <folder kode>
node <folder skill>/scripts/query.mjs <folder proyek> ukur
```
- `cek` hanya membaca file. DITOLAK berarti ada relasi tanpa index. PERLU DILIHAT berarti ada query di dalam perulangan atau OFFSET. Lihat satu per satu; perulangan untuk migrasi atau antrean pekerjaan memang wajar.
- `ukur` membuat database sementara di komputer ini, mengisinya dengan data palsu, menjalankan setiap query, lalu membuangnya. Database asli tidak disentuh. Hasilnya ditulis di `rancangan/hasil-query.md`.
- Yang dinilai adalah jumlah baris yang dibaca, karena waktunya berbeda di setiap komputer. LULUS berarti paling banyak 2.000 baris, atau paling banyak 20 kali yang dipakai.

**Kalau aplikasinya sudah ada**, ukur query aslinya, bukan salinannya. Nyalakan database **tes** dengan `log_statement=all`, jalankan semua tes, lalu:
```sh
node <folder skill>/scripts/query.mjs <folder proyek> ukur --log <file log>
```
Pakai log dari database tes saja, karena log berisi isian pengguna. Skema dari folder migrasi dibaca dengan `--skema <folder migrasi>`. Cara ini menangkap query yang dibuat ORM, dan daftar yang diambil satu per satu.

**Ukuran yang wajar.** Tanpa keterangan, setiap catatan diisi 100.000 baris. Tulis perkiraan yang lebih tepat di `rancangan/query.md`, dari jawaban pengguna untuk "kira-kira berapa dalam satu sampai dua tahun?". Ragam isi juga penting:
```markdown
## Ukuran
| Catatan | Baris |
|---|---|
| teknisi | 200 |
| barang.kategori | 8 |

## Boleh membaca banyak
| Potongan query | Alasan |
|---|---|
| Rekap akhir tahun | Dijalankan sekali setahun, malam hari |
```
Baris kedua berarti kolom kategori hanya punya 8 macam isi. Jangan mengecilkan ukuran atau menulis alasan hanya supaya diterima.

## 7. Kalau GAGAL
| Yang terlihat | Biasanya |
|---|---|
| Membaca semua baris, dipakai sedikit | Index belum ada, atau urutannya terbalik |
| Index sudah ada, tetap membaca semua | Ada fungsi di kolomnya, jenis datanya berbeda, atau yang dicari `%kata%` |
| Membaca banyak, dan memang dipakai semua | Itu laporan. Buat ringkasannya |
| Cepat, tetapi layarnya tetap lama | Terlalu banyak query untuk satu layar, atau foto yang besar. Bukan masalah index |

Ubah satu hal, lalu ukur lagi. Ceritakan ke pengguna sebelum dan sesudahnya dalam satu kalimat, misalnya "tadinya membaca 100.000 baris, sekarang 12".

## 8. Pasang kebiasaannya
Isi `<folder skill>/assets/proyek/query.md` adalah aturan untuk AI. Kalau CLAUDE.md belum ada, buat dari isi file itu. Kalau sudah ada, tunjukkan bagian yang mau ditambahkan, tanya dulu, lalu tambahkan.

## Batasnya
- Hanya PostgreSQL, termasuk layanan yang memakainya seperti Supabase dan Neon. Untuk MySQL, SQLite, atau MongoDB, langkah 2, 3, dan 5 tetap berguna, tetapi `ukur` tidak bisa dipakai. Katakan BELUM DIUJI.
- `ukur` butuh PostgreSQL di komputer ini. Kalau tidak ada, jawabannya TERHALANG. Jangan memasangnya tanpa izin.
- Data palsunya rata. Di aplikasi asli, satu orang bisa punya jauh lebih banyak daripada yang lain.
- Banyak orang yang memakai bersamaan, dan database yang saling menunggu, tidak ikut diukur.
- "Tidak pernah lambat" tidak bisa dijanjikan. Yang bisa dijanjikan: tidak ada query yang diam-diam membaca semuanya.

## Selesai kalau
`cek` menjawab COCOK, `ukur` tidak punya GAGAL atau BELUM DIUJI, aturannya ada di CLAUDE.md, dan pengguna bisa menjawab: "Daftar mana yang akan paling panjang, dan kenapa ia tetap cepat?"
