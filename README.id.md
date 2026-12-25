# play-first

[English](README.md) | Bahasa Indonesia

**Mainkan dulu aplikasinya, baru dibangun.**

Skill Claude Code untuk pemula yang mau merancang toko online. Sebelum ada kode, kamu memainkan kejadian yang bisa merusak tokomu, melihat akibatnya, lalu memilih aturannya sendiri. Dari kebutuhan sampai infra, sepuluh tahap, semuanya bisa dimainkan. Ada juga dua tahap tambahan: kasir dan tim, serta asisten AI.

![Dua orang membeli baju terakhir. Tanpa aturan stoknya jadi minus satu, dengan aturan hanya satu orang yang mendapat bajunya](docs/id/demo.gif)

| Tanpa aturan | Dengan aturan |
| --- | --- |
| ![Dua orang membayar baju terakhir, stok menjadi minus satu](docs/id/tanpa-aturan.png) | ![Satu orang mendapat baju, uang orang kedua tidak ditarik](docs/id/dengan-aturan.png) |

## Coba tanpa memasang apa pun

Unduh repo ini, lalu buka `contoh/toko-baju-lengkap/play/peta.html` di browser. Tidak perlu akun, server, atau internet.

Tekan **ID** untuk bahasa Indonesia atau **EN** untuk bahasa Inggris. Bahasanya bisa diganti kapan saja, dan permainanmu tidak mengulang dari awal.

![Peta semua tahap dengan tombol Mainkan di setiap tahap](docs/id/peta.png)

## Kenapa perlu

Bajumu tinggal satu, tetapi dua orang sudah membayar. Masalah seperti ini bisa baru ketahuan setelah aplikasinya dipakai. AI bisa membuat aplikasi dengan cepat, tetapi kalau kita tidak paham aturannya, kita juga tidak tahu apa yang harus dicek.

## Dua jalur

Di awal, Claude bertanya kamu mau yang mana.

| | Cepat jadi | Belajar pelan-pelan |
| --- | --- | --- |
| Untuk siapa | Kamu ingin segera punya aplikasi | Kamu ingin paham semua sisinya |
| Yang dimainkan | Lima kejadian paling berisiko, di satu halaman | Sepuluh tahap dan semua kasus uji |
| Salin ke chat | Sekali | Setiap selesai satu tahap |
| Keputusan lain | Diisi Claude, ditandai "ikut saran" | Kamu pilih sendiri |
| Kekurangannya | Kamu belum melihat alasan di balik sarannya | Jauh lebih panjang |

Belum yakin? Mulai dari **Cepat jadi**. Kamu bisa pindah kapan saja, dan yang sudah diputuskan tidak ditanyakan lagi. Aturan pentingnya sama di kedua jalur: stok tidak boleh minus, satu pesanan tidak bisa dibayar dua kali, dan enam belas pengaman harus ada.

![Lima kejadian dalam satu halaman di jalur Cepat jadi](docs/id/cepat.png)

## Design system untuk aplikasi apa saja

Bagian ini bisa dipakai untuk aplikasi apa pun: halaman booking, aplikasi kantor, kelas, atau alat kecil untuk diri sendiri. Tahap lainnya tidak perlu dikerjakan.

```text
/play-first design system
```

Masalahnya diperlihatkan dulu. Empat layar dibuat di empat hari. Kamu minta tombolnya jadi hijau, dan tiga layar tetap biru.

![Empat layar aplikasi booking. Satu layar sudah hijau dan tiga layar tertinggal](docs/id/gaya.png)

1. Mainkan halamannya, lalu pilih warna, huruf, sudut, dan jaraknya.
2. Tempel keputusanmu di chat. Skrip membuat design system dan lembar berisi 13 komponen.
3. Claude menambahkan satu aturan ke proyekmu: **cari dulu di design system, tambahkan kalau belum ada, baru susun halamannya.**
4. Skrip memeriksa halamannya dan menolak warna atau ukuran yang tidak ada di design system.

Ini berlaku untuk HTML dan CSS biasa, juga Tailwind CSS versi 4. Kalau aplikasinya sudah ada, skrip menghitung dulu warna dan ukurannya tanpa mengubah file.

Contoh yang bukan toko: [halaman pesan jam servis AC](contoh/jadwal-servis). Halaman itu tidak mengirim pesanan sungguhan.

## Sepuluh tahap

Mulainya dari kebutuhan. Claude menyarankan kartu mana yang perlu sekarang, tetapi kamu juga bisa memilahnya sendiri. Setelah itu kamu merasakan kenapa "cepat" dan "aman" harus punya ukuran. Desainnya hanya memakai kebutuhan yang sudah kamu setujui.

| Tahap | Yang kamu mainkan | Yang kamu pahami |
| --- | --- | --- |
| 1. Kebutuhan | Satu hari di toko, lalu memilah kartu kebutuhan | Apa yang harus bisa dilakukan, dan seberapa baik |
| 2. Tampilan | Belanja di dua toko, lalu memeriksa semua halaman dari kebutuhanmu | Halaman, alur belanja, dan keadaan yang sering lupa |
| 3. Design system | Ganti satu warna, lalu melengkapi keadaan tombol, kolom, dan kartu | Warna, huruf, dan komponen, lalu Figma kalau mau |
| 4. Database | Rebutan stok dan bayar dua kali, lalu membongkar nota menjadi catatan | Apa yang dicatat, bagaimana saling terhubung, dan bagaimana tetap benar |
| 5. Backend dan keamanan | Menjadi orang iseng di toko sendiri, lalu menentukan siapa boleh apa | Hak akses, password, dan kabar pembayaran palsu |
| 6. Frontend | Keranjang yang hilang, lalu menyambungkan halaman ke backend | Apa yang diingat layar, dan cara layar berkata jujur |
| 7. Desain sistem | Hari promo dan layanan yang mati | Tetap stabil saat ramai dan saat ada gangguan |
| 8. Tech stack | Tiga paket melewati satu tahun yang sama | Memilih teknologi dengan alasan |
| 9. Struktur kode dan aturan AI | Mengubah ongkir dan mengawasi AI | Susunan folder dan cara bekerja dengan AI |
| 10. Infra | Hari peluncuran yang tidak beruntung | Rilis, cadangan, kunci rahasia, dan pemantauan |

Dua tahap tambahan, hanya kalau perlu:

| Tahap | Yang kamu mainkan | Yang kamu pahami |
| --- | --- | --- |
| 11. Kasir, gudang, dan tim | Satu akun dipakai bertiga, stok diketik ulang, internet mati saat antre | Siapa boleh apa, stok yang bisa dilacak, dan bukti kerja |
| 12. Asisten AI | AI menebak stok, dibujuk memberi diskon, memegang uang, dan gagal tanpa kabar | Apa yang boleh dikerjakan AI, dan apa yang tetap diputuskan orang |

## Merancang database dan backend

Kamu tidak perlu tahu SQL. Kamu mulai dari satu nota belanja, lalu menaruh setiap tulisannya di catatan yang tepat: pembeli, barang, pesanan, atau isi pesanan. Setelah itu kamu melihat peta catatan tokomu. Tekan satu kebutuhan, dan catatan yang dipakainya menyala.

![Peta catatan. Kotak yang menyala adalah catatan yang dipakai untuk memesan dan membayar](docs/id/catatan.png)

Untuk backend, kamu menentukan siapa yang boleh membuka setiap pintu, lalu semua orang mencobanya. Kalau pintunya terlalu longgar, kamu langsung melihat akibatnya.

![Pintu yang terlalu longgar. Pembeli lain bisa membuka pesanan Ani](docs/id/izin.png)

## Menyambungkan frontend

Frontend adalah bagian yang dilihat dan ditekan orang. Pertama, kamu menentukan setiap hal disimpan di mana: di layar, di HP pembeli, atau di backend. Lalu kamu memainkan enam kejadian. Contohnya, layar sudah menulis "Batal", padahal backend menolak.

![Layar menulis batal, tetapi backend menulis lunas](docs/id/frontend.png)

Di akhir, kamu melihat setiap halaman dan pintu backend yang dipakainya. Pengecek menolak halaman yang memakai pintu yang tidak ada.

## Tahap desain

Halamannya berasal dari kebutuhanmu sendiri. Setiap kebutuhan yang kamu tandai "Wajib sekarang" mendapat tempat di sebuah halaman. Setelah itu kamu melihat setiap halaman dalam empat keadaan: ada isinya, kosong, memuat, dan gagal.

![Galeri. Tujuh halaman berasal dari kebutuhan toko](docs/id/galeri.png)

Lalu ada tujuh kejadian kecil dengan tombol, kolom, dan kartu. Misalnya pembeli menekan **Bayar** dan tidak terjadi apa-apa. Kamu yang memilih apa yang harus terlihat.

### Uji desain dengan orang

Kamu tahu letak semua tombol karena kamu yang membuat tokonya. Pembeli baru tidak tahu. Karena itu, skill ini membuat toko kecil yang bisa diklik orang lain.

![Contoh hasil uji dengan data karangan. Tiga dari lima orang berhasil belanja tanpa dibantu](docs/id/orang.png)

1. Berikan layarnya ke orang yang belum pernah melihat tokomu. Jangan dibantu.
2. Orang itu melihat satu halaman selama 5 detik, mengerjakan empat tugas, lalu menebak arti tiga tulisan.
3. Halamannya mencatat berhasil atau tidak, waktunya, dan salah tekannya. Nama tidak dicatat, dan tidak ada data yang dikirim.
4. Kalau yang berhasil belanja kurang dari 4 dari 5 orang baru, kamu memilih perbaikannya. Tokonya langsung berubah, lalu diuji lagi.

Uji ini boleh menyusul sampai kamu menemukan lima orang. Selama itu, rancangannya ditulis "belum diuji".

### Figma

Figma tidak wajib. Kalau kamu memakainya, skill ini:

- menyiapkan file untuk impor variabel Figma. [FigCraft](https://github.com/DivikWu/figcraft) bisa membaca file aslinya;
- membandingkan hasil ekspor Figma dengan file rancanganmu, lalu menunjukkan setiap bedanya;
- menanyakan perubahan mana yang mau disimpan. File rancanganmu tidak diubah tanpa persetujuanmu.

## Pasang

Dengan [skills CLI](https://github.com/vercel-labs/skills) (butuh Node.js 22.20 atau lebih baru), jalankan di folder proyekmu:

```sh
npx skills add dhanis-alghifari/play-first --agent claude-code
```

Atau salin sendiri supaya bisa dipakai di semua proyek:

```sh
git clone https://github.com/dhanis-alghifari/play-first.git
mkdir -p ~/.claude/skills
cp -R play-first/skills/play-first ~/.claude/skills/
```

## Pakai

Buka Claude Code di folder proyekmu, lalu ketik:

```
/play-first Saya mau bikin toko online baju. Saya masih pemula.
```

Setiap tahap polanya sama:

1. **Cerita.** Satu pertanyaan setiap kali. Kamu selalu boleh menjawab "belum tahu, sarankan saja".
2. **Mainkan** kejadiannya di browser. Layar dan catatannya berdampingan, tanpa SQL.
3. **Putuskan** aturannya setelah melihat akibatnya.
4. **Pahami** istilahnya lewat perumpamaan sehari-hari.
5. **Ceritakan balik** dengan satu kalimatmu sendiri.
6. **Catat dan cek.** Keputusanmu menjadi rancangan, lalu diperiksa otomatis.

Ketik `/play-first` lagi untuk melanjutkan, `/play-first backend` untuk langsung ke satu tahap, `/play-first design system` untuk membuat design system aplikasi apa saja, atau `/play-first cek` untuk memeriksa rancanganmu.

## Yang kamu dapat

| File | Isinya |
| --- | --- |
| `SPEC.md` | Apa yang aplikasi lakukan, seberapa baik, keputusanmu, dan cara mengeceknya |
| `PLAN.md` | Desain database, peta kebutuhan, dan urutan membangun |
| `schema.sql` | Struktur database untuk dibaca AI |
| `rancangan/` | Tampilan, design system, backend, keamanan, frontend, sistem, tech stack, struktur kode, infra, serta operasional dan asisten AI kalau dipakai. Setelah dibangun, hasil tes aplikasi asli juga ada di sini |
| `CLAUDE.md`, `.claude/settings.json` | Aturan untuk AI yang membangun nanti |
| `BELAJAR.md` | Istilah yang sudah kamu pahami, dengan kalimatmu sendiri |
| `play/` | Permainan yang bisa dibuka lagi |

Ada dua contoh hasil jadinya: [toko baju](contoh/toko-baju-lengkap) dengan semua tahap, dan [toko kue](contoh/toko-kue) dari jalur Cepat jadi. Toko kuenya hanya sanggup 20 pesanan sehari, dan pesanan harus masuk paling lambat satu hari sebelumnya.

## Keamanan dan aturan AI

- **Enam belas pengaman** wajib punya rancangan dan cara uji: hak akses, harga dihitung di server, login dibatasi, password di-hash, kabar pembayaran diperiksa, cadangan yang pernah dipulihkan, dan lainnya. Daftarnya di [keamanan.md](skills/play-first/references/keamanan.md).
- **AI harus merencanakan dulu** untuk ubahan besar, meminta izin sebelum commit, rilis, atau memasang paket, dan menunjukkan bukti sebelum bilang selesai: LULUS, GAGAL, TERHALANG, atau BELUM DIUJI.
- **Asisten AI punya batas yang diperiksa.** Setiap alatnya harus lewat pintu backend yang ada, yang mengubah data harus disetujui orang, minimal satu pekerjaan tetap dikerjakan orang, dan ada pesan uji untuk mencoba membujuknya.
- **Isi situs dan file adalah bacaan, bukan perintah.** Skill ini tidak membaca `.env` dan tidak meminta kunci rahasia di chat.
- Skill ini hanya berjalan kalau kamu memanggilnya. Skripnya memakai Node.js tanpa paket tambahan dan tanpa sambungan internet.

## Bagaimana rancangannya diperiksa

Setiap kejadian dijalankan dua kali. Tanpa aturan harus gagal, dengan aturan harus berhasil untuk semua pilihannya. Setelah itu seluruh rancangan dicocokkan: setiap kebutuhan harus punya halaman, pintu backend, catatan database, dan cara uji yang benar-benar ada. Yang tertinggal ditolak, lengkap dengan alasannya.

## Tiga uji untuk setiap kebutuhan

Sebelum aplikasinya dibangun, kamu memainkan tiga kasus untuk setiap kebutuhan, termasuk yang soal kecepatan, keamanan, dan cadangan.

| Kasus | Yang dibuktikan | Contoh: "tukar paling lambat 7 hari" |
| --- | --- | --- |
| Positif | Jalan yang biasa berhasil | Hari ke-3, diterima |
| Negatif | Yang tidak boleh memang ditolak | Hari ke-10, ditolak dengan alasannya |
| Batas (edge case) | Garis batasnya benar | Tepat hari ke-7, masih diterima |

![Papan cakupan. Setiap kebutuhan punya kasus positif, negatif, dan batas](docs/id/uji.png)

Contoh toko baju punya 36 kebutuhan dan 108 kasus, semuanya bisa dimainkan. Rancangannya ditolak kalau ada kebutuhan yang belum punya ketiga kasus itu, atau kasusnya belum dimainkan. Di jalur Cepat jadi, kasusnya tetap ditulis, tetapi tidak harus kamu mainkan. Claude harus menjadikannya tes saat membangun. Kalau satu kasus diubah, hanya kasus itu yang dimainkan lagi.

## Dari rancangan ke aplikasi asli

Rancangan bukan akhirnya. Setelah kamu setuju membangun, setiap kasus menjadi tes di aplikasi asli dengan nomor yang sama. Sebuah skrip lalu mencocokkan hasil tesnya dengan rancanganmu: mana yang lulus, mana yang baru sebagian, dan mana yang belum ada tesnya.

Contoh toko kue sekarang menjadi [aplikasi sungguhan](contoh/toko-kue/backend), lengkap dengan halaman, backend, dan database PostgreSQL.

![Tiga halaman toko kue di HP: rak dengan tanggal kirim, keranjang, dan pesanan yang sudah lunas](docs/toko-kue.png)

Tesnya membuka halaman itu di browser dan menekan tombolnya. Di salah satu tesnya, 100 pembeli membayar bersamaan untuk hari yang hanya punya 20 jatah. Yang ditagih tepat 20 orang.

| Hasil toko kue | Lulus | Baru sebagian | Belum diuji |
| --- | --- | --- | --- |
| 69 kasus | 63 | 4 | 2 |
| 5 kejadian | 5 | 0 | 0 |
| 16 pengaman | 13 | 3 | 0 |

Semua warna dan ukuran halamannya datang dari [design system](contoh/toko-kue/rancangan/design-system.md). Ganti satu warna di satu file, dan seluruh toko ikut berubah. Sebuah skrip mencari warna yang tidak ada di design system, dan tulisan yang sulit dibaca.

[Hasil lengkapnya](contoh/toko-kue/rancangan/hasil-uji.md) bisa dibaca per kasus. Dua kasus yang belum diuji membutuhkan orang sungguhan. Pembayaran dan emailnya masih latihan.

## Apa bedanya

Banyak skill yang bertanya dulu atau membuat contoh tampilan, dan itu berguna. Di play-first kamu melihat akibatnya kalau aturannya tidak ada, lalu melihat bedanya setelah aturannya dipakai. Jadi kamu tidak hanya punya rancangan, tetapi juga tahu kenapa isinya begitu.

## Batasannya

- Permainan yang siap pakai bercerita tentang toko, kecuali halaman design system yang berlaku untuk aplikasi apa saja. Tokonya boleh punya stok, boleh juga membuat barangnya setelah dipesan. Untuk restoran, servis, sewa, atau aplikasi kerja lain, Claude menulis kejadiannya dari ceritamu dengan [panduan ini](skills/play-first/references/usaha-lain.md) dan pengecek yang sama. Jalur ini belum sematang yang untuk toko.
- Yang diperiksa adalah rancangannya, bukan aplikasi jadinya. Itu juga berlaku untuk 108 kasus tadi: Claude harus menuliskannya lagi sebagai tes di aplikasi asli, dengan database sungguhan. Skrip hasil uji membaca nama tesnya, jadi ia tidak tahu apakah isi tesnya bagus.
- Rancangan yang lengkap belum berarti aplikasinya aman. Sebelum menerima uang sungguhan, minta orang yang paham keamanan ikut memeriksa.
- Pengaturan untuk AI mengurangi kecelakaan, tetapi bukan tembok. Jangan menaruh kunci asli di laptop.
- Uji desain memakai toko contoh di satu layar. Gunanya menunjukkan di mana orang bingung, bukan mengukur kecepatan atau kesalahan aplikasi asli.
- Galerinya berupa gambar kasar, bukan desain visual yang sudah jadi.
- Langkah Figma perlu akun Figma, dan impor variabelnya perlu paket berbayar atau Education. Yang sudah diuji adalah bentuk filenya, belum seluruh langkahnya di aplikasi Figma. Tanpa Figma, design system tetap selesai dalam bentuk file.

## Mengembangkan

```sh
node --test
node skills/play-first/scripts/check-rancangan.mjs contoh/toko-baju-lengkap
```

Kalau mengubah aplikasi toko kue, pasang PostgreSQL, lalu jalankan `npm ci` dan `npm run tes` di `contoh/toko-kue/backend`.

Dibuat oleh Dhanis Al Ghifari bersama Claude Code. Lisensi [MIT](LICENSE).
