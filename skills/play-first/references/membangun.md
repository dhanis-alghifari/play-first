# Membangun aplikasi asli

Baca ini setelah rancangannya DITERIMA **dan** pengguna setuju mulai membangun. Tujuannya: setiap kasus yang sudah ditulis menjadi tes sungguhan, dan pengguna tahu persis apa yang sudah terbukti.

Contoh yang sudah jadi ada di folder `contoh/toko-kue/backend` dan `contoh/toko-kue/layar` di GitHub play-first. Pakai sebagai contoh cara berpikir. Jangan disalin mentah kalau aturan tokonya berbeda. Contoh itu masih JavaScript karena ditulis lebih dulu; kode baru selalu TypeScript.

## Sebelum menulis kode
1. Baca SPEC.md, PLAN.md, CLAUDE.md proyek, `rancangan/backend.md`, `rancangan/keamanan.md`, dan `rancangan/struktur-kode.md` dengan lembar bahasanya sesuai [kode-umum.md](kode-umum.md).
2. Sebutkan paket yang dibutuhkan, gunanya, dan lisensinya. Pasang setelah pengguna setuju, dengan versi yang dikunci.
3. Kerjakan sesuai "Urutan membangun" di PLAN.md. Berhenti sebentar di setiap langkah dan tunjukkan hasilnya.

## Susunan yang aman untuk pemula
- **Satu daftar pintu.** Semua pintu backend dan siapa yang boleh ditulis di satu tempat. Yang tidak ada di daftar tertutup. Satu tes membandingkannya dengan `rancangan/backend.md`.
- **Satu aturan, satu file.** Aturan stok atau jatah, tanggal, dan uang masing-masing punya satu rumah.
- **Database sungguhan di tes.** Nyalakan database sementara untuk tes, lalu buang. Jangan pernah menunjuk ke database asli.
- **Jam bisa diputar.** Semua kode bertanya ke satu fungsi jam, supaya tes bisa melompat ke pukul 23.59.
- **Layanan latihan.** Pembayaran dan email latihan berjalan sebagai program terpisah, supaya bisa dimatikan atau dibuat terlambat. Mode asli harus menolak menyala dengan layanan latihan.

Setelah setiap langkah, jalankan `susunan.mjs <folder proyek> cek`. Yang GAGAL diperbaiki sebelum lanjut.

## Kasus menjadi tes
Nama tes diawali nomor dan jenisnya. Tanpa itu, hasilnya tidak bisa dicocokkan.

| Untuk | Nama tes |
|---|---|
| Kasus di `rancangan/uji.md` | `FR-14 batas: ditandai dikirim dua kali, kabarnya tetap satu` |
| Kejadian yang dimainkan | `bayar-dua-kali: sepuluh permintaan sekaligus menjadi satu tagihan` |
| Pengaman | `akses-milik-sendiri: Budi tidak bisa apa-apa dengan pesanan Ani` |
| Baru sebagian terbukti | `sebagian NFR-1 batas: backend mengirim 24 kue lebih dulu` |

- Pakai awalan `sebagian` kalau ada yang belum terbukti, misalnya layarnya belum ada. Kasusnya menjadi LULUS setelah ada satu tes tanpa awalan itu. Jangan memakai nama penuh supaya hasilnya terlihat bagus.
- Kasus yang perlu orang atau HP sungguhan tidak dibuatkan tes pura-pura. Biarkan "BELUM DIUJI" sampai benar-benar dilakukan.
- Untuk kejadian rebutan, kirim permintaannya bersamaan, bukan bergantian.
- Kalau tes gagal, perbaiki kodenya. Tes hanya boleh diubah kalau tesnya sendiri yang salah, dan alasannya disebutkan ke pengguna.

## Query diukur sebelum selesai
Setiap kali ada query baru, jalankan tes dengan database yang mencatat semua query (`log_statement=all`), lalu:
```sh
node <folder skill>/scripts/query.mjs <folder proyek> cek <folder kode>
node <folder skill>/scripts/query.mjs <folder proyek> ukur --log <file log>
```
Query milik tes sendiri lewat sambungan lain yang tidak dicatat, supaya yang diukur hanya query aplikasi. Contohnya `backend/alat/postgres.mjs` dan `backend/uji/bantuan.mjs` di toko kue. Cara membaca hasilnya ada di [database-umum.md](database-umum.md).

## Halaman di atas backend
Kerjakan setelah pintu backend-nya lulus. Isi halamannya dari `rancangan/tampilan.md` dan `rancangan/frontend.md`. Kalau keduanya belum ada, misalnya di jalur Cepat jadi, tulis dulu dari keputusan `layar-*`, `galeri-*`, dan `keadaan-*` di SPEC.md.

- **Tidak ada jalan pintas.** Halaman hanya memakai pintu yang ada di daftar. Pintu baru ditulis dulu di `rancangan/backend.md`, dengan siapa yang boleh.
- **Tulisan orang dipasang sebagai teks**, dan aturan keamanan halaman melarang kode dari luar.
- **Layar menunggu jawaban** sebelum menulis Lunas, Batal, atau Tersimpan. Tombolnya mati selama menunggu.
- **Dites seperti orang memakainya.** Buka halaman aslinya di browser, tekan tombolnya, lalu baca yang tampil. Pakai ukuran HP dulu.
- Kasus yang tadinya `sebagian` karena belum ada halaman sekarang dibuatkan tes penuhnya. Tes backend yang lama tetap ada.
- Kecepatan di HP tiruan tetap `sebagian`. HP dan internet sungguhan harus dicoba orang.

Coba juga yang tidak enak: internet putus setelah menekan Pesan, harga berubah saat keranjang terbuka, tanggal penuh saat membayar, waktu masuk habis, HP selebar 320 piksel, dan nama yang sangat panjang.

## Design system di aplikasi jadi
Kerjakan sebelum halaman pertama dibuat. Kalau `rancangan/tokens.json` belum ada, misalnya di jalur Cepat jadi, jalankan `gaya.mjs <folder proyek> mulai`. Isinya dari keputusan `warna-utama`, `huruf`, `sudut`, dan `jarak`. Lengkapi tabel Komponennya dengan keputusan `keadaan-*`. Bentuknya ada di [3-design-system.md](3-design-system.md).

```sh
node <folder skill>/scripts/gaya.mjs <folder proyek> tulis <folder tampilan>/token.css
node <folder skill>/scripts/gaya.mjs <folder proyek> cek <folder tampilan>
```

- `tulis` mengubah tokens.json menjadi variabel CSS, contohnya `var(--warna-utama)`. Untuk Tailwind CSS versi 4, tambahkan `--tailwind`, dan namanya menjadi kelas seperti `bg-utama`. File itu tidak diubah dengan tangan.
- `cek` menolak warna, ukuran huruf, sudut, dan jarak yang diketik sendiri, nama variabel yang salah ketik, dan warna yang sulit dibaca. Jalankan setelah mengubah tampilan.
- Kalau memang harus memakai warna luar, misalnya warna resmi layanan lain, tulis alasannya di baris yang sama: `/* di luar design system: warna resmi tombol WhatsApp */`. Alasannya ikut dilaporkan ke pengguna.
- **Buat satu lembar contoh komponen.** Untuk HTML biasa, `gaya.mjs <folder proyek> lembar <folder tampilan>` memberi titik awalnya. Lembarnya memakai kode halaman asli, bukan tiruannya. Isinya semua baris di tabel Komponen dengan semua keadaannya. Satu tes membandingkan keduanya. Tutup lembar ini di toko sungguhan.
- **Ukur kontras di browser juga.** Pengecek hanya membaca nama warnanya. Tulisan yang dipudarkan atau ditumpuk di atas warna lain baru ketahuan setelah tampil.

Yang sering terlewat: tombol yang tidak berubah saat ditekan di HP, dan tulisan "Sebentar..." yang ikut pudar seperti tombol mati padahal sedang dibaca.

## Pastikan tesnya peka
Tes yang selalu lulus tidak membuktikan apa-apa. Setelah semuanya lulus, matikan satu aturan penting di salinan kode, misalnya pengecekan jatah, lalu jalankan tesnya. Harus ada yang gagal. Ulangi untuk aturan uang, hak akses, dan stok atau jatah. Kalau tidak ada yang gagal, perkuat tesnya.

## Tunjukkan hasilnya
Minta alat tes menulis hasil dalam bentuk TAP atau JUnit XML, lalu:

```sh
node <folder skill>/scripts/hasil-uji.mjs <folder proyek> <file hasil tes>
```

Skrip ini tidak menjalankan tes. Ia mencocokkan nama tes dengan setiap kasus, kejadian, dan pengaman, lalu menulis `rancangan/hasil-uji.md` dengan empat kata: LULUS, BARU SEBAGIAN, BELUM DIUJI, dan GAGAL.

- Jangan mengubah `hasil-uji.md` dengan tangan.
- Status di `rancangan/keamanan.md` baru boleh LULUS kalau di sini juga LULUS. Skrip menolak kalau berbeda.
- Ceritakan ke pengguna dalam tiga kalimat: apa yang sudah terbukti, apa yang belum, dan apa yang ditemukan selama tes. Sebutkan yang belum walaupun tidak ditanya.

## Yang sering terlewat
- Pembayaran yang masuk beberapa menit sebelum batas, tetapi kabarnya tiba sesudahnya. Tutup tagihannya di layanan pembayaran dulu, baru batalkan pesanannya.
- Kabar pembayaran yang tidak pernah sampai. Toko harus bertanya sendiri.
- Pesanan yang hilang setelah cadangan dipulihkan, padahal uangnya sudah masuk.
- Tombol Ctrl+C di tengah tes: database sementaranya harus ikut mati.
- Browser yang menyimpan harga lama. Harga di keranjang harus ditanyakan lagi tanpa memakai simpanan.
- Pintu yang ternyata dibutuhkan tetapi belum ada di rancangan. Tambahkan ke `rancangan/backend.md` dan beri tahu pengguna, jangan diam-diam.

## Sebelum dibuka untuk pembeli
Semua yang masih "BELUM DIUJI" atau "BARU SEBAGIAN" dibahas satu per satu dengan pengguna. Untuk pembayaran sungguhan, sarankan pemeriksaan oleh orang yang ahli keamanan.
