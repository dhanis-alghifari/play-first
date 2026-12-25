# Toko Dapur Manis

Toko kue sungguhan, dibangun dari rancangan di folder [atasnya](../SPEC.md). Backend-nya ada di sini, dan halamannya di folder [layar](../layar). Pembayaran dan emailnya masih latihan.

## Yang dibutuhkan

- Node.js 22.20 atau lebih baru.
- PostgreSQL 16. Di Mac: `brew install postgresql@16`, atau pasang [Postgres.app](https://postgresapp.com). Anda tidak perlu menyalakannya. Perintah di bawah menyalakan salinan sementara sendiri.
- Google Chrome, hanya untuk tes halaman. Tanpa Chrome, tes itu dilewati.

## Coba tokonya

```sh
cd contoh/toko-kue/backend
npm ci
npm run latihan
```

Lalu buka `http://localhost:4000`. Pilih tanggal, pesan kue, dan bayar di halaman latihan. Akun pembeli dan penjual untuk dicoba tertulis di terminal. Tekan Ctrl+C untuk berhenti.

Untuk mencoba dari HP di Wi-Fi yang sama:

```sh
npm run latihan -- hp
```

Buka alamat yang muncul di terminal. Selama perintah itu berjalan, semua orang di Wi-Fi yang sama bisa membuka toko latihan ini, jadi pakai Wi-Fi rumah dan data karangan.

Semua tombol, kartu, dan pesan toko bisa dilihat sekaligus di `http://localhost:4000/layar/komponen.html`. Lembar ini hanya ada di toko latihan.

Isi toko latihan tersimpan di folder `.latihan`. Hapus folder itu untuk mulai dari awal. Email yang "terkirim" ada di `.latihan/email`.

## Jalankan tesnya

```sh
npm run tes
npm run tes -- pembayaran
npm run tes -- layar
```

Baris pertama menjalankan semua tes. Baris kedua hanya bagian pembayaran, dan baris ketiga hanya halamannya, lewat browser. Setiap kasus di [rancangan/uji.md](../rancangan/uji.md) punya tes dengan nama yang sama. Hasilnya dicocokkan dengan:

```sh
node ../../../skills/play-first/scripts/hasil-uji.mjs .. .latihan/hasil-tes.tap
```

Baca hasil terakhirnya di [rancangan/hasil-uji.md](../rancangan/hasil-uji.md).

## Isi folder

| Bagian | Tugasnya |
|---|---|
| `../layar/` | Halaman yang dilihat pembeli dan penjual. Warna dan jaraknya datang dari [tokens.json](../rancangan/tokens.json) |
| `sumber/halaman.mjs` | Alamat halaman, dan aturan bahwa hanya kode toko ini yang boleh berjalan |
| `sumber/pintu.mjs` | Daftar semua pintu dan siapa yang boleh |
| `sumber/server.mjs` | Memeriksa siapa yang meminta, lalu meneruskan ke pintunya |
| `sumber/jadwal.mjs` | Aturan tanggal, hari libur, dan jatah per hari |
| `sumber/pesanan.mjs` | Membuat, memindahkan, membatalkan, dan mengirim pesanan |
| `sumber/bayar.mjs` | Pembayaran, kabar pembayaran, dan pesanan kedaluwarsa |
| `sumber/akun.mjs` | Akun, password, dan sesi |
| `sumber/barang.mjs` | Kue dan fotonya |
| `sumber/pekerja.mjs`, `sumber/surat.mjs` | Email, pengembalian uang, dan pekerjaan yang diulang |
| `sumber/sehat.mjs` | Jawaban untuk pemantau |
| `latihan/` | Layanan pembayaran dan email pura-pura |
| `migrasi/` | Bentuk database |
| `alat/` | Menyalakan toko latihan, tes, dan cadangan |

## Cadangan

Perintah ini membaca `.env` di folder atasnya. Isi dulu nama-nama yang ada di `.env.example`.

```sh
npm run cadangan -- buat toko.kunci
npm run cadangan -- periksa toko.kunci
npm run cadangan -- pulihkan toko.kunci
npm run cadangan -- cocokkan 2026-12-24
```

Memulihkan hanya bisa ke database yang kosong. Setelah itu, `cocokkan` mencari uang yang sudah masuk tetapi pesanannya hilang, lalu menyisihkan jatahnya dan mengabari penjual. Simpan `CADANGAN_KUNCI` di tempat lain. Tanpa kunci itu, cadangannya tidak bisa dibuka.

## Sebelum dipakai sungguhan

Toko ini menolak menyala dengan `NODE_ENV=production`, karena hal-hal ini belum ada:

- [ ] Layanan pembayaran asli, pengganti `sumber/pembayaran.mjs`.
- [ ] Layanan email asli, pengganti `latihan/email.mjs`.
- [ ] Lima orang baru mencoba memesan dari HP mereka sendiri.
- [ ] Halaman untuk mengubah ongkir. Sekarang ongkirnya diubah langsung di database.
- [ ] Server dengan HTTPS, cadangan otomatis setiap malam, dan pemantauan `GET /sehat`.
- [ ] Data yang sudah lewat masa simpannya dihapus otomatis.
- [ ] Pemeriksaan oleh orang yang ahli keamanan.
