# Ide skill: play-first

Membawa pemula dari ide toko online sampai aplikasinya dibangun satu langkah setiap kali.
Prinsipnya: mainkan dulu aplikasinya, baru dibangun. Contoh pertamanya toko online.
Contoh utama: toko online baju. Semua contoh harus tentang toko online.

## Alurnya
1. Cerita. Maksimal lima pertanyaan, satu per giliran, bahasa sehari-hari. Selalu ada pilihan "belum tahu, sarankan saja".
2. Pilih. Tunjukkan dua tampilan toko yang berbeda, rekomendasikan satu, lalu tunggu pilihan pengguna.
3. Mainkan. Mulai dari belanja normal sampai berhasil. Setelah itu munculkan masalah di alur yang sama, satu per satu.
   Untuk toko baju, mulai dengan tiga kejadian: dua orang membeli stok terakhir, tombol bayar ditekan dua kali, dan pembayaran masuk setelah pesanan dibatalkan. Kejadian lain ditawarkan setelahnya, misalnya harga berubah, produk dihapus, atau pesanan orang lain terbuka. Untuk jenis toko lain, sesuaikan kejadiannya dengan cerita pengguna.
4. Putuskan. Tunjukkan akibat setiap pilihan, lalu pengguna yang memilih. Bedakan "dipilih pengguna" dari "ikut saran".
5. Pahami. Setelah setiap keputusan, jelaskan dengan perumpamaan sehari-hari: istilahnya, apa yang dicatat di database, dan apa yang dicek backend.
6. Susun. SPEC.md berisi apa yang aplikasi lakukan (FR), seberapa baik aplikasi bekerja (NFR), dan cara mengeceknya. PLAN.md berisi desain database, desain backend, tampilan, dan cara semuanya terhubung. SQL hanya di schema.sql untuk AI. Jangan membangun aplikasi sebelum pengguna setuju.
7. Lanjutkan. Kalau SPEC.md sudah ada, tunjukkan yang sudah ada, yang wajib aman, dan yang perlu diputuskan. Jangan mulai dari awal.

## Halaman permainan
- play/index.html untuk orang yang tidak bisa koding, bisa dibuka langsung tanpa server.
- Satu kejadian per halaman: lihat, putuskan, lalu lihat hasilnya.
- Layar toko dan catatan database berdampingan, tanpa SQL.
- Selalu ada petunjuk tombol mana yang ditekan. Tombol Kembali mundur satu langkah.

## Teknis
- Logika kejadian ada di play/model.js, berupa skrip biasa supaya bisa dibuka langsung di browser, dan dipakai juga oleh pengecek.
- scripts/check-play.mjs menjalankan setiap kejadian dua kali. Tanpa aturan harus gagal, dengan aturan harus berhasil. Setiap keputusan harus tercatat di SPEC.md.
- Setiap kejadian juga menjadi tes wajib untuk aplikasi aslinya nanti.
- Skill disimpan di skills/play-first dan hanya berjalan kalau dipanggil. Pakai Node tanpa dependensi.

## Keputusan setelah rencana
1. Setiap kejadian ditulis sebagai kondisi awal, aksi, dan hasil wajib. Aplikasi asli nanti harus lulus tes yang sama dengan database sungguhan.
2. Aturan wajib dipisahkan dari pilihan bisnis. Akses pesanan, bayar ganda, dan stok tidak minus wajib aman dan tidak bisa dimatikan. Pengguna tetap memainkan dan memahami alasannya.
3. Mesin permainan dibuat tetap dan sudah diuji. AI hanya mengisi produk, teks, tampilan, dan kejadian. Versi pertama khusus toko barang yang punya stok.
4. Halaman permainan punya tombol "Salin keputusan saya" untuk ditempel ke chat.

## Lima kasus tes untuk pengecek
1. Kejadian gagal tanpa aturan dan berhasil dengan aturan: diterima.
2. Kejadian sudah berhasil tanpa aturan: ditolak, karena tidak membuktikan apa-apa.
3. Kejadian masih gagal dengan aturan: ditolak.
4. Keputusan tidak tercatat di SPEC.md: ditolak, dan ID kejadiannya disebut.
5. Tidak ada kejadian sama sekali: ditolak.

Untuk kasus yang ditolak, tes harus memeriksa alasan penolakannya, bukan hanya statusnya. Jadi kalau pengeceknya belum ada, kelima tes harus gagal.
Lokasi tes: tests/check-play.test.mjs. Lokasi pengecek nanti: skills/play-first/scripts/check-play.mjs.

## Versi 2: semua sisi
Versi pertama hanya memainkan database dan backend. Versi 2 memakai prinsip yang sama untuk semua sisi, supaya pengguna tidak hanya mendapat rancangan, tetapi juga mengerti pelan-pelan.

1. Urutannya: kebutuhan, tampilan, design system, database, backend dan keamanan, frontend, desain sistem, tech stack, struktur kode dan aturan AI, infra. Tech stack ada setelah database dan sistem, karena alat dipilih setelah kebutuhannya jelas.
2. Setiap tahap punya permainan siap pakai di assets/kejadian. AI hanya menulis play/toko.json, lalu siapkan.mjs yang menyusun halamannya. Hasilnya lebih pasti daripada meminta AI menulis permainan dari nol.
3. Dua mesin tetap: index.html untuk kejadian, pilihan.html untuk membandingkan tampilan, gaya, dan tech stack. peta.html menghubungkan semuanya.
4. Di akhir setiap tahap, pengguna menceritakan balik dengan satu kalimat. Tidak dinilai, dan boleh dilewati.
5. Database tetap di folder play, supaya permainan dari versi pertama bisa dilanjutkan.
6. check-rancangan.mjs memeriksa hubungan antar dokumen, enam belas pengaman, kontras warna, dan kunci rahasia yang tercecer.
7. Aturan AI untuk proyek pengguna: ukuran ubahan, izin, dan bukti sebelum selesai.
8. Dua tahap tambahan ditawarkan hanya kalau perlu: kasir, gudang, dan tim, lalu asisten AI. Pengecek melewatinya kalau tidak dipakai. Yang dirancang di tahap asisten adalah batasnya, bukan kepintarannya: apa yang dikerjakan sendiri, apa yang disetujui orang, dan siapa yang tahu kalau gagal.
9. Toko yang membuat barangnya setelah dipesan memakai mesin yang sama dengan `pesanDulu` di toko.json. Yang diperebutkan adalah jatah per hari, bukan stok. Penyesuaiannya hanya di assets/kejadian/pesan-dulu, supaya toko berstok tidak ikut berubah. Untuk usaha selain toko ada references/usaha-lain.md. Kejadiannya ditulis dari cerita pengguna dan diperiksa pengecek yang sama.
10. Setiap FR dan NFR punya kasus positif, negatif, dan batas di rancangan/uji.md. Semuanya dimainkan di play/uji sebelum membangun, dan pengecek menolak yang kurang.
11. Tampilan dan design system punya bagian 2 di desain.html. Halamannya berasal dari kartu kebutuhan yang wajib, bukan dari contoh umum, dan setiap komponen dilihat juga saat memuat, habis, salah, atau kosong.
12. Figma tidak wajib. tokens.json tetap sumber utamanya, figma.mjs hanya mengirim dan membandingkan, dan pengguna yang memutuskan perubahan mana yang dibawa pulang.
13. Desain diuji orang yang belum pernah melihatnya, di play/orang. Targetnya dari nfr-mudah. Yang dibantu tidak dihitung berhasil, desain yang berubah memulai putaran baru, dan yang belum diuji ditulis belum diuji.
14. Ada dua jalur, dan yang utama "Cepat jadi" (lihat nomor 20). "Cepat jadi" memainkan lima kejadian paling berisiko di play/cepat dan menyalin sekali; keputusan lain diisi saran.mjs dan ditandai ikut saran. "Belajar pelan-pelan" adalah semua tahap inti. Aturan wajib, pengaman, dan kasus uji sama di keduanya. Keputusan dari jalur cepat dititipkan ke halaman tahapnya, supaya pindah jalur tidak mengulang.
15. Database dan backend punya bagian 2 di rancang.html. Pengguna ikut merancang: membongkar nota menjadi catatan, menghubungkannya, lalu menentukan siapa boleh membuka pintu yang mana. Peta catatan dan daftar pintunya berasal dari kartu kebutuhan yang wajib.
16. Frontend adalah tahap sendiri setelah backend, karena halaman baru bisa disambungkan kalau pintunya sudah ada. Isinya perilaku layar, bukan warna: di mana data disimpan, apa yang terlihat saat ada gangguan, dan halaman mana memakai pintu mana.
17. Setelah pengguna setuju membangun, setiap kasus menjadi tes di aplikasi asli dengan nomor yang sama. hasil-uji.mjs tidak menjalankan tes, hanya mencocokkan hasilnya dengan rancangan, dan membedakan LULUS, BARU SEBAGIAN, BELUM DIUJI, dan GAGAL. Contohnya contoh/toko-kue, dengan backend dan layar yang asli. Pembayaran dan emailnya latihan.
18. Design system tidak berhenti di rancangan. gaya.mjs menulis tokens.json menjadi variabel CSS, lalu menolak warna, ukuran, dan jarak yang diketik sendiri di kode halaman. Pengecualian harus punya alasan yang tertulis.
19. Design system berlaku untuk aplikasi apa saja, dan selalu didahulukan. play/gaya tidak membutuhkan toko.json. gaya.mjs mulai membuat berkasnya dari empat pilihan, lembar memberi komponen awal, dan hitung memperlihatkan keadaan aplikasi yang sudah ada. Aturan di CLAUDE.md proyek membuat AI mencari komponen dulu, menambahkannya kalau belum ada, baru menyusun halaman.
20. Pintu masuknya satu. /play-first langsung ke Cepat jadi tanpa menanyakan jalur atau menunjukkan daftar tahap. Tahap lain, uji dengan orang, dan Figma ditawarkan satu per satu, hanya saat ceritanya membutuhkan. Panduan per tahap ada di references/per-tahap.md. README hanya berisi yang dibutuhkan untuk mulai; sisanya di docs/en/guide.md dan docs/id/panduan.md.
21. Database dan query cepat berlaku untuk aplikasi apa saja, dan masuk lewat pintu yang sama. play/data memakai kata dari play/aplikasi.json, bukan toko.json. query.mjs cek menolak relasi tanpa index, dan query.mjs ukur menjalankan query di database sementara yang diisi data palsu. Yang dinilai jumlah baris yang dibaca, bukan waktunya. Query yang belum diukur tidak disebut selesai, dan pengecualian harus punya alasan yang tertulis.
22. Aplikasinya mengikuti keinginan pengguna, bukan sebaliknya. Aplikasi yang bukan toko memakai jalan utama yang sama, dengan play/aplikasi.json sebagai sumber ceritanya. AI hanya menulis kalimat dan memilih pola; jalannya kejadian ada di assets/kejadian/pola.js, supaya setiap cerita pasti gagal tanpa aturan dan berhasil dengan aturan. Minimal satu kejadian harus dari cerita pengguna, dan setiap kejadian itu harus punya tempat di PLAN.md. Ciri (akun, pengelola, uang, rebutan) menentukan kejadian dan pengaman yang berlaku, dan pengecek mencocokkannya dengan isi rancangan. Panduannya references/jalur-aplikasi.md, dan contohnya contoh/jadwal-servis.
23. Susunan kode dirancang, bukan dibiarkan terjadi. susunan.mjs memilih bahasa dari kode yang ada dan ukuran dari ciri aplikasinya, lalu menulis rancangan/struktur-kode.md. Peran setiap folder ditulis di tabel, jadi aturan batasnya satu untuk enam bahasa, dan susunan milik kerangka tetap diikuti. Panduannya dipisah: satu inti dan satu lembar per bahasa, dan yang dibaca hanya dua file itu. Bahasa di luar enam itu tetap dilayani lewat references/kode-lain.md; import-nya tidak bisa dibaca, jadi hasil terbaiknya BARU SEBAGIAN. Yang bisa dibuktikan ditolak, yang hanya tanda disebut "perlu dilihat". Kode baru mengikuti SOLID, YAGNI, KISS, dan DRY, dan JavaScript selalu TypeScript.
24. Janjinya sampai aplikasi jadi, satu langkah setiap kali, dan perintahnya tetap satu. lanjut.mjs membaca keadaan proyek dan hanya menyebut satu hal berikutnya. Langkah baru siap kalau tiga kasus dari setiap kebutuhannya LULUS, dan baru selesai setelah pengguna mencobanya sendiri. Langkah lama yang tesnya rusak didahulukan.
25. Pengguna tidak pernah menerima pesan error mentah. Isinya apa yang terjadi, akibatnya, dan satu hal yang harus dilakukan. Skrip memakai galat.mjs, dan aplikasi yang dibangun mengikuti aturan di CLAUDE.md proyek.
