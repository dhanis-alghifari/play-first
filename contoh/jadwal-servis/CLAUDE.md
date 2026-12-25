# Aturan proyek ini

## Tampilan selalu dari design system
Berlaku untuk halaman baru, perbaikan kecil, kotak pesan, dan email.
1. Buka `rancangan/design-system.md` dan cari komponennya. Kalau ada, pakai.
2. Kalau belum ada, tambahkan dulu ke sana dan ke lembar contoh komponen, dengan semua keadaannya: biasa, ditekan, fokus, menunggu, mati, salah, atau kosong. Beri tahu pemilik dalam satu kalimat.
3. Susun halamannya dari komponen itu. Warna, ukuran huruf, jarak, dan sudut dipanggil dengan namanya, bukan diketik nilainya. Nilainya hanya diubah di `rancangan/tokens.json`.

Setelah mengubah tampilan, jalankan `gaya.mjs cek` dari skill play-first dan sebutkan hasilnya. Kalau `rancangan/tokens.json` belum ada, jangan mulai membuat halaman. Ajak pemilik menjalankan `/play-first design system` dulu.

## Query selalu cepat
Berlaku untuk setiap query baru dan setiap yang diubah, di aplikasi apa saja.
1. **Cari lewat index.** Setiap kolom yang menunjuk ke catatan lain punya index, begitu juga yang dipakai mencari dan mengurutkan. Kalau sengaja tidak, tulis alasannya di baris kolomnya: `-- tanpa index: ...`. Jangan menambah index yang tidak dipakai query mana pun.
2. **Tidak ada query di dalam perulangan.** Data untuk satu daftar diambil sekaligus.
3. **Setiap daftar punya batas dan urutan pasti.** Lanjutkan dari baris terakhir yang tampil, bukan melompat dengan OFFSET. Ambil hanya kolom yang dipakai.
4. **Laporan dan pencarian bebas dipisah.** Laporan membaca ringkasan yang sudah dihitung. Mencari sebagian kata memakai index khusus pencarian.
5. **Transaksi pendek.** Jangan memanggil layanan lain di dalamnya. Sambungan database dibatasi, dan setiap query punya batas waktu.

Sebelum bilang selesai, jalankan `query.mjs cek` lalu `query.mjs ukur` dari skill play-first, dan sebutkan hasilnya. Query yang belum diukur ditulis BELUM DIUJI, bukan LULUS. Kalau ada yang GAGAL, perbaiki query atau index-nya. Menulis alasan di `rancangan/query.md` hanya untuk yang memang harus membaca banyak dan jarang dijalankan.
