# Panduan lengkap

[Kembali ke README](../../README.id.md) · [English](../en/guide.md)

Halaman ini tidak perlu dibaca untuk mulai. Buka kalau kamu ingin tahu lebih banyak tentang satu bagian.

- [Cara lain memasang dan mulai](#cara-lain-memasang-dan-mulai)
- [Dua jalur](#dua-jalur)
- [Aplikasi yang bukan toko](#aplikasi-yang-bukan-toko)
- [Cara kerjanya](#cara-kerjanya)
- [Sepuluh tahap](#sepuluh-tahap)
- [Merancang database dan backend](#merancang-database-dan-backend)
- [Menyambungkan frontend](#menyambungkan-frontend)
- [Tahap desain](#tahap-desain)
- [Design system untuk aplikasi apa saja](#design-system-untuk-aplikasi-apa-saja)
- [Bagaimana rancangannya diperiksa](#bagaimana-rancangannya-diperiksa)
- [Tiga uji untuk setiap kebutuhan](#tiga-uji-untuk-setiap-kebutuhan)
- [Dari rancangan ke aplikasi asli](#dari-rancangan-ke-aplikasi-asli)
- [Yang kamu dapat](#yang-kamu-dapat)
- [Keamanan dan aturan AI](#keamanan-dan-aturan-ai)
- [Apa bedanya](#apa-bedanya)
- [Semua batasannya](#semua-batasannya)
- [Mengubah skill ini](#mengubah-skill-ini)

## Cara lain memasang dan mulai

Supaya bisa dipakai di semua proyek, salin sendiri:

```sh
git clone https://github.com/dhanis-alghifari/play-first.git
mkdir -p ~/.claude/skills
cp -R play-first/skills/play-first ~/.claude/skills/
```

Untuk melihat semua tahap di satu tempat, buka `contoh/toko-baju-lengkap/play/peta.html`. Bahasanya bisa diganti kapan saja, dan permainanmu tidak mengulang dari awal.

![Peta. Cepat jadi paling atas, dan semua tahap ada di bawahnya](peta.png)

## Dua jalur

`/play-first` mulai dari **Cepat jadi**. Kalau kamu ingin memutuskan semuanya sendiri, ketik `/play-first saya mau belajar pelan-pelan`. Untuk memainkan satu tahap saja, ketik namanya, misalnya `/play-first database`.

| | Cepat jadi | Belajar pelan-pelan |
| --- | --- | --- |
| Untuk siapa | Kamu ingin segera punya aplikasi | Kamu ingin paham semua sisinya |
| Yang dimainkan | Lima kejadian paling berisiko, di satu halaman | Sepuluh tahap dan semua kasus uji |
| Salin ke chat | Sekali | Setiap selesai satu tahap |
| Keputusan lain | Diisi Claude, ditandai "ikut saran" | Kamu pilih sendiri |
| Kekurangannya | Kamu belum melihat alasan di balik sarannya | Jauh lebih panjang |

Kamu bisa pindah kapan saja, dan yang sudah diputuskan tidak ditanyakan lagi. Aturan pentingnya sama di kedua jalur: stok tidak boleh minus, satu pesanan tidak bisa dibayar dua kali, dan enam belas pengaman harus ada.

![Lima kejadian dalam satu halaman di jalur Cepat jadi](cepat.png)

## Aplikasi yang bukan toko

Perintah dan jalurnya sama. Yang berbeda ceritanya. Claude bertanya siapa yang memakai aplikasimu, dan kejadian apa yang paling kamu takutkan. Jawabanmu menjadi kejadian pertama di halaman permainan.

![Aplikasi servis AC. Teknisi mendapat 5 rumah, padahal batasnya 4](aplikasi.png)

Claude memilih salah satu dari tujuh jenis ini untuk setiap cerita:

| Jenis | Contohnya |
| --- | --- |
| Dua orang mengambil satu hal | Dua pasien di jam dokter yang sama |
| Satu hal terjadi dua kali | Satu pinjaman buku tercatat dua kali |
| Melewati batas | Cuti yang diajukan lebih banyak dari sisanya |
| Langkahnya dilewati | Pekerjaan ditandai selesai tanpa foto |
| Berubah tanpa riwayat | Nilai berubah, dan tidak ada yang tahu kenapa |
| Dilihat orang yang salah | Rapor dibaca teman sekelas |
| Gagal tanpa kabar | Pengingat tidak terkirim |

Claude hanya menulis kalimatnya. Jalannya kejadian sudah ada di skill ini, dan pengecek memainkannya dengan dan tanpa aturan.

Yang tidak ada di aplikasimu juga tidak ditanyakan. Aplikasi yang tidak menerima uang tidak punya kejadian pembayaran, dan aplikasi untuk satu orang tidak punya kejadian password. Kalau nanti rancangannya berisi pembayaran, pengecek menolaknya sampai ceritanya dibetulkan.

Mau lebih dalam? Minta database atau backend untuk aplikasimu, dan kamu bisa memainkan sampai 16 kejadian. Dua belas tahap di bawah hanya untuk toko.

Lihat [contoh servis AC](../../contoh/jadwal-servis): 12 kebutuhan, 36 kasus, dan 12 query yang sudah diukur. Isinya rancangan dan satu halaman contoh. Aplikasinya belum dibangun.

## Cara kerjanya

Setiap tahap polanya sama:

1. **Cerita.** Satu pertanyaan setiap kali. Kamu selalu boleh menjawab "belum tahu, sarankan saja".
2. **Mainkan** kejadiannya di browser. Layar dan catatannya berdampingan, tanpa SQL.
3. **Putuskan** aturannya setelah melihat akibatnya.
4. **Pahami** istilahnya lewat perumpamaan sehari-hari.
5. **Ceritakan balik** dengan satu kalimatmu sendiri.
6. **Catat dan cek.** Keputusanmu menjadi rancangan, lalu diperiksa otomatis.

| Tanpa aturan | Dengan aturan |
| --- | --- |
| ![Dua orang membayar baju terakhir, stok menjadi minus satu](tanpa-aturan.png) | ![Satu orang mendapat baju, uang orang kedua tidak ditarik](dengan-aturan.png) |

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

![Peta catatan. Kotak yang menyala adalah catatan yang dipakai untuk memesan dan membayar](catatan.png)

Untuk backend, kamu menentukan siapa yang boleh membuka setiap pintu, lalu semua orang mencobanya. Kalau pintunya terlalu longgar, kamu langsung melihat akibatnya.

![Pintu yang terlalu longgar. Pembeli lain bisa membuka pesanan Ani](izin.png)

## Menyambungkan frontend

Frontend adalah bagian yang dilihat dan ditekan orang. Pertama, kamu menentukan setiap hal disimpan di mana: di layar, di HP pembeli, atau di backend. Lalu kamu memainkan enam kejadian. Contohnya, layar sudah menulis "Batal", padahal backend menolak.

![Layar menulis batal, tetapi backend menulis lunas](frontend.png)

Di akhir, kamu melihat setiap halaman dan pintu backend yang dipakainya. Pengecek menolak halaman yang memakai pintu yang tidak ada.

## Tahap desain

Halamannya berasal dari kebutuhanmu sendiri. Setiap kebutuhan yang kamu tandai "Wajib sekarang" mendapat tempat di sebuah halaman. Setelah itu kamu melihat setiap halaman dalam empat keadaan: ada isinya, kosong, memuat, dan gagal.

![Galeri. Tujuh halaman berasal dari kebutuhan toko](galeri.png)

Lalu ada tujuh kejadian kecil dengan tombol, kolom, dan kartu. Misalnya pembeli menekan **Bayar** dan tidak terjadi apa-apa. Kamu yang memilih apa yang harus terlihat.

### Uji desain dengan orang

Kamu tahu letak semua tombol karena kamu yang membuat tokonya. Pembeli baru tidak tahu. Karena itu, skill ini membuat toko kecil yang bisa diklik orang lain.

![Contoh hasil uji dengan data karangan. Tiga dari lima orang berhasil belanja tanpa dibantu](orang.png)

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

## Design system untuk aplikasi apa saja

Bagian ini bisa dipakai untuk aplikasi apa pun: halaman booking, aplikasi kantor, kelas, atau alat kecil untuk diri sendiri. Tahap lainnya tidak perlu dikerjakan.

```text
/play-first design system
```

Masalahnya diperlihatkan dulu. Empat layar dibuat di empat hari. Kamu minta tombolnya jadi hijau, dan tiga layar tetap biru.

![Empat layar aplikasi booking. Satu layar sudah hijau dan tiga layar tertinggal](gaya.png)

1. Mainkan halamannya, lalu pilih warna, huruf, sudut, dan jaraknya.
2. Tempel keputusanmu di chat. Skrip membuat design system dan lembar berisi 13 komponen.
3. Claude menambahkan satu aturan ke proyekmu: **cari dulu di design system, tambahkan kalau belum ada, baru susun halamannya.**
4. Skrip memeriksa halamannya dan menolak warna atau ukuran yang tidak ada di design system.

Ini berlaku untuk HTML dan CSS biasa, juga Tailwind CSS versi 4. Kalau aplikasinya sudah ada, skrip menghitung dulu warna dan ukurannya tanpa mengubah file.

Contoh yang bukan toko: [halaman pesan jam servis AC](../../contoh/jadwal-servis). Halaman itu tidak mengirim pesanan sungguhan.

## Database dan query cepat untuk aplikasi apa saja

Bagian ini juga berlaku untuk aplikasi apa pun yang menyimpan data.

```text
/play-first database
```

Aplikasi biasanya cepat di hari pertama, karena datanya sedikit. Kamu melihat dulu apa yang terjadi setelah datanya 100.000 baris.

![Daftar milik Ani di aplikasi booking. Database membaca 100.000 baris untuk mendapat 12](data.png)

1. Mainkan tujuh kejadian: tiga supaya datanya tetap benar, empat supaya tetap cepat. Kata-katanya mengikuti jenis aplikasimu.
2. Claude menyusun catatan dan hubungannya dari ceritamu.
3. Skrip menolak hubungan antarcatatan yang tidak punya index, kecuali alasannya ditulis.
4. Skrip lain mengisi database sementara dengan data palsu, menjalankan setiap query, lalu menolak yang membaca jauh lebih banyak daripada yang dipakai. Database aslimu tidak disentuh.

Di toko kue, cara ini menemukan pencarian yang membaca seluruh tabel, padahal semua tesnya lulus. Sekarang [87 query-nya sudah diukur](../../contoh/toko-kue/rancangan/hasil-query.md): 86 lulus, dan satu membaca banyak dengan alasan tertulis. Contoh yang bukan toko: [jadwal servis AC](../../contoh/jadwal-servis/rancangan/hasil-query.md).

Pengukurannya perlu PostgreSQL di komputermu. Database lain belum didukung.

## Susunan kode untuk aplikasi apa saja

Kode yang ditaruh asal tetap jalan di hari pertama. Beberapa bulan kemudian, satu aturan tertulis di tiga tempat, dan mengubah satu fitur merusak fitur lain. Jadi susunannya ikut dirancang, tanpa pertanyaan tambahan untukmu.

1. Kalau kamu sudah punya kode, Claude mengikuti bahasa dan foldernya. Kalau belum, sarannya TypeScript.
2. Ukurannya mengikuti aplikasimu: kecil untuk paling banyak tiga fitur tanpa uang, sedang, atau besar mulai sembilan fitur.
3. Setiap aturan dari ceritamu mendapat satu tempat di kode, tertulis di `rancangan/struktur-kode.md`.
4. Saat membangun, sebuah skrip menolak kode yang melewati batasnya. Contohnya halaman yang langsung memanggil database, atau satu fitur yang mengambil isi dalam fitur lain.

| Bahasa | Kerangka yang punya susunan awal |
| --- | --- |
| TypeScript | Fastify, Next.js, NestJS |
| Python | FastAPI, Django |
| Go | Pustaka bawaan |
| PHP | Laravel |
| Java | Spring Boot |
| Rust | axum |

Bahasa lain juga bisa, misalnya C#, Kotlin, Ruby, atau Elixir. Claude menyusun foldernya dari dokumentasi resmi bahasanya. Skripnya hanya bisa memeriksa sebagian: tempat file dan query yang salah tempat. Panggilan antarfitur ditulis BELUM DIUJI, dan Claude menyarankan alat lain untuk itu.

Aturan untuk AI juga memuat SOLID, YAGNI, KISS, dan DRY, dan JavaScript selalu ditulis dengan TypeScript. Supaya hemat, Claude hanya membaca satu panduan inti dan satu lembar bahasa.

Di toko kue, skrip ini menemukan dua query yang ditulis langsung di daftar pintunya, padahal semua tesnya lulus. Keduanya [sudah dipindahkan](../../contoh/toko-kue/rancangan/struktur-kode.md). Toko kue dan halaman contoh servis AC masih JavaScript, karena dibuat sebelum aturan ini.

## Bagaimana rancangannya diperiksa

Setiap kejadian dijalankan dua kali. Tanpa aturan harus gagal, dengan aturan harus berhasil untuk semua pilihannya. Setelah itu seluruh rancangan dicocokkan: setiap kebutuhan harus punya halaman, pintu backend, catatan database, dan cara uji yang benar-benar ada. Yang tertinggal ditolak, lengkap dengan alasannya.

## Tiga uji untuk setiap kebutuhan

Sebelum aplikasinya dibangun, kamu memainkan tiga kasus untuk setiap kebutuhan, termasuk yang soal kecepatan, keamanan, dan cadangan.

| Kasus | Yang dibuktikan | Contoh: "tukar paling lambat 7 hari" |
| --- | --- | --- |
| Positif | Jalan yang biasa berhasil | Hari ke-3, diterima |
| Negatif | Yang tidak boleh memang ditolak | Hari ke-10, ditolak dengan alasannya |
| Batas (edge case) | Garis batasnya benar | Tepat hari ke-7, masih diterima |

![Papan cakupan. Setiap kebutuhan punya kasus positif, negatif, dan batas](uji.png)

Contoh toko baju punya 36 kebutuhan dan 108 kasus, semuanya bisa dimainkan. Rancangannya ditolak kalau ada kebutuhan yang belum punya ketiga kasus itu, atau kasusnya belum dimainkan. Di jalur Cepat jadi, kasusnya tetap ditulis, tetapi tidak harus kamu mainkan. Claude harus menjadikannya tes saat membangun. Kalau satu kasus diubah, hanya kasus itu yang dimainkan lagi.

## Dari rancangan ke aplikasi asli

Rancangan bukan akhirnya. Setelah kamu setuju membangun, setiap kasus menjadi tes di aplikasi asli dengan nomor yang sama. Sebuah skrip lalu mencocokkan hasil tesnya dengan rancanganmu: mana yang lulus, mana yang baru sebagian, dan mana yang belum ada tesnya.

Aplikasinya dibuat satu langkah setiap kali:

1. Claude membagi rancangan menjadi langkah kecil, paling banyak tiga kebutuhan per langkah. Langkah pertama selalu halaman yang bisa kamu buka.
2. Claude membuat satu langkah. Langkah itu baru boleh disebut siap kalau semua kasusnya lulus tes.
3. Kamu mencobanya, lalu menceritakan hasilnya. Langkahnya baru selesai setelah itu, dan kata-katamu dicatat di `rancangan/langkah.md`.
4. Kalau perubahan baru merusak langkah lama, `/play-first` menunjukkannya dan memperbaikinya dulu.

Kalau ada yang gagal, kamu tidak mendapat pesan error mentah. Claude menyebutkan apa yang terjadi, apakah datamu aman, dan satu hal yang perlu kamu lakukan.

Contoh toko kue sekarang menjadi [aplikasi sungguhan](../../contoh/toko-kue/backend), lengkap dengan halaman, backend, dan database PostgreSQL.

![Tiga halaman toko kue di HP: rak dengan tanggal kirim, keranjang, dan pesanan yang sudah lunas](../toko-kue.png)

Tesnya membuka halaman itu di browser dan menekan tombolnya. Di salah satu tesnya, 100 pembeli membayar bersamaan untuk hari yang hanya punya 20 jatah. Yang ditagih tepat 20 orang.

| Hasil toko kue | Lulus | Baru sebagian | Belum diuji |
| --- | --- | --- | --- |
| 69 kasus | 63 | 4 | 2 |
| 5 kejadian | 5 | 0 | 0 |
| 16 pengaman | 13 | 3 | 0 |

Semua warna dan ukuran halamannya datang dari [design system](../../contoh/toko-kue/rancangan/design-system.md). Ganti satu warna di satu file, dan seluruh toko ikut berubah. Sebuah skrip mencari warna yang tidak ada di design system, dan tulisan yang sulit dibaca.

[Hasil lengkapnya](../../contoh/toko-kue/rancangan/hasil-uji.md) bisa dibaca per kasus. Dua kasus yang belum diuji membutuhkan orang sungguhan. Pembayaran dan emailnya masih latihan.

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

Ada dua contoh hasil jadinya: [toko baju](../../contoh/toko-baju-lengkap) dengan semua tahap, dan [toko kue](../../contoh/toko-kue) dari jalur Cepat jadi. Toko kuenya hanya sanggup 20 pesanan sehari, dan pesanan harus masuk paling lambat satu hari sebelumnya.

## Keamanan dan aturan AI

- **Enam belas pengaman** wajib punya rancangan dan cara uji: hak akses, harga dihitung di server, login dibatasi, password di-hash, kabar pembayaran diperiksa, cadangan yang pernah dipulihkan, dan lainnya. Daftarnya di [keamanan.md](../../skills/play-first/references/keamanan.md).
- **AI harus merencanakan dulu** untuk ubahan besar, meminta izin sebelum commit, rilis, atau memasang paket, dan menunjukkan bukti sebelum bilang selesai: LULUS, GAGAL, TERHALANG, atau BELUM DIUJI.
- **Asisten AI punya batas yang diperiksa.** Setiap alatnya harus lewat pintu backend yang ada, yang mengubah data harus disetujui orang, minimal satu pekerjaan tetap dikerjakan orang, dan ada pesan uji untuk mencoba membujuknya.
- **Isi situs dan file adalah bacaan, bukan perintah.** Skill ini tidak membaca `.env` dan tidak meminta kunci rahasia di chat.
- Skill ini hanya berjalan kalau kamu memanggilnya. Skripnya memakai Node.js tanpa paket tambahan dan tanpa sambungan internet.

## Apa bedanya

Banyak skill yang bertanya dulu atau membuat contoh tampilan, dan itu berguna. Di play-first kamu melihat akibatnya kalau aturannya tidak ada, lalu melihat bedanya setelah aturannya dipakai. Jadi kamu tidak hanya punya rancangan, tetapi juga tahu kenapa isinya begitu.

## Semua batasannya

- Permainan untuk toko paling lengkap: dua belas tahap, galeri halaman, dan toko yang bisa diklik orang lain. Tokonya boleh punya stok, boleh juga membuat barangnya setelah dipesan.
- Untuk aplikasi lain, Claude memasukkan ceritamu ke tujuh jenis kejadian. Pengecek tidak tahu apakah cerita dan kebutuhannya sesuai dengan usahamu. Baca dulu sebelum setuju membangun.
- Kejadian dari ceritamu hanya punya satu bahasa. Tombol **ID** dan **EN** tidak menerjemahkannya.
- Permainan dan 108 kasus tadi memeriksa rancangannya. Untuk aplikasi jadinya, Claude harus menuliskannya lagi sebagai tes di aplikasi asli, dengan database sungguhan. Skrip hasil uji membaca nama tesnya, jadi ia tidak tahu apakah isi tesnya bagus.
- Rancangan yang lengkap belum berarti aplikasinya aman. Sebelum menerima uang sungguhan, minta orang yang paham keamanan ikut memeriksa.
- Pengaturan untuk AI mengurangi kecelakaan, tetapi bukan tembok. Jangan menaruh kunci asli di laptop.
- Uji desain memakai toko contoh di satu layar. Gunanya menunjukkan di mana orang bingung, bukan mengukur kecepatan atau kesalahan aplikasi asli.
- Pengukur query menghitung baris yang dibaca dengan data palsu. Ia tidak mengukur banyak orang yang memakai bersamaan, dan hanya mendukung PostgreSQL.
- Pemeriksa susunan kode membaca teks kodenya. Ia menemukan arah yang salah, tetapi tidak bisa menilai apakah SOLID, YAGNI, KISS, dan DRY sudah terpenuhi. Kode yang mirip atau terlalu panjang hanya ditandai.
- Galerinya berupa gambar kasar, bukan desain visual yang sudah jadi.
- Langkah Figma perlu akun Figma, dan impor variabelnya perlu paket berbayar atau Education. Yang sudah diuji adalah bentuk filenya, belum seluruh langkahnya di aplikasi Figma. Tanpa Figma, design system tetap selesai dalam bentuk file.

## Mengubah skill ini

```sh
node --test
node skills/play-first/scripts/check-rancangan.mjs contoh/toko-baju-lengkap
```

Kalau mengubah aplikasi toko kue, pasang PostgreSQL, lalu jalankan `npm ci` dan `npm run tes` di `contoh/toko-kue/backend`.
