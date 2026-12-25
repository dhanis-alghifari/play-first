# Servis Sejuk

Servis AC panggilan. Pelanggan memesan jamnya sendiri, dan teknisi datang ke rumah. Usahanya karangan, untuk contoh play-first yang bukan toko.

## Cerita aplikasi

- Pelanggan memilih jam yang kosong, lalu teknisi datang (dipilih pengguna).
- Satu teknisi paling banyak 4 rumah sehari (dipilih pengguna).
- Pekerjaan selesai harus punya foto (dipilih pengguna).
- Jadwal bisa dipesan sampai 14 hari ke depan, dan dibatalkan paling lambat 3 jam sebelumnya (ikut saran).
- Pelanggan membayar langsung ke teknisi. Aplikasi ini tidak menyentuh uang (ikut saran).

## Apa yang aplikasi lakukan (FR)

**Pelanggan**
- FR-1: Melihat jam yang masih kosong sampai 14 hari ke depan, lalu memesan satu jam dengan alamat lengkap.
- FR-2: Melihat jadwal miliknya sendiri, dan membatalkannya paling lambat 3 jam sebelumnya.
- FR-3: Mendaftar, masuk, dan mengganti password yang lupa lewat tautan di email.

**Teknisi**
- FR-4: Melihat jadwalnya sendiri, mengunggah foto, lalu menandai pekerjaan selesai.

**Admin**
- FR-5: Memindahkan jadwal ke teknisi lain dengan menulis alasannya, paling banyak 4 rumah sehari untuk satu teknisi.
- FR-6: Melihat laporan jumlah servis per bulan.

**Otomatis**
- FR-7: Mengirim pengingat ke pelanggan satu hari sebelum teknisi datang, dan mencoba lagi kalau gagal.

## Seberapa baik aplikasi bekerja (NFR)

- NFR-1 Cepat: halaman jam kosong tampil dalam 3 detik di HP dengan internet 4G.
- NFR-2 Aman: satu jadwal hanya bisa dibuka oleh pelanggannya, teknisinya, dan admin. Akun lain selalu ditolak.
- NFR-3 Kuat saat ramai: aplikasi tetap lancar dan satu jam tetap milik satu orang saat 100 orang memesan bersamaan.
- NFR-4 Bisa pulih: kalau aplikasi mati, aplikasi hidup lagi dalam 4 jam, dan paling banyak data satu hari yang hilang.
- NFR-5 Mudah dipakai: minimal 4 dari 5 orang baru berhasil memesan jam di HP tanpa bertanya.

## Keputusan

**Yang dimainkan di Cepat jadi**
- jalur: dipilih pengguna. Cepat jadi.
- khas-selesai-tanpa-foto: aturan wajib. Servis baru bisa ditandai selesai setelah fotonya ada.
- khas-teknisi-penuh: dipilih pengguna. Satu teknisi paling banyak 4 rumah sehari.
- aman-milik-orang: aturan wajib. Setiap orang hanya bisa membuka miliknya, dan backend memeriksanya setiap kali.
- data-rebutan: aturan wajib. Satu hal yang terbatas hanya bisa menjadi milik satu orang. Pilihan: Tawarkan yang lain (dipilih pengguna).
- aman-peran: aturan wajib. Peran dicek backend di setiap permintaan, bukan hanya dengan menyembunyikan tombol.

**Yang diganti sendiri setelahnya**
- cepat-halaman: dipilih pengguna. Tombol "Muat lagi".

**Kebutuhan**
- nfr-cepat: ikut saran. Halaman jam kosong tampil dalam 3 detik di HP dengan internet 4G.
- nfr-aman: aturan wajib. Data pribadi hanya bisa dibuka oleh yang berhak, dan akun lain selalu ditolak.
- nfr-ramai: ikut saran. Aplikasi tetap lancar dan datanya tetap benar saat 100 orang membukanya bersamaan.
- nfr-pulih: ikut saran. Kalau aplikasi mati, aplikasi hidup lagi dalam 4 jam.
- nfr-mudah: ikut saran. Minimal 4 dari 5 orang baru berhasil menyelesaikan pekerjaan utamanya di HP tanpa bertanya.

**Design system**
- gaya-aplikasi: dipilih pengguna. Booking dan jadwal, namanya Servis Sejuk.
- warna-utama: dipilih pengguna. Hijau daun (#17663f).
- huruf: ikut saran. Bersih.
- sudut: ikut saran. Lembut.
- jarak: ikut saran. Lega.
- gaya-kebiasaan: aturan wajib. Cari dulu di design system, tambahkan kalau belum ada, baru susun halamannya.

**Database**
- data-dobel: aturan wajib. Satu isian yang dikirim berulang kali tetap disimpan satu kali.
- data-induk-dihapus: aturan wajib. Menghapus satu data tidak pernah ikut menghapus riwayat orang lain. Pilihan: Disembunyikan dari daftar (ikut saran).
- cepat-cari: aturan wajib. Mencari sesuatu tidak boleh membaca seluruh catatan.
- cepat-berulang: aturan wajib. Satu daftar diambil dengan beberapa permintaan saja, bukan satu permintaan per baris.
- cepat-laporan: ikut saran. Diperbarui setiap jam.

**Backend**
- aman-angka-layar: aturan wajib. Angka penting dihitung backend dari catatannya sendiri, bukan diambil dari layar.
- aman-tebak-password: aturan wajib. Percobaan masuk dibatasi, dihitung per akun dan per jaringan. Pilihan: Ditahan 15 menit (ikut saran).
- aman-password-bocor: aturan wajib. Password disimpan dalam bentuk hash, tidak pernah dalam tulisan aslinya.
- aman-isian-kode: aturan wajib. Tulisan dari pengguna selalu diperlakukan sebagai teks, tidak pernah dijalankan.
- aman-tanpa-jejak: aturan wajib. Setiap perubahan penting dicatat: siapa, kapan, dari apa, dan alasannya.
- aman-gagal-diam: aturan wajib. Pekerjaan yang gagal dicoba lagi, dan orang diberi tahu kalau tetap gagal.
