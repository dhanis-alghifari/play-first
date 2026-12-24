# Tahap 3: Design system

Tujuan: satu tempat untuk gaya toko, bisa dipakai Figma dan kode. Tahap ini tetap selesai walaupun pengguna tidak punya Figma.

## Mainkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> design-system
```
Pengguna mengganti warna di empat layar dengan dua cara, lalu memilih warna utama, huruf, sudut, dan jarak. Warna yang tulisannya sulit dibaca tidak bisa dipilih.

## Tulis: rancangan/tokens.json
Format DTCG (standar file token), supaya bisa dibaca Figma maupun kode. Turunkan dari pilihan pengguna:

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
  "font": { "utama": { "$type": "fontFamily", "$value": ["Avenir Next", "system-ui", "sans-serif"] } },
  "spacing": { "$type": "dimension", "kecil": { "$value": "8px" }, "sedang": { "$value": "16px" } },
  "radius": { "$type": "dimension", "tombol": { "$value": "12px" } }
}
```
Pengecek menghitung kontras `tulisan-di-utama` di atas `utama` dan `tulisan` di atas `latar`. Keduanya minimal 4,5.

## Tulis: rancangan/design-system.md
Bagian `## Komponen` berisi tabel `| Komponen | Dipakai di | Keadaan |`. Mulai dari yang benar-benar muncul di halaman tahap 2: tombol, kartu barang, kolom isian, pesan, penanda status, baris pesanan. Setiap komponen punya keadaan: biasa, ditekan, mati, memuat, salah.

## Ke Figma lalu FigCraft (kalau pengguna mau)
Tanya dulu: punya akun Figma dan mau merapikannya di sana? Kalau tidak, lanjut ke tahap 4. Kalau ya, tawarkan satu jalan dan jelaskan langkah tombolnya:

1. **FigCraft** ([DivikWu/figcraft](https://github.com/DivikWu/figcraft), MIT). Plugin Figma beserta server MCP. Memindahkan tokens.json menjadi variabel Figma, membuat komponen, lalu memeriksa kontras dan pemakaian token. Belum ada di Figma Community, jadi dipasang dari kode sumber dan perlu Figma Desktop serta Node.js 20 ke atas.
2. **MCP resmi Figma**. Hak menulis bergantung pada paket dan jenis kursi akun. Cek halaman resminya sebelum menjanjikan apa pun.

Urutan kerjanya: tokens.json → variabel Figma → komponen → empat layar utama → periksa → pengguna menilai → perubahan dibawa kembali ke tokens.json. Sumber utamanya tetap tokens.json. Baca README terbaru sebelum memberi perintah pemasangan, karena langkahnya bisa berubah. Memasang plugin dan server butuh izin pengguna; jangan menjalankannya diam-diam.

Ada proyek lain yang juga bernama FigCraft. Pastikan pengguna memaksudkan yang mana sebelum memasang.

## Selesai kalau
tokens.json lolos pengecek, komponen utama terdaftar, dan pengguna bisa menjelaskan kenapa warna diberi nama.
