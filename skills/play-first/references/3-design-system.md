# Tahap 3: Design system

Tujuan: satu tempat untuk gaya toko, bisa dipakai Figma dan kode. Tahap ini tetap selesai walaupun pengguna tidak punya Figma. Untuk aplikasi yang bukan toko, ikuti [design-system-umum.md](design-system-umum.md).

## Mainkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> design-system
```
**Bagian 1.** Pengguna mengganti warna di empat layar dengan dua cara, lalu memilih warna utama, huruf, sudut, dan jarak. Warna yang tulisannya sulit dibaca tidak bisa dipilih.

**Bagian 2, keadaan komponen.** Tujuh kejadian kecil: tombol yang diam saja, ukuran yang habis, isian yang salah, daftar yang kosong, rak yang memuat, rak yang gagal, dan status yang hanya memakai warna. Setiap kali, pengguna memilih rupanya dan melihat sebelum serta sesudahnya. Di akhir ada lembar komponen toko mereka sendiri.

## Tulis: rancangan/tokens.json
Format DTCG (standar file token), supaya bisa dibaca Figma maupun kode. Setelah pilihannya ada di SPEC.md, `gaya.mjs <folder proyek> mulai` membuat file ini dan `rancangan/design-system.md` sebagai titik awal, dengan kontras yang cukup. Bentuknya:

```json
{
  "color": {
    "$type": "color",
    "utama": { "$value": "#27408b", "$description": "Tombol utama dan tautan" },
    "tulisan-di-utama": { "$value": "#ffffff" },
    "tulisan": { "$value": "#1a2230" },
    "latar": { "$value": "#ffffff" },
    "garis": { "$value": "#d3dae4" },
    "berhasil": { "$value": "#17663f" },
    "gagal": { "$value": "#b3261e" }
  },
  "font": { "utama": { "$type": "fontFamily", "$value": "Inter", "$extensions": { "play-first.cadangan": ["system-ui", "sans-serif"] } } },
  "spacing": { "$type": "dimension", "kecil": { "$value": "8px" }, "sedang": { "$value": "16px" } },
  "radius": { "$type": "dimension", "tombol": { "$value": "12px" } }
}
```
Nama warnanya menentukan apa yang diperiksa. Pakai pola ini supaya pengecek tahu warna mana yang bertemu di layar:

| Nama | Dipasangkan dengan | Kontras minimal |
|---|---|---|
| `tulisan`, `tulisan-redup` | `latar`, `latar-lembut` | 4,5 |
| `tulisan-di-utama`, `tulisan-di-gagal` | warnanya, dan versi `-ditekan` | 4,5 |
| `berhasil`, `gagal`, `tunggu`, `info` | versi `-lembut` di belakangnya | 4,5 |
| `garis-isian` | `latar` | 3 |

Empat warna wajib ada: `utama`, `tulisan-di-utama`, `tulisan`, dan `latar`. Yang lain ditambahkan kalau memang dipakai.

Tiga bentuk yang wajib, karena yang lain gagal diam-diam di Figma:
- Huruf: satu nama, bukan daftar. Huruf cadangan ditulis di `$extensions`.
- Ukuran: tulisan seperti `"16px"`.
- Warna: enam angka seperti `"#27408b"`.

## Tulis: rancangan/design-system.md
Bagian `## Komponen` berisi tabel `| Komponen | Dipakai di | Keadaan |`. Mulai dari yang benar-benar muncul di halaman tahap 2: tombol, kartu barang, kolom isian, pesan, penanda status, baris pesanan. Isi kolom Keadaan dari baris `keadaan-...` yang dipilih pengguna, ditambah keadaan biasa, ditekan, dan mati kalau komponennya bisa ditekan.

## Nanti di aplikasi jadi
Saat membangun, halaman mengambil nilainya dari tokens.json lewat `gaya.mjs`, bukan mengetiknya ulang. Caranya ada di [membangun.md](membangun.md). Sebutkan ini ke pengguna dalam satu kalimat: mengganti warna toko nanti cukup di satu tempat.

## Ke Figma (kalau pengguna mau)
Rancangannya sudah lengkap tanpa Figma. Tanya satu hal: "Mau dirapikan di Figma, atau lanjut ke database?" Sarankan lanjut kalau pengguna bekerja sendiri dan belum pernah memakai Figma. Kalau mau, ikuti [figma.md](figma.md).

## Tawarkan uji desain
Desainnya sudah lengkap, tetapi baru dinilai pemiliknya. Tawarkan [uji desain dengan orang](uji-orang.md) sekarang atau sebelum toko dibuka.

## Selesai kalau
tokens.json lolos pengecek, komponen utama terdaftar dengan keadaannya, dan pengguna bisa menjelaskan kenapa warna diberi nama.
