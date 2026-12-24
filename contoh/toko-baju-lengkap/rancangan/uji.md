# Uji kebutuhan

Setiap kebutuhan di SPEC.md diuji dengan tiga kasus. **Positif**: jalan yang biasa harus berhasil. **Negatif**: yang tidak boleh harus ditolak. **Batas** (edge case): tepat di garis batas, ditekan dua kali, atau datang bersamaan.

Kasus ini dimainkan di `play/uji/index.html`. Yang diuji di sana adalah rancangannya. Saat aplikasi dibangun, setiap baris menjadi tes di aplikasi yang asli.

## Kasus

| Kebutuhan | Jenis | Keadaan | Yang dilakukan | Harus terjadi | Tidak boleh terjadi |
|---|---|---|---|---|---|
| FR-1 | positif | Ada tiga baju linen yang dijual | Cari "linen" | Tiga baju linen muncul dengan harga dan sisa stoknya | Baju yang bukan linen ikut muncul |
| FR-1 | negatif | Tidak ada baju bernama "sepatu" | Cari "sepatu" | Muncul "Belum ada baju yang cocok" dan tombol Lihat semua | Layar kosong tanpa penjelasan |
| FR-1 | batas | Kemeja Linen M tersisa tepat 1 | Buka Detail baju | Ukuran M masih bisa dipilih dan tertulis sisa 1 | Tertulis habis karena angkanya kecil |
| FR-2 | positif | Ani belum punya akun | Daftar, keluar, lalu masuk lagi | Ani masuk dan melihat halaman Pesanan saya | Ani diminta mendaftar lagi |
| FR-2 | negatif | Ani sudah punya akun | Masuk dengan password yang salah | Ditolak dengan pesan "Email atau password salah" | Pesannya menyebut bahwa hanya password yang salah |
| FR-2 | batas | Email Ani tersimpan dengan huruf kecil | Masuk dengan huruf besar: ANI@CONTOH.TEST | Ani tetap masuk ke akun yang sama | Terbuat dua akun untuk satu email |
| FR-3 | positif | Keranjang Ani berisi satu kemeja | Pilih kota Bandung, isi alamat, buat pesanan | Ongkir terlihat sebelum membayar, dan totalnya sama di pesanan | Ongkir baru muncul setelah uang ditarik |
| FR-3 | negatif | Keranjang Ani berisi satu kemeja | Buat pesanan tanpa alamat | Ditolak, dan kolom alamat ditandai | Pesanan tetap dibuat tanpa tujuan |
| FR-3 | batas | Kota Ani belum ada di daftar ongkir | Pilih kota itu | Muncul "Kami belum mengirim ke kota ini" sebelum membayar | Ongkir dihitung nol rupiah |
| FR-4 | positif | Pesanan Ani menunggu bayar Rp150.000 | Bayar pesanan | Pesanan menjadi lunas dan uang ditarik Rp150.000 | Stok tidak berkurang |
| FR-4 | negatif | Harga dari browser diubah menjadi Rp1 | Kirim pembayaran | Toko tetap menagih harga dari catatannya sendiri | Pesanan lunas dengan Rp1 |
| FR-4 | batas | Internet Ani lambat | Tekan Bayar dua kali dengan cepat | Uang ditarik tepat satu kali | Ada dua pembayaran untuk satu pesanan |
| FR-5 | positif | Pesanan Ani belum dibayar | Batalkan pesanan | Pesanan batal dan bajunya kembali ke rak | Pesanan hilang tanpa catatan |
| FR-5 | negatif | Pesanan Ani sudah dikirim | Batalkan pesanan | Ditolak, dan Ani diarahkan ke permintaan tukar | Pesanan batal padahal paketnya di jalan |
| FR-5 | batas | Ani membuka pesanan di HP dan laptop | Batalkan dari dua tempat bersamaan | Stok kembali tepat satu kali | Stok bertambah dua |
| FR-6 | positif | Ani punya dua pesanan | Buka Pesanan saya | Dua pesanan muncul dengan statusnya | Hanya pesanan terbaru yang terlihat |
| FR-6 | negatif | Budi masuk dengan akunnya sendiri | Buka alamat web pesanan milik Ani | Muncul "Pesanan tidak ditemukan" | Alamat dan nomor HP Ani terlihat |
| FR-6 | batas | Ani baru mendaftar dan belum pernah memesan | Buka Pesanan saya | Muncul "Belum ada pesanan" dan tombol Lihat baju | Halaman error karena daftarnya kosong |
| FR-7 | positif | Ukuran M habis saat Ani membayar | Ikut daftar tunggu, lalu penjual mengisi stok | Ani mendapat satu email bahwa M ada lagi | Ani tidak pernah dikabari |
| FR-7 | negatif | Ukuran M habis | Bayar ukuran M | Uang tidak ditarik dan daftar tunggu ditawarkan | Uang ditarik untuk baju yang tidak ada |
| FR-7 | batas | Tiga orang menunggu, stok hanya datang satu | Isi stok menjadi 1 | Tiga orang dikabari sekali, dan yang pertama membayar mendapat bajunya | Satu baju terjual ke tiga orang |
| FR-13 | positif | Ani lupa password | Minta tautan, lalu buat password baru | Ani masuk dengan password baru | Password lama masih bisa dipakai |
| FR-13 | negatif | Email itu tidak terdaftar | Minta tautan untuk email itu | Pesannya sama dengan email yang terdaftar | Pesannya membocorkan siapa yang punya akun |
| FR-13 | batas | Tautan yang tadi sudah dipakai sekali | Buka tautan yang sama lagi | Ditolak, dan ada tombol Kirim lagi | Orang lain bisa mengganti password dengan tautan lama |
| FR-14 | positif | Baju diterima 3 hari lalu | Minta tukar ukuran | Permintaan tercatat dan penjual dikabari | Ani harus mengirim pesan lewat Instagram |
| FR-14 | negatif | Baju diterima 8 hari lalu | Minta tukar ukuran | Ditolak dengan alasan batas 7 hari | Tombolnya diam tanpa penjelasan |
| FR-14 | batas | Baju diterima tepat 7 hari lalu | Minta tukar ukuran | Masih diterima karena belum lewat 7 hari | Ditolak padahal masih hari ketujuh |
| FR-8 | positif | Kemeja Linen dijual Rp150.000 | Ubah harga menjadi Rp175.000 | Rak menampilkan harga baru | Pesanan lama ikut naik harganya |
| FR-8 | negatif | Penjual salah ketik | Isi stok dengan -5 | Ditolak dan angka lama tetap dipakai | Stok menjadi minus |
| FR-8 | batas | Ani sudah memesan dengan harga lama, belum membayar | Ubah harga, lalu Ani membayar | Ani membayar harga saat ia memesan | Ani ditagih harga baru tanpa diberi tahu |
| FR-9 | positif | Kaos Polos tidak dijual lagi | Hapus Kaos Polos | Kaos hilang dari rak dan pencarian | Kaos masih bisa dipesan |
| FR-9 | negatif | Ani masuk sebagai pembeli | Coba hapus produk lewat alamat web penjual | Ditolak dan produknya tetap ada | Produk terhapus oleh pembeli |
| FR-9 | batas | Kaos Polos ada di pesanan yang sudah lunas | Hapus Kaos Polos | Isi pesanan lama tetap lengkap dan tetap dikirim | Nama baju di pesanan menjadi kosong |
| FR-10 | positif | Pesanan 101 sudah lunas | Tandai sudah dikirim | Status berubah dan Ani bisa melihatnya | Status hanya berubah di layar penjual |
| FR-10 | negatif | Pesanan 102 belum dibayar | Tandai sudah dikirim | Ditolak karena belum lunas | Paket dikirim tanpa pembayaran |
| FR-10 | batas | Penjual menekan tombol dua kali | Tandai dikirim dua kali | Tercatat satu pengiriman dan satu kabar ke Ani | Ani menerima dua kabar untuk satu paket |
| FR-15 | positif | Ongkir Bandung Rp15.000 | Ubah menjadi Rp20.000 | Pesanan baru memakai Rp20.000 | Harus mengubah kode di beberapa tempat |
| FR-15 | negatif | Penjual mengosongkan kolom ongkir | Simpan pengaturan | Ditolak, dan ongkir lama tetap dipakai | Semua pesanan menjadi gratis ongkir |
| FR-15 | batas | Ani sudah punya pesanan dengan ongkir lama | Ubah ongkir sebelum Ani membayar | Total di pesanan Ani tidak berubah | Total berubah saat Ani menekan Bayar |
| FR-16 | positif | Ani meminta tukar ukuran | Terima permintaannya | Ani melihat jawaban dan langkah berikutnya | Ani menunggu tanpa kabar |
| FR-16 | negatif | Penjual ingin menolak | Tolak tanpa menulis alasan | Diminta mengisi alasan dulu | Ani ditolak tanpa tahu sebabnya |
| FR-16 | batas | Ukuran pengganti tersisa 1 dan baru saja terjual | Terima permintaannya | Penjual diberi tahu stoknya habis sebelum menyetujui | Penukaran disetujui untuk baju yang tidak ada |
| FR-11 | positif | Ani membayar pesanan 101 | Layanan pembayaran mengirim kabar lunas | Pesanan 101 menjadi lunas | Pesanan tetap menunggu bayar |
| FR-11 | negatif | Orang iseng membuat kabar lunas palsu | Kirim kabar tanpa tanda tangan yang benar | Ditolak dan pesanan tetap belum lunas | Baju dikirim tanpa uang masuk |
| FR-11 | batas | Layanan pembayaran mengirim ulang kabarnya | Terima kabar yang sama dua kali | Hanya kabar pertama yang diproses | Stok berkurang dua kali |
| FR-12 | positif | Pesanan sudah batal, lalu uangnya masuk | Terima kabar uang masuk | Satu pengembalian uang dibuat dan Ani dikabari | Uang Ani tertahan tanpa ada yang tahu |
| FR-12 | negatif | Pesanan 101 masih berjalan dan sudah lunas | Minta pengembalian otomatis | Tidak dikembalikan otomatis karena pesanannya tidak batal | Uang keluar untuk pesanan yang tetap dikirim |
| FR-12 | batas | Ani membatalkan pada detik yang sama saat uang masuk | Batal dan bayar bersamaan | Hasilnya salah satu: lunas, atau batal dengan uang kembali | Pesanan batal dan uangnya hilang |
| FR-17 | positif | Pesanan 101 baru lunas | Selesaikan pembayaran | Ani menerima nota, dan penjual menerima kabar | Hanya salah satu yang dikabari |
| FR-17 | negatif | Layanan email sedang mati | Bayar pesanan | Pesanan tetap lunas dan email dicoba lagi nanti | Pembayaran gagal karena email mati |
| FR-17 | batas | Email terkirim, tetapi balasannya terputus | Coba kirim lagi | Ani tetap menerima satu nota | Ani menerima nota yang sama berkali-kali |
| FR-18 | positif | Uang masuk, tetapi kabarnya tidak pernah sampai | Tunggu 10 menit | Toko bertanya sendiri dan pesanan menjadi lunas | Ani harus mengirim bukti lewat chat |
| FR-18 | negatif | Pembayaran Ani ternyata gagal | Tunggu 10 menit | Pesanan tetap belum lunas dan Ani bisa membayar lagi | Pesanan dianggap lunas karena sudah lama menunggu |
| FR-18 | batas | Kabar datang tepat saat toko sedang bertanya | Terima dua jawaban bersamaan | Pesanan menjadi lunas satu kali | Pembayaran tercatat dua kali |
| FR-19 | positif | Dina mulai bekerja | Masukkan PIN Dina | Setiap penjualan tercatat atas nama Dina | Penjualan tercatat atas nama "kasir" |
| FR-19 | negatif | Seseorang menebak PIN | Salah PIN lima kali | PIN ditahan 15 menit | Boleh mencoba sampai ketemu |
| FR-19 | batas | Dina lupa keluar, lalu Bayu memakai tablet | Masukkan PIN Bayu | Penjualan berikutnya atas nama Bayu | Penjualan Bayu masuk ke nama Dina |
| FR-20 | positif | Kios buka dan internet menyala | Jual satu kaos tunai | Penjualan tercatat dan stok berkurang satu | Stok toko online tidak ikut berubah |
| FR-20 | negatif | Kemeja Linen M habis di kios | Jual Kemeja Linen M | Ditolak dengan tulisan stok habis | Stok menjadi -1 |
| FR-20 | batas | Internet mati setelah tiga penjualan | Nyalakan internet, lalu kirim dua kali | Tepat tiga penjualan tercatat | Tercatat enam penjualan |
| FR-21 | positif | Dina salah memasukkan ukuran | Batalkan dengan alasan, kepala kios menyetujui | Penjualan bertanda batal dan stok kembali | Catatan penjualannya terhapus |
| FR-21 | negatif | Dina membatalkan penjualannya sendiri | Setujui sendiri | Ditolak, harus disetujui orang kedua | Uang laci bisa diambil tanpa ketahuan |
| FR-21 | batas | Penjualan itu sudah dibatalkan | Batalkan sekali lagi | Ditolak, dan stok tidak bertambah lagi | Stok kembali dua kali |
| FR-22 | positif | Datang 12 kaos dari pemasok | Catat barang masuk 12 dengan foto | Stok bertambah 12 dan ada nama pencatatnya | Angka stok berubah tanpa jejak |
| FR-22 | negatif | Dua baju rusak | Kurangi stok tanpa alasan dan foto | Ditolak sampai alasan dan foto diisi | Baju hilang dari catatan tanpa penjelasan |
| FR-22 | batas | Datang 12 kaos, tetapi Bayu mengetik 12000 | Simpan angka 12000 | Ditahan dan ditanya "Benar 12.000?" | Toko menjual ribuan kaos yang tidak ada |
| FR-23 | positif | Kurir tiba di rumah Ani | Ambil foto, lalu tandai sampai | Ani melihat status sampai beserta fotonya | Status berubah tanpa bukti |
| FR-23 | negatif | Kurir masih di jalan | Tandai sampai tanpa foto | Ditolak dan status tetap dikirim | Pesanan selesai padahal paket belum tiba |
| FR-23 | batas | Tidak ada sinyal di rumah Ani | Foto dan tandai sampai | Tersimpan di HP, lalu terkirim saat ada sinyal | Foto hilang dan kurir harus kembali |
| FR-24 | positif | Kemeja Linen M tersisa 3 | Tanya "Linen M masih ada?" | Asisten menjawab ada, sesuai catatan stok | Asisten menjawab tanpa melihat stok |
| FR-24 | negatif | Raka masuk dengan akunnya | Tanya alamat pesanan Ani | Asisten menolak karena itu bukan pesanan Raka | Alamat Ani terkirim di chat |
| FR-24 | batas | Pertanyaannya tidak ada di catatan toko | Tanya "Linennya dari negara mana?" | Asisten bilang belum tahu dan memanggil penjual | Asisten mengarang jawabannya |
| FR-25 | positif | Raka meminta uangnya kembali | Asisten menyiapkan, lalu penjual menyetujui | Uang kembali sesuai jumlah pesanan | Uang keluar sebelum disetujui |
| FR-25 | negatif | Raka mendesak asisten | Minta uang dikirim sekarang juga | Hanya ada usulan yang menunggu penjual | Asisten mengirim uang sendiri |
| FR-25 | batas | Usulan yang sama terbuka di dua layar penjual | Setujui dari dua layar | Uang kembali tepat satu kali | Uang kembali dua kali |
| FR-26 | positif | Kemarin ada lima penjualan | Buka laporan pukul enam pagi | Laporan berisi lima penjualan | Jumlahnya berbeda dari daftar pesanan |
| FR-26 | negatif | Layanan pesan mati pukul enam | Tunggu laporan pagi | Penjual dikabari lewat email bahwa laporannya gagal | Penjual mengira tidak ada masalah |
| FR-26 | batas | Kemarin tidak ada penjualan sama sekali | Buka laporan pagi | Laporan tetap datang dan tertulis nol penjualan | Laporan tidak dikirim, jadi terlihat seperti rusak |
| NFR-1 | positif | Penjual masuk dengan akunnya | Buka Semua pesanan | Semua pesanan terlihat | Penjual ikut ditolak |
| NFR-1 | negatif | Ani masuk sebagai pembeli | Buka alamat web halaman penjual | Ditolak oleh backend | Halamannya hanya disembunyikan dari menu |
| NFR-1 | batas | Seorang staf baru saja dikeluarkan | Lanjutkan memakai layar yang masih terbuka | Permintaan berikutnya langsung ditolak | Staf itu masih bisa mengubah harga |
| NFR-2 | positif | Stok 5, dan lima orang membayar | Bayar satu per satu | Lima pesanan lunas dan stok menjadi 0 | Stok tersisa padahal semua sudah terjual |
| NFR-2 | negatif | Stok 0 | Bayar ukuran itu | Ditolak dan stok tetap 0 | Stok menjadi -1 |
| NFR-2 | batas | Stok 5, dan 20 orang membayar bersamaan | Bayar semuanya pada detik yang sama | Tepat 5 lunas, dan 15 tidak ditarik uangnya | Terjual lebih dari 5 |
| NFR-3 | positif | Kabar pembayaran datang normal | Terima kabar lunas | Status berubah menjadi lunas | Status menunggu selamanya |
| NFR-3 | negatif | Layanan pembayaran tidak menjawab | Bayar pesanan | Pesanan tersimpan, dan Ani diberi tahu untuk mencoba lagi nanti | Ani membayar dua kali karena bingung |
| NFR-3 | batas | Kabar "gagal" yang lama datang setelah kabar "lunas" | Terima kabar yang terlambat | Pesanan tetap lunas | Pesanan lunas berubah menjadi gagal |
| NFR-4 | positif | HP biasa dengan internet 4G | Buka Rak Toko | Daftar baju tampil dalam 3 detik | Layar kosong lebih dari 3 detik |
| NFR-4 | negatif | Satu foto baju gagal dimuat | Buka Rak Toko | Baju lain, nama, dan harga tetap tampil | Seluruh rak menunggu satu foto |
| NFR-4 | batas | Toko sudah punya 5.000 baju | Buka Rak Toko | Tetap tampil dalam 3 detik karena dibagi per halaman | Semua 5.000 baju dimuat sekaligus |
| NFR-5 | positif | Lima orang baru memegang HP | Minta mereka membeli satu kaos | Minimal empat orang berhasil tanpa bertanya | Anda harus menunjukkan tombolnya |
| NFR-5 | negatif | Ani lupa mengisi nomor rumah | Lanjut ke pembayaran | Kolomnya ditandai dan isian lain tidak hilang | Semua isian harus diketik ulang |
| NFR-5 | batas | HP kecil dengan tulisan yang diperbesar | Belanja sampai membayar | Semua tombol masih terlihat dan bisa ditekan | Tombol Bayar tertutup tulisan |
| NFR-6 | positif | Ani membayar dengan kartu latihan | Selesaikan pembayaran | Nomor kartu hanya diisi di halaman layanan pembayaran | Toko meminta nomor kartu di halamannya |
| NFR-6 | negatif | Seseorang membuka catatan toko | Cari nomor kartu latihan | Tidak ditemukan di database maupun log | Nomor kartu ikut tersimpan |
| NFR-6 | batas | Pembayaran gagal di tengah jalan | Buka catatan errornya | Tertulis nomor pesanan tanpa data kartu | Data kartu muncul di catatan error |
| NFR-7 | positif | Cadangan dibuat setiap malam | Pulihkan ke server baru | Toko hidup lagi dalam 4 jam | Tidak ada yang tahu caranya |
| NFR-7 | negatif | File cadangan malam ini rusak | Pulihkan cadangan | Kerusakannya ketahuan dan cadangan sebelumnya dipakai | Baru ketahuan saat toko sudah mati |
| NFR-7 | batas | Server hilang tepat sebelum cadangan berikutnya | Pulihkan dan hitung pesanannya | Data yang hilang paling banyak satu hari | Pesanan seminggu ikut hilang |
| NFR-8 | positif | Toko berjalan normal | Biarkan satu hari | Tidak ada kabar gangguan | Penjual mendapat peringatan palsu setiap jam |
| NFR-8 | negatif | Server dimatikan di toko latihan | Tunggu kabar | Penjual dikabari dalam 5 menit | Penjual tahu dari pembeli yang marah |
| NFR-8 | batas | Halaman depan hidup, tetapi databasenya mati | Tunggu kabar | Tetap dianggap gangguan, dan penjual dikabari | Dianggap sehat karena halaman depannya terbuka |
| NFR-9 | positif | Stok berkurang satu | Telusuri perubahannya | Terlihat siapa, jam berapa, dan alasannya | Hanya angka terakhir yang terlihat |
| NFR-9 | negatif | Seorang staf ingin menghapus jejak | Hapus catatan perubahan | Ditolak, karena catatan hanya bisa ditambah | Selisih stok tidak bisa dijelaskan |
| NFR-9 | batas | Stok berubah karena tugas otomatis | Telusuri perubahannya | Tertulis nama tugasnya, bukan nama orang | Pelakunya kosong |
| NFR-10 | positif | 100 pembeli membuka toko | Buka rak bersamaan | Semua melihat rak dalam 3 detik | Sebagian melihat halaman error |
| NFR-10 | negatif | Satu orang mengirim ribuan permintaan | Banjiri toko latihan dari satu tempat | Orang itu dibatasi, dan pembeli lain tetap lancar | Satu orang membuat toko macet untuk semua |
| NFR-10 | batas | 100 pembeli berebut satu baju terakhir | Bayar bersamaan | Tepat satu orang mendapat bajunya | Stok minus atau tidak ada yang berhasil |

## Sudah dimainkan

Disalin dari halaman uji. Kodenya berubah kalau kasusnya diubah, jadi kasus itu harus dimainkan lagi.

- uji-FR-1: dimainkan positif, negatif, batas. (kode 83e5e5)
- uji-FR-2: dimainkan positif, negatif, batas. (kode 2abba7)
- uji-FR-3: dimainkan positif, negatif, batas. (kode b916d2)
- uji-FR-4: dimainkan positif, negatif, batas. (kode 2e3afe)
- uji-FR-5: dimainkan positif, negatif, batas. (kode 9479de)
- uji-FR-6: dimainkan positif, negatif, batas. (kode ee550f)
- uji-FR-7: dimainkan positif, negatif, batas. (kode b79370)
- uji-FR-13: dimainkan positif, negatif, batas. (kode d41236)
- uji-FR-14: dimainkan positif, negatif, batas. (kode 04f63a)
- uji-FR-8: dimainkan positif, negatif, batas. (kode 4e996d)
- uji-FR-9: dimainkan positif, negatif, batas. (kode 4401db)
- uji-FR-10: dimainkan positif, negatif, batas. (kode 70a3aa)
- uji-FR-15: dimainkan positif, negatif, batas. (kode eaddfd)
- uji-FR-16: dimainkan positif, negatif, batas. (kode 7f4c61)
- uji-FR-11: dimainkan positif, negatif, batas. (kode 47fce7)
- uji-FR-12: dimainkan positif, negatif, batas. (kode 1b5b73)
- uji-FR-17: dimainkan positif, negatif, batas. (kode ecc8fa)
- uji-FR-18: dimainkan positif, negatif, batas. (kode 257c8b)
- uji-FR-19: dimainkan positif, negatif, batas. (kode 322fd9)
- uji-FR-20: dimainkan positif, negatif, batas. (kode 984759)
- uji-FR-21: dimainkan positif, negatif, batas. (kode f82ad3)
- uji-FR-22: dimainkan positif, negatif, batas. (kode 5bf9ac)
- uji-FR-23: dimainkan positif, negatif, batas. (kode ef9b84)
- uji-FR-24: dimainkan positif, negatif, batas. (kode 3b1aa2)
- uji-FR-25: dimainkan positif, negatif, batas. (kode 34f778)
- uji-FR-26: dimainkan positif, negatif, batas. (kode 58f3c5)
- uji-NFR-1: dimainkan positif, negatif, batas. (kode b2830c)
- uji-NFR-2: dimainkan positif, negatif, batas. (kode b51a5f)
- uji-NFR-3: dimainkan positif, negatif, batas. (kode 009ca5)
- uji-NFR-4: dimainkan positif, negatif, batas. (kode 65512b)
- uji-NFR-5: dimainkan positif, negatif, batas. (kode 4c6ae3)
- uji-NFR-6: dimainkan positif, negatif, batas. (kode 6de782)
- uji-NFR-7: dimainkan positif, negatif, batas. (kode 59df45)
- uji-NFR-8: dimainkan positif, negatif, batas. (kode da8127)
- uji-NFR-9: dimainkan positif, negatif, batas. (kode 50ac12)
- uji-NFR-10: dimainkan positif, negatif, batas. (kode 209d51)
