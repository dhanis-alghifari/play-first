# Rancangan Servis Sejuk

Contoh rancangan untuk aplikasi yang bukan toko, dari jalur "Cepat jadi". Yang sudah dibuat baru satu halaman contoh di [tampilan](tampilan). Backend-nya belum dibangun.

## Gambaran besar

- **Tampilan:** halaman untuk pelanggan, teknisi, dan admin.
- **Backend:** yang memeriksa siapa boleh apa, jam yang bertabrakan, dan batas 4 rumah.
- **Database:** buku catatan aplikasi, di PostgreSQL.
- **Layanan email:** pihak luar yang mengirim pengingat.

Rinciannya ada di [backend](rancangan/backend.md), [keamanan](rancangan/keamanan.md), [design system](rancangan/design-system.md), dan [uji kebutuhan](rancangan/uji.md).

## Desain database

| Catatan | Isinya | Terhubung ke |
|---|---|---|
| Akun | Email, hash password, dan peran: pelanggan, teknisi, atau admin | tidak ada |
| Sesi | Siapa sedang masuk dan sampai kapan | Akun |
| Tautan password | Tautan lupa password, hanya sidiknya | Akun |
| Percobaan masuk | Hitungan password salah | tidak ada |
| Pelanggan | Nama dan telepon | Akun |
| Teknisi | Nama, dan masih bekerja atau tidak | Akun |
| Layanan | Nama dan lamanya | tidak ada |
| Jadwal | Siapa, dikerjakan siapa, jam, alamat, dan status | Pelanggan, Teknisi, Layanan |
| Hari teknisi | Jumlah rumah satu teknisi pada satu tanggal | Teknisi |
| Foto | Bukti pekerjaan selesai | Jadwal |
| Catatan kejadian | Siapa mengubah jadwal, dari apa, dan alasannya | Akun, Jadwal |
| Tugas | Pengingat yang menunggu dikirim | Jadwal |
| Ringkasan bulanan | Jumlah selesai dan batal per bulan | tidak ada |

Tiga aturan dijaga juga oleh database sebagai pengaman terakhir:
- satu teknisi tidak bisa berada di dua tempat pada jam yang sama
- satu teknisi tidak bisa mendapat lebih dari 4 rumah sehari
- satu isian yang dikirim dua kali tetap satu jadwal

## Peta kebutuhan

| Kebutuhan | Halaman | Backend | Database | Cara uji |
|---|---|---|---|---|
| FR-1 | Pilih jam | `GET /jam-kosong`, `POST /jadwal` | `jadwal`, `hari_teknisi` | `data-rebutan`: dua orang memesan jam yang sama, tepat satu berhasil |
| FR-2 | Jadwal saya | `GET /jadwal`, `GET /jadwal/{id}`, `POST /jadwal/{id}/batal` | `jadwal`, `hari_teknisi` | `aman-milik-orang`: Budi membuka jadwal Ani, jawabannya "Jadwal tidak ditemukan" |
| FR-3 | Daftar dan masuk | `POST /akun`, `POST /sesi`, `DELETE /sesi`, `POST /lupa-password`, `POST /password-baru` | `akun`, `sesi`, `tautan_password`, `percobaan_masuk` | Tautan dipakai dua kali, yang kedua ditolak |
| FR-4 | Pekerjaan hari ini | `POST /jadwal/{id}/foto`, `POST /jadwal/{id}/selesai` | `foto`, `jadwal` | `khas-selesai-tanpa-foto`: tandai selesai tanpa foto lewat alamat backend, ditolak |
| FR-5 | Semua jadwal | `PATCH /jadwal/{id}/teknisi` | `jadwal`, `hari_teknisi`, `catatan_kejadian` | `khas-teknisi-penuh`: rumah kelima ditolak, dan `aman-peran`: pelanggan yang mencoba ditolak |
| FR-6 | Laporan | `GET /laporan` | `ringkasan_bulanan` | Angkanya sama dengan hitungan manual satu bulan |
| FR-7 | Email pengingat | tidak perlu, dikerjakan pekerja belakang | `tugas` | `aman-gagal-diam`: matikan email, nyalakan lagi, pengingat tetap terkirim satu kali |
| NFR-1 | Pilih jam | `GET /jam-kosong` | `jadwal`, `hari_teknisi` | Isi 100.000 jadwal, buka dengan 4G, tampil paling lama 3 detik |
| NFR-2 | Semua halaman setelah masuk | `GET /jadwal/{id}` | `akun`, `sesi` | Panggil setiap pintu sebagai tamu, pelanggan lain, teknisi lain, dan admin |
| NFR-3 | Pilih jam | `POST /jadwal` | `jadwal`, `hari_teknisi` | 100 orang memesan jam yang sama bersamaan, tepat satu yang tersimpan |
| NFR-4 | tidak perlu | `GET /sehat` | `jadwal` | Pulihkan cadangan ke tempat baru, catat lamanya |
| NFR-5 | Pilih jam | tidak perlu | tidak perlu | Lima orang baru memesan dari HP, minimal empat berhasil tanpa bertanya |

## Urutan membangun

Setiap langkah berhenti sebentar supaya hasilnya bisa dicoba.

1. **Pilih jam dengan data karangan**, memakai design system. Halaman contohnya sudah ada.
2. **Akun dan hak akses.** Tes: aman-milik-orang, aman-peran, aman-tebak-password, aman-password-bocor.
3. **Memesan dan membatalkan.** Tes: data-rebutan, data-dobel, khas-teknisi-penuh.
4. **Pekerjaan teknisi.** Tes: khas-selesai-tanpa-foto.
5. **Admin dan riwayat.** Tes: aman-tanpa-jejak.
6. **Pengingat dan laporan.** Tes: aman-gagal-diam, cepat-laporan.
7. **Cadangan dan pemantauan.** Dibuka untuk pelanggan setelah semua tes LULUS.

Setiap langkah baru selesai kalau tiga kasus dari kebutuhannya di [rancangan/uji.md](rancangan/uji.md) juga LULUS.
