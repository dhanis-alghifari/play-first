# Toko "pesan dulu, baru dibuat"

Baca ini kalau barangnya dibuat setelah dipesan: kue, katering, buket bunga, jahitan, hampers. Yang terbatas bukan barang di rak, tetapi **berapa pesanan yang sanggup dibuat dalam satu hari**.

Tandanya di cerita pengguna: "dipesan H-1", "sehari cuma sanggup sekian", "untuk tanggal berapa", atau "tidak ada stok". Kalau sebagian barangnya siap dibawa dan sebagian dibuat dulu, tanyakan mana yang paling banyak terjual, lalu pakai cara itu.

## Tanya dua angka
Kalau pengguna belum menyebutnya, tanyakan satu per giliran. Keduanya boleh dijawab "sarankan saja".

1. Sehari sanggup mengerjakan berapa pesanan? Saran: jumlah di hari tersibuk yang masih beres tanpa lembur.
2. Paling lambat dipesan berapa hari sebelumnya? Saran: 1.

Tulis di `play/toko.json`, di samping `produk`, **sebelum** menjalankan siapkan.mjs:
```json
"pesanDulu": { "maksimalSehari": 20, "palingLambat": 1 }
```

## Yang berubah
- "Barang terakhir" menjadi "jatah terakhir" (`jatah-terakhir`), dan ada kejadian baru: memesan setelah batasnya lewat (`tanggal-mepet`). Keduanya masuk ke jalur "Cepat jadi".
- Ada kartu baru: memilih tanggal, permintaan khusus, mengatur jatah dan hari libur, serta daftar yang harus dibuat.
- Saran tukar barang menjadi "tidak bisa ditukar, kecuali rusak atau salah kirim".
- Keputusan tentang stok per ukuran dan riwayat stok tidak ditanyakan. Gantinya catatan **Jadwal**: satu baris untuk satu tanggal.
- Tahap `operasional` dan `asisten` masih bercerita tentang stok di kios. Pakai hanya kalau tokonya juga menjual barang siap bawa.

Kalau halamannya sudah pernah disiapkan tanpa `pesanDulu`, hapus `model.js`, `pilah.js`, `desain.js`, `rancang.js`, dan `orang.js` di folder `play` lalu siapkan lagi, karena file yang sudah ada tidak ditimpa. Kejadian yang berbeda harus dimainkan lagi.

## Putuskan sebelum menulis FR
Empat hal ini sering tertinggal. Pakai sarannya, tulis di "Cerita toko" dengan tanda `ikut saran`, dan sebutkan saat menunjukkan hasilnya.

| Yang belum jelas | Saran |
|---|---|
| Satu pesanan berisi tiga kue memakai berapa jatah? | Satu. Kalau pekerjaannya jauh berbeda, hitung per barang |
| "1 hari sebelumnya" itu sampai jam berapa? | Sampai pukul 23.59 di hari terakhirnya, memakai jam toko |
| Sampai berapa jauh ke depan tanggal bisa dipilih? | 60 hari |
| Apa yang terjadi pada pesanan yang belum dibayar saat batasnya lewat? | Batal sendiri, walaupun batas waktu bayarnya belum habis |

## Tulis di rancangannya
- **Jatah berkurang saat tombol Bayar ditekan**, bukan saat pesanan dibuat dan bukan saat uangnya tiba. Kalau pembayarannya gagal, jatahnya dibuka lagi tepat satu kali.
- Jatah, hari libur, dan batas memesan dicek dan diambil dalam **satu langkah** di database. Database juga menolak kalau yang terisi melebihi batasnya.
- Kabar lunas yang tiba setelah batas memesan tetap diterima, karena jatahnya sudah diambil sebelumnya.
- Batas baru tidak boleh lebih kecil daripada yang sudah terisi. Hari libur menolak pesanan baru, tetapi tidak menghapus yang sudah dibayar.
- Tanggal kirim disimpan sebagai tanggal, bukan jam. "Hari ini" dihitung dengan jam toko, bukan jam server atau HP.

Kasus batas yang wajib ada di `rancangan/uji.md`: jatah tersisa satu, dua orang membayar bersamaan, tepat di jam terakhir, dan server yang memakai zona waktu lain.

Contoh lengkapnya, dari cerita sampai diterima pengecek, ada di `contoh/toko-kue` di repo play-first.
