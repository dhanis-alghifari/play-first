# Jalan utama untuk aplikasi yang bukan toko

Baca ini kalau yang ingin dibuat pengguna bukan toko barang: booking, klinik, cuti kantor, nilai sekolah, komunitas, sewa, servis, pabrik, atau alat kecil untuk diri sendiri. Alurnya sama dengan [jalur-cepat.md](jalur-cepat.md): dua pertanyaan, lima kejadian, satu kali menyalin.

**Yang diikuti adalah aplikasi pengguna.** Jangan mengubah ceritanya supaya mirip toko, dan jangan menambah fitur yang tidak disebut, misalnya pembayaran atau akun.

## 1. Cerita, paling banyak dua pertanyaan
Tanya hanya yang belum terjawab, satu per giliran, selalu dengan pilihan "sarankan saja":
1. Siapa yang memakai aplikasinya, dan apa yang paling sering mereka lakukan?
2. Kejadian apa yang paling Anda takutkan? Beri tiga contoh dari ceritanya sendiri, supaya mudah dijawab.

Kalau aplikasinya tidak menyimpan apa pun dari pengguna, misalnya halaman profil atau kalkulator, katakan bahwa ia belum butuh database dan backend. Cukup [design system](design-system-umum.md), lalu bangun halamannya.

## 2. Tulis play/aplikasi.json
Kamu hanya menulis kalimatnya. Jalannya kejadian sudah disiapkan per pola, jadi jangan menulis JavaScript.
```json
{
  "nama": "Cuti Kantor", "warna": "#27408b", "jenis": "kerja",
  "ciri": { "akun": true, "pengelola": true, "uang": false, "rebutan": false },
  "kata": { "benda": "pengajuan cuti", "isian": "Pengajuan Ani", "aksiPengelola": "Setujui cuti" },
  "khas": [
    { "pola": "batas", "id": "khas-cuti-lebih", "judul": "Cuti melewati jatah",
      "cerita": "Sisa cuti Ani 3 hari, tetapi ia mengajukan 5 hari.",
      "hal": "Cuti Ani", "tombol": "Ajukan 5 hari", "batas": 12, "sudah": 9, "minta": 5, "satuan": "hari",
      "aturan": "Pengajuan tidak bisa melewati sisa cuti.",
      "akibat": "Jatahnya terlewati dan baru ketahuan di akhir tahun." }
  ]
}
```

| Bagian | Isinya |
|---|---|
| `jenis` | `toko`, `jadwal`, `kerja`, `perkenalan`, `kelas`, atau `lain`. Hanya menentukan kata awalnya |
| `ciri` | `akun`: orang masuk dengan akunnya. `pengelola`: ada yang boleh lebih banyak dari yang lain. `uang`: aplikasinya menerima pembayaran. `rebutan`: ada yang terbatas dan diambil orang. Isi keempatnya dengan jujur, karena kejadian dan pengaman yang tidak berlaku dilewati |
| `kata` | Boleh sebagian. `benda` (yang paling banyak disimpan), `satu` (yang diperebutkan), `ambil` (tombolnya), `induk` dan `namaInduk` (data yang dipakai catatan lain), `isian` (satu catatan milik Ani), `rahasia` (isinya yang tidak boleh dibaca orang lain), `aksiPengelola`, `angka` dengan `angkaAsli` dan `angkaPalsu` (angka yang tidak boleh diubah dari layar) |
| `khas` | Satu sampai tiga kejadian dari cerita pengguna. **Wajib ada** |
| `utama` | Boleh kosong. ID kejadian umum yang mau didahulukan kalau risikonya lebih besar di aplikasi ini |
| `bahasa` | `"en"` kalau pengguna menulis dalam bahasa Inggris. Tulis `kata` dan `khas` dalam bahasa itu juga |

### Memilih pola untuk khas
Jawaban pertanyaan kedua hampir selalu salah satu dari tujuh ini:

| Pola | Pertanyaannya | Contoh | Tambahan yang diisi |
|---|---|---|---|
| `rebutan` | Apa yang jumlahnya hanya satu? | Dua pasien di jam dokter yang sama | `tombol`, `orang` (2 atau 3) |
| `berulang` | Apa yang berbahaya kalau terjadi dua kali? | Satu pinjaman buku tercatat dua kali | `tombol` |
| `batas` | Apa yang ada batas jumlahnya? | Cuti melewati jatah, kelas melebihi kursi | `tombol`, `batas`, `sudah`, `minta`, `satuan` |
| `urutan` | Apa yang tidak boleh dilewati? | Selesai tanpa foto, dibayar sebelum disetujui | `tombol`, `syarat` |
| `tanpa-jejak` | Angka apa yang bisa diperdebatkan? | Nilai berubah tanpa alasan | `tombol`, `dari`, `menjadi`, `orang` (pengubah, lalu yang bertanya) |
| `salah-orang` | Apa yang tidak boleh dilihat orang lain? | Teman sekelas membaca rapor | `rahasia`, `orang` (pemilik, lalu orang lain) |
| `gagal-diam` | Apa yang harus jalan sendiri? | Pengingat tidak terkirim | `tombol`, `orang` (yang seharusnya tahu) |

- Semua `khas` punya `pola`, `id` (diawali `khas-`), `judul`, `cerita`, `hal`, `aturan`, dan `akibat`. Boleh ditambah `gambar` (satu emoji), `ditolak` (pesan yang dilihat orang saat ditolak), dan `"wajib": true` kalau aturannya tidak boleh dimatikan.
- Kalau aturannya punya lebih dari satu cara yang masuk akal, tambahkan `pertanyaan` dan `pilihan`: dua atau tiga isi berbentuk `{ "id", "judul", "akibat", "saran": true }`, dan tepat satu yang disarankan. Akibatnya menyebut kekurangannya juga.
- Satu cerita, satu pola. Pakai data karangan, bukan nama orang sungguhan.
- Tidak ada pola yang cocok? Baru tulis sendiri dengan [menulis-model.md](menulis-model.md) di halaman terpisah. Katakan bahwa itu lebih lama.

Lalu bacakan ke pengguna dalam dua atau tiga kalimat: siapa yang memakai, kejadian khasnya, dan ciri yang kamu anggap tidak ada, misalnya "Saya anggap aplikasi ini tidak menerima uang." Ini bukan pertanyaan yang harus dijawab. Kalau ada yang keliru, pengguna tinggal bilang, lalu ubah filenya dan siapkan lagi.

## 3. Main sekali
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> cepat
```
Minta pengguna membuka `play/cepat/index.html`. Isinya lima kejadian: yang khas lebih dulu, lalu yang paling berisiko untuk ciri aplikasinya. Di akhir, pengguna menekan **Salin keputusan saya** dan menempelkannya di chat.

Halaman ini ditulis ulang dari `play/aplikasi.json` setiap kali, jadi jangan mengedit `model.js`-nya. Mengganti `khas` yang sudah diputuskan berarti menanyakannya lagi.

## 4. Kamu yang melengkapi
Ikuti langkah 3 di [jalur-cepat.md](jalur-cepat.md) dengan perintah yang sama (`saran`, `aturan-ai`, `uji`, lalu `check-rancangan.mjs`). Bedanya:
- `## Cerita aplikasi` menggantikan `## Cerita toko`.
- FR ditulis dari cerita pengguna, dikelompokkan per orang, dan yang berjalan sendiri masuk "Otomatis". Tidak ada kartu `pilah-` di sini. Yang tidak disebut pengguna tetapi kamu anggap perlu, tulis di `## Cerita aplikasi` sebagai `(ikut saran)`.
- NFR diambil dari baris `nfr-...` di keluaran `saran`. Ganti kata umumnya dengan halaman di aplikasi ini, misalnya "Halaman jam kosong" untuk "Halaman utama".
- Setiap ID `khas-...` disebut di Peta kebutuhan PLAN.md, ditulis di antara tanda `` ` ``. Pengecek menolak kejadian khas yang tidak punya tempat.
- `susunan.mjs mulai` memasukkan setiap kejadian `khas-` ke tabel Aturan. Kamu yang mengisi tempatnya.
- Database mengikuti langkah 3 dan 4 di [database-umum.md](database-umum.md).
- Pengaman di `rancangan/keamanan.md` tetap enam belas. Yang tidak punya bahan ditulis `tidak berlaku: <alasan>`, dan hanya diterima kalau cirinya memang `false`: uang (`kabar-pembayaran-asli`), akun (`akses-milik-sendiri`, `login-dibatasi`, `password-di-hash`, `sesi-aman`), pengelola (`peran-dicek`). `harga-dari-server` berlaku untuk angka penting apa saja, bukan hanya harga.

## 5. Tunjukkan satu layar
Sama dengan langkah 4 di [jalur-cepat.md](jalur-cepat.md), ditambah satu hal di awal: **daftar FR per orang**, supaya pengguna bisa bilang "itu bukan yang saya mau" sebelum ada yang dibangun.

## Memainkan lebih dalam
Tawarkan hanya kalau pengguna bertanya "kenapa begitu?" atau ingin mengganti saran:
- `siapkan.mjs <folder proyek> data`: tujuh kejadian database dan kecepatan.
- `siapkan.mjs <folder proyek> aman`: sampai sembilan kejadian backend dan keamanan.

Keputusan dari `play/cepat` ikut tercatat di sana. Tahap toko (`kebutuhan`, `tampilan`, `backend`, dan lainnya) tidak dipakai, karena ceritanya tentang barang dan pembeli.

Contoh lengkapnya ada di folder `contoh/jadwal-servis` di GitHub play-first.
