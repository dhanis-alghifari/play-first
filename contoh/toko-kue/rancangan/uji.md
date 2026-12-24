# Uji kebutuhan

Setiap kebutuhan di SPEC.md punya tiga kasus: positif, negatif, dan batas. Contoh ini memakai jalur "Cepat jadi", jadi kasusnya belum dimainkan dan harus menjadi tes saat aplikasinya dibangun. Tes backend-nya sudah ada, dan hasilnya di [hasil-uji.md](hasil-uji.md). Anda tetap bisa memainkannya di `play/uji/index.html`.

## Kasus

| Kebutuhan | Jenis | Keadaan | Yang dilakukan | Harus terjadi | Tidak boleh terjadi |
|---|---|---|---|---|---|
| FR-1 | positif | Hari Jumat penuh, Sabtu masih ada jatah | Buka rak toko dan lihat tanggalnya | Kue dan harganya tampil, Jumat bertanda penuh, Sabtu bisa dipilih | Semua tanggal terlihat sama |
| FR-1 | negatif | Nastar sudah disembunyikan penjual | Buka rak toko | Nastar tidak ada di rak | Nastar masih bisa dipesan |
| FR-1 | batas | Hari Sabtu tersisa tepat 1 jatah | Lihat tanggal Sabtu | Sabtu masih bisa dipilih | Sabtu bertanda penuh terlalu cepat |
| FR-2 | positif | Ani belum punya akun | Daftar, keluar, lalu masuk lagi | Ani masuk dan melihat Pesanan saya | Ani diminta mendaftar lagi |
| FR-2 | negatif | Ani sudah punya akun | Masuk dengan password yang salah | Muncul "Email atau password salah" | Pesannya menyebut bahwa hanya password yang salah |
| FR-2 | batas | Email Ani tersimpan dengan huruf kecil | Masuk dengan ANI@CONTOH.TEST | Ani masuk ke akun yang sama | Terbuat dua akun untuk satu email |
| FR-3 | positif | Hari ini Kamis | Pilih tanggal Sabtu | Sabtu tersimpan di pesanan | Pesanan dibuat tanpa tanggal |
| FR-3 | negatif | Hari ini Sabtu | Kirim pesanan untuk hari ini tanpa lewat tombol | Ditolak dengan penjelasan paling lambat 1 hari sebelumnya | Pesanan mendadak masuk karena tombolnya saja yang dikunci |
| FR-3 | batas | Jam toko Jumat pukul 23.59 | Pilih tanggal Sabtu dan buat pesanan | Masih diterima karena harinya belum berganti | Ditolak padahal masih 1 hari sebelumnya |
| FR-4 | positif | Ani memesan kue ulang tahun | Tulis "Selamat ulang tahun, Dina" | Tulisannya terlihat di pesanan dan di daftar penjual | Penjual harus menanyakannya lewat chat |
| FR-4 | negatif | Ani menulis 201 huruf | Buat pesanan | Ditolak, kolomnya ditandai, dan tulisannya masih ada | Tulisannya dipotong diam-diam |
| FR-4 | batas | Ani menulis tepat 200 huruf dengan emoji | Buat pesanan | Diterima dan tampil lengkap | Huruf terakhir hilang |
| FR-5 | positif | Keranjang Ani berisi satu kue | Pilih Bandung, isi alamat, buat pesanan | Ongkir terlihat sebelum membayar, dan totalnya sama di pesanan | Ongkir baru muncul setelah uang ditarik |
| FR-5 | negatif | Keranjang Ani berisi satu kue | Buat pesanan tanpa alamat | Ditolak, dan kolom alamat ditandai | Pesanan dibuat tanpa tujuan |
| FR-5 | batas | Internet putus setelah Ani menekan Pesan | Tekan Pesan sekali lagi | Tetap ada satu pesanan | Ani punya dua pesanan |
| FR-6 | positif | Pesanan Ani Rp250.000 menunggu bayar, Sabtu masih ada jatah | Bayar pesanan | Pesanan lunas dan jatah Sabtu berkurang satu | Jatah Sabtu tidak berubah |
| FR-6 | negatif | Batas memesan untuk Sabtu sudah lewat | Bayar pesanan untuk Sabtu | Uang tidak ditarik, dan tanggal terdekat ditampilkan | Uang masuk untuk kue yang tidak sempat dibuat |
| FR-6 | batas | Internet Ani lambat | Tekan Bayar dua kali dengan cepat | Uang ditarik sekali dan jatah berkurang satu | Jatah berkurang dua untuk satu pesanan |
| FR-7 | positif | Hari Sabtu penuh, pesanan Ani belum dibayar | Pindahkan ke Minggu, lalu bayar | Pesanan menjadi untuk Minggu dan lunas | Ani harus mengisi semuanya dari awal |
| FR-7 | negatif | Hari Minggu libur | Pindahkan pesanan ke Minggu | Ditolak, dan tanggal lama tetap dipakai | Pesanan kehilangan tanggalnya |
| FR-7 | batas | Pesanan Ani baru saja lunas di HP lain | Pindahkan tanggalnya dari layar lama | Ditolak karena sudah dibayar, dan jatahnya tidak berubah | Jatah di dua tanggal ikut terpakai |
| FR-8 | positif | Pesanan Ani belum dibayar | Batalkan pesanan | Statusnya menjadi batal dan masih terlihat di daftar | Pesanan hilang tanpa catatan |
| FR-8 | negatif | Pesanan Ani sudah lunas | Batalkan pesanan | Ditolak, dan muncul cara menghubungi penjual | Pesanan batal, tetapi uangnya tertahan |
| FR-8 | batas | Pembayaran sedang berjalan, jatah sudah diambil | Batalkan dari dua HP bersamaan | Jatah dibuka tepat satu kali | Jatah bertambah dua |
| FR-9 | positif | Ani punya dua pesanan | Buka Pesanan saya | Dua pesanan tampil dengan tanggal dan statusnya | Hanya pesanan terbaru yang terlihat |
| FR-9 | negatif | Budi masuk dengan akunnya sendiri | Buka alamat web pesanan milik Ani | Muncul "Pesanan tidak ditemukan" | Alamat dan nomor HP Ani terlihat |
| FR-9 | batas | Ani belum pernah memesan | Buka Pesanan saya | Muncul "Belum ada pesanan" dan tombol Lihat barang | Halaman error karena daftarnya kosong |
| FR-10 | positif | Ani lupa password | Minta tautan, lalu buat password baru | Ani masuk dengan password baru | Password lama masih bisa dipakai |
| FR-10 | negatif | Email itu tidak terdaftar | Minta tautan untuk email itu | Pesannya sama dengan email yang terdaftar | Pesannya membocorkan siapa yang punya akun |
| FR-10 | batas | Tautannya sudah dipakai sekali | Buka tautan yang sama lagi | Ditolak, dan ada tombol Kirim lagi | Password bisa diganti lagi dengan tautan lama |
| FR-11 | positif | Brownies dijual Rp95.000 | Ubah harganya menjadi Rp99.000 | Rak menampilkan Rp99.000 | Pesanan lama ikut naik harganya |
| FR-11 | negatif | Penjual salah ketik | Isi harga dengan 0 | Ditolak dan harga lama tetap dipakai | Kue dijual gratis |
| FR-11 | batas | Ani sudah memesan dengan harga lama, belum membayar | Ubah harga, lalu Ani membayar | Ani membayar harga saat memesan | Ani ditagih harga baru tanpa diberi tahu |
| FR-12 | positif | Batas hari Minggu 20 pesanan | Tandai Minggu sebagai hari libur | Minggu tidak bisa dipilih lagi di toko | Pembeli masih bisa memesan untuk Minggu |
| FR-12 | negatif | Hari Sabtu sudah terisi 15 pesanan | Turunkan batas Sabtu menjadi 10 | Ditolak, dan tertulis sudah ada 15 pesanan | Lima pesanan yang sudah dibayar hilang |
| FR-12 | batas | Hari Sabtu sudah terisi 15 pesanan | Turunkan batas Sabtu menjadi tepat 15 | Diterima, dan Sabtu langsung penuh | Masih ada satu pesanan yang bisa masuk |
| FR-13 | positif | Dua pesanan lunas untuk Sabtu, masing-masing satu brownies | Buka daftar untuk Sabtu | Tertulis 2 brownies dan permintaan khususnya | Penjual harus menjumlahkan sendiri |
| FR-13 | negatif | Satu pesanan untuk Sabtu belum dibayar | Buka daftar untuk Sabtu | Pesanan itu tidak ikut dihitung | Kue dibuat untuk pesanan yang belum dibayar |
| FR-13 | batas | Belum ada pesanan untuk Senin | Buka daftar untuk Senin | Muncul "Belum ada yang harus dibuat untuk hari ini" | Daftar hari sebelumnya yang tampil |
| FR-14 | positif | Pesanan 101 sudah lunas | Tandai dikirim | Status Ani berubah menjadi Dikirim | Status hanya berubah di layar penjual |
| FR-14 | negatif | Pesanan 102 belum dibayar | Tandai dikirim | Ditolak dan statusnya tetap Menunggu bayar | Kue dikirim sebelum uangnya masuk |
| FR-14 | batas | Pesanan 101 sudah ditandai dikirim | Tekan Tandai dikirim sekali lagi | Statusnya tetap, dan tidak ada kabar kedua | Ani mendapat dua kabar |
| FR-15 | positif | Ani baru saja membayar | Kabar lunas tiba dari layanan pembayaran | Pesanan lunas, lalu Ani dan penjual mendapat email | Penjual harus memeriksa rekening sendiri |
| FR-15 | negatif | Seseorang mengirim kabar lunas palsu | Terima kabar tanpa tanda tangan yang benar | Ditolak, dan statusnya ditanyakan ke layanan pembayaran | Pesanan menjadi lunas tanpa uang |
| FR-15 | batas | Ani membayar Jumat 23.58, kabarnya tiba Sabtu 00.03 | Terima kabar lunas untuk hari Sabtu | Pesanan tetap lunas karena jatahnya sudah disisihkan | Pesanan ditolak padahal Ani membayar tepat waktu |
| FR-16 | positif | Pesanan Ani batal, lalu uangnya masuk | Terima kabar lunas yang terlambat | Satu pengembalian uang dibuat dan pesanan tetap batal | Uang Ani tertahan di toko |
| FR-16 | negatif | Pembayaran Ani gagal | Terima kabar gagal | Tidak ada pengembalian uang yang dibuat | Toko mengirim uang yang tidak pernah masuk |
| FR-16 | batas | Kabar terlambat yang sama tiba dua kali | Terima keduanya | Uang dikembalikan tepat satu kali | Uang Ani dikembalikan dua kali |
| FR-17 | positif | Pesanan belum dibayar selama 24 jam | Biarkan batas waktunya lewat | Pesanan menjadi batal sendiri | Pesanan menunggu selamanya |
| FR-17 | negatif | Pesanan sudah lunas sejak kemarin | Biarkan 24 jam lewat | Pesanan tetap lunas | Pesanan yang sudah dibayar ikut batal |
| FR-17 | batas | Jumat pukul 20.00, Ani memesan untuk Sabtu | Biarkan sampai lewat pukul 23.59 | Pesanan batal saat batas memesannya lewat, tidak menunggu 24 jam | Pesanan masih bisa dibayar pada hari Sabtu |
| NFR-1 | positif | Toko berisi 20 kue | Buka di HP dengan internet 4G | Daftar kue tampil dalam 3 detik | Layar kosong lebih dari 3 detik |
| NFR-1 | negatif | Satu foto gagal dimuat | Buka rak toko | Kue lain tetap tampil, dan yang gagal memakai kotak polos | Seluruh rak ikut gagal |
| NFR-1 | batas | Toko berisi 5.000 kue latihan | Buka di HP dengan internet 4G | 24 kue pertama tetap tampil dalam 3 detik | Semua 5.000 kue dimuat sekaligus |
| NFR-2 | positif | Penjual masuk dengan akunnya | Buka pesanan Ani | Isi pesanan dan alamat kirim terlihat | Penjual tidak tahu harus mengirim ke mana |
| NFR-2 | negatif | Budi masuk sebagai pembeli | Kirim permintaan untuk mengubah jatah hari Sabtu | Ditolak backend, dan jatahnya tidak berubah | Berhasil karena hanya tombolnya yang disembunyikan |
| NFR-2 | batas | Halaman pesanan Ani masih terbuka di HP lama | Keluar dari akun, lalu muat ulang di HP lama | Diminta masuk lagi | Alamat Ani masih terlihat di HP lama |
| NFR-3 | positif | 100 pembeli membuka toko bersamaan | Buka rak toko | Semua melihat daftar kue dalam 3 detik | Sebagian mendapat halaman error |
| NFR-3 | negatif | Hari Sabtu sudah terisi 20 dari 20 | Sepuluh pembeli membayar untuk Sabtu | Semua ditolak tanpa uang ditarik | Ada pesanan ke-21 |
| NFR-3 | batas | Hari Sabtu masih kosong, batasnya 20 | 100 pembeli membayar bersamaan | Tepat 20 pesanan lunas | Pesanan ke-21 ikut lunas |
| NFR-4 | positif | Ada cadangan dari tadi malam | Pulihkan ke server baru | Toko hidup lagi dalam 4 jam | Tidak ada yang tahu caranya |
| NFR-4 | negatif | File cadangan rusak | Jalankan pemeriksaan cadangan | Penjual dikabari bahwa cadangannya rusak | Kerusakannya baru ketahuan saat dibutuhkan |
| NFR-4 | batas | Server hilang tepat sebelum cadangan malam ini | Pulihkan cadangan kemarin | Yang hilang paling banyak satu hari, dan pembayarannya dicocokkan lagi | Jatah hari Sabtu terisi dobel karena pesanan yang hilang |
| NFR-5 | positif | Lima orang baru memegang HP | Minta mereka memesan kue untuk Sabtu | Minimal 4 orang berhasil tanpa bertanya | Pemilik toko membantu menekan tombol |
| NFR-5 | negatif | Satu orang memilih tanggal yang penuh | Lihat apa yang terjadi | Tanggalnya tidak bisa ditekan dan tertulis penuh | Tombolnya diam tanpa penjelasan |
| NFR-5 | batas | Hanya 3 dari 5 orang yang berhasil | Bandingkan dengan targetnya | Belum tercapai, dan satu perbaikan dipilih sebelum mencoba lagi | Dibulatkan menjadi berhasil |
| NFR-6 | positif | Pembeli berada di Jayapura, jamnya WIT | Pilih tanggal di toko | Batasnya tertulis dan dihitung dalam WIB | Batasnya bergeser dua jam |
| NFR-6 | negatif | Jam HP Ani dimundurkan satu hari | Pesan untuk tanggal yang batasnya sudah lewat | Ditolak karena backend memakai jam toko | Pesanan diterima karena jam HP-nya mundur |
| NFR-6 | batas | Server memakai jam UTC, di toko sudah Sabtu pukul 00.01 | Pesan untuk hari Sabtu | Ditolak karena di toko harinya sudah berganti | Masih diterima karena di server masih Jumat |
