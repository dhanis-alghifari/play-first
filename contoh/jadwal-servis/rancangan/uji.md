# Uji kebutuhan

Setiap kebutuhan di SPEC.md punya tiga kasus: positif, negatif, dan batas. Contoh ini memakai jalur "Cepat jadi", jadi kasusnya belum dimainkan dan harus menjadi tes saat aplikasinya dibangun. Anda bisa memainkannya di `play/uji/index.html`.

## Kasus

| Kebutuhan | Jenis | Keadaan | Yang dilakukan | Harus terjadi | Tidak boleh terjadi |
|---|---|---|---|---|---|
| FR-1 | positif | Sabtu pukul 10.00 masih kosong | Ani memilih jam itu dan mengisi alamatnya | Jadwalnya muncul di Jadwal saya, dan jam itu bertanda penuh | Ani harus menelepon untuk memastikan |
| FR-1 | negatif | Budi baru saja mengambil Sabtu pukul 10.00 | Ani menekan jam yang sama dari layar lama | Ditolak, dan jam terdekat yang kosong ditampilkan | Dua rumah punya jam dan teknisi yang sama |
| FR-1 | batas | Hari ini tanggal 1 | Ani memilih tanggal 15, tepat 14 hari lagi | Masih bisa dipesan, dan tanggal 16 tidak ditampilkan | Tanggal 15 tertutup karena salah hitung satu hari |
| FR-2 | positif | Jadwal Ani masih lima jam lagi | Ani membatalkannya | Statusnya menjadi batal, dan jamnya kosong lagi | Jamnya tetap penuh setelah batal |
| FR-2 | negatif | Jadwal Ani dua jam lagi | Ani menekan Batalkan | Ditolak, dan nomor admin ditampilkan | Teknisi tetap berangkat ke jadwal yang sudah batal |
| FR-2 | batas | Jadwal Ani tepat 3 jam lagi | Ani menekan Batalkan dua kali | Dibatalkan satu kali, dan hitungan rumah teknisi berkurang satu | Hitungannya berkurang dua |
| FR-3 | positif | Ani lupa password | Ani membuka tautan di email dan membuat password baru | Ani masuk dengan password baru, dan sesi di HP lamanya tertutup | Password lama masih bisa dipakai |
| FR-3 | negatif | Seseorang menebak password Ani | Ia mencoba enam kali | Percobaan keenam ditahan 15 menit, walaupun passwordnya benar | Ia boleh mencoba terus |
| FR-3 | batas | Tautan lupa password berumur 30 menit lebih satu detik | Ani membukanya | Muncul "Tautan sudah tidak berlaku" dan tombol untuk meminta yang baru | Halamannya kosong tanpa penjelasan |
| FR-4 | positif | Budi sudah selesai di rumah Ani | Budi mengunggah satu foto, lalu menekan Tandai selesai | Statusnya selesai, dan Ani bisa melihat fotonya | Fotonya hanya ada di HP Budi |
| FR-4 | negatif | Budi masih di jalan dan belum ada foto | Budi menandai selesai langsung lewat alamat backend | Ditolak dengan pesan "Unggah fotonya dulu" | Jadwalnya selesai tanpa bukti |
| FR-4 | batas | Internet Budi putus saat foto sedang diunggah | Budi menekan Tandai selesai setelah tersambung lagi | Layar menunjukkan fotonya belum tersimpan, dan statusnya belum berubah | Foto yang setengah terkirim dianggap bukti |
| FR-5 | positif | Budi sakit, dan Sari baru punya 2 rumah hari itu | Admin memindahkan jadwal ke Sari dan menulis alasannya | Jadwalnya pindah, dan riwayatnya menyebut Budi, Sari, serta alasannya | Pindahnya tidak tercatat |
| FR-5 | negatif | Sari sudah punya 4 rumah hari itu | Admin memindahkan satu rumah lagi ke Sari | Ditolak, dan jadwalnya tetap milik Budi | Sari mendapat 5 rumah |
| FR-5 | batas | Sari punya tepat 3 rumah | Dua admin memindahkan rumah ke Sari pada saat yang sama | Tepat satu yang berhasil, dan Sari punya 4 rumah | Keduanya berhasil karena sama-sama melihat angka 3 |
| FR-6 | positif | Bulan lalu ada 120 selesai dan 8 batal | Admin membuka laporan | Baris bulan lalu menunjukkan 120 selesai dan 8 batal | Yang batal ikut dihitung selesai |
| FR-6 | negatif | Budi masuk sebagai teknisi | Budi membuka alamat laporan langsung | Ditolak dan dicatat, tanpa angka apa pun | Angkanya tampil karena hanya menunya yang disembunyikan |
| FR-6 | batas | Servis selesai tanggal 31 pukul 23.30 WIB | Admin membuka laporan bulan itu | Servis itu masuk bulan yang sama menurut WIB | Servis itu pindah ke bulan berikutnya karena jam server |
| FR-7 | positif | Jadwal Ani besok pukul 10.00 | Pengingat dikirim hari ini | Ani menerima satu email berisi jam dan nama teknisi | Ani tidak tahu siapa yang datang |
| FR-7 | negatif | Layanan email sedang mati | Pengingat dicoba, lalu layanannya hidup lagi | Dicoba lagi sampai terkirim, dan admin melihat yang masih gagal | Pengingatnya hilang tanpa catatan |
| FR-7 | batas | Ani membatalkan satu menit sebelum pengingat dikirim | Pekerja belakang mengambil tugasnya | Statusnya dicek lagi, dan pengingat tidak dikirim | Ani mendapat pengingat untuk jadwal yang batal |
| NFR-1 | positif | HP biasa dengan internet 4G | Buka halaman jam kosong | Jamnya tampil dalam 3 detik | Layarnya kosong sampai semua data siap |
| NFR-1 | negatif | Internet putus saat halaman dimuat | Tunggu di halaman itu | Muncul pesan gagal dan tombol Coba lagi | Tulisan memuat berputar selamanya |
| NFR-1 | batas | Sudah ada 100.000 jadwal | Buka halaman jam kosong | Tetap tampil dalam 3 detik, dan query-nya tidak membaca semua jadwal | Halamannya makin lambat setiap bulan |
| NFR-2 | positif | Budi adalah teknisi untuk jadwal Ani | Budi membuka jadwal itu | Alamat dan jamnya tampil | Budi harus bertanya ke admin |
| NFR-2 | negatif | Dina adalah pelanggan lain | Dina mengganti nomor jadwal di alamat web | Muncul "Jadwal tidak ditemukan" | Dina membaca alamat rumah Ani |
| NFR-2 | batas | Jadwal Ani baru dipindahkan dari Budi ke Sari | Budi memuat ulang halaman yang masih terbuka | Muncul "Jadwal tidak ditemukan", karena Budi bukan teknisinya lagi | Budi masih melihat alamat Ani |
| NFR-3 | positif | 100 orang membuka jam kosong bersamaan | Masing-masing memilih jam yang berbeda | Semua yang jamnya kosong tersimpan, dan halamannya tetap lancar | Sebagian mendapat halaman gagal |
| NFR-3 | negatif | Tinggal satu jam kosong | 100 orang memesannya bersamaan | Tepat satu tersimpan, dan 99 orang ditawari jam lain | Dua orang mendapat kabar berhasil |
| NFR-3 | batas | Ani menekan Pesan dua kali karena layarnya diam | Dua permintaan tiba bersamaan dengan kode isian yang sama | Satu jadwal tersimpan, dan Ani melihat satu keterangan berhasil | Ani punya dua jadwal |
| NFR-4 | positif | Server rusak pukul 11 malam | Cadangan dipulihkan ke tempat baru | Aplikasi hidup lagi dalam 4 jam dengan jadwal terakhir dari cadangan | Tidak ada yang tahu cara memulihkannya |
| NFR-4 | negatif | File cadangan rusak | Pemeriksaan bulanan memulihkannya ke database kosong | Kerusakannya ketahuan dan admin dikabari | Rusaknya baru ketahuan saat dibutuhkan |
| NFR-4 | batas | Server rusak satu menit sebelum cadangan malam | Cadangan kemarin dipulihkan | Yang hilang paling banyak satu hari, dan pelanggan hari itu dikabari | Data yang hilang tidak diberitahukan |
| NFR-5 | positif | Lima orang yang belum pernah melihat aplikasi ini | Masing-masing memesan satu jam di HP | Minimal 4 orang berhasil tanpa bertanya | Yang dibantu ikut dihitung berhasil |
| NFR-5 | negatif | Seseorang belum mengisi alamat | Ia menekan Pesan jam ini | Kolom alamat ditandai dengan penjelasan, dan isian lain tetap ada | Tombolnya diam tanpa penjelasan |
| NFR-5 | batas | Tepat 4 dari 5 orang berhasil | Hasilnya dihitung | Targetnya tercapai, dan masalah orang kelima tetap dicatat | Orang kelima dihapus dari catatan |
