# Backend Dapur Manis

Backend sungguhan untuk contoh toko kue, dibangun dari rancangan di folder [atasnya](../SPEC.md). Pembayaran dan emailnya masih latihan, dan layarnya belum ada.

## Yang dibutuhkan

- Node.js 22.20 atau lebih baru.
- PostgreSQL 16. Di Mac: `brew install postgresql@16`, atau pasang [Postgres.app](https://postgresapp.com). Anda tidak perlu menyalakannya. Perintah di bawah menyalakan salinan sementara sendiri.

## Coba tokonya

```sh
cd contoh/toko-kue/backend
npm ci
npm run latihan
```

Lalu buka `http://localhost:4000/produk` dan `http://localhost:4000/tanggal`. Yang tampil adalah data untuk layar, bukan halaman toko. Tekan Ctrl+C untuk berhenti.

Isi toko latihan tersimpan di folder `.latihan`. Hapus folder itu untuk mulai dari awal. Email yang "terkirim" ada di `.latihan/email`.

## Jalankan tesnya

```sh
npm run tes
npm run tes -- pembayaran
```

Baris pertama menjalankan semua tes, baris kedua hanya bagian pembayaran. Setiap kasus di [rancangan/uji.md](../rancangan/uji.md) punya tes dengan nama yang sama. Hasilnya dicocokkan dengan:

```sh
node ../../../skills/play-first/scripts/hasil-uji.mjs .. .latihan/hasil-tes.tap
```

Baca hasil terakhirnya di [rancangan/hasil-uji.md](../rancangan/hasil-uji.md).

## Isi folder

| Bagian | Tugasnya |
|---|---|
| `sumber/pintu.mjs` | Daftar semua pintu dan siapa yang boleh |
| `sumber/server.mjs` | Memeriksa siapa yang meminta, lalu meneruskan ke pintunya |
| `sumber/jadwal.mjs` | Aturan tanggal, hari libur, dan jatah per hari |
| `sumber/pesanan.mjs` | Membuat, memindahkan, membatalkan, dan mengirim pesanan |
| `sumber/bayar.mjs` | Pembayaran, kabar pembayaran, dan pesanan kedaluwarsa |
| `sumber/akun.mjs` | Akun, password, dan sesi |
| `sumber/barang.mjs` | Kue dan fotonya |
| `sumber/pekerja.mjs`, `sumber/surat.mjs` | Email, pengembalian uang, dan pekerjaan yang diulang |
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
- [ ] Halaman untuk pembeli dan penjual.
- [ ] Server dengan HTTPS, cadangan otomatis setiap malam, dan pemantauan `GET /sehat`.
- [ ] Data yang sudah lewat masa simpannya dihapus otomatis.
- [ ] Pemeriksaan oleh orang yang ahli keamanan.
