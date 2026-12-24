# Tahap 5: Backend dan keamanan

Tujuan: pengguna paham bahwa layar hanya meminta, backend yang memutuskan. Caranya dengan menjadi orang iseng di tokonya sendiri.

Baca [keamanan.md](keamanan.md) sebelum mulai.

## Mainkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> backend
```
Kejadiannya: harga diubah dari browser, password ditebak, catatan pengguna dicuri, pembeli membuka halaman penjual, ulasan berisi kode, kabar bayar palsu. Semuanya aturan wajib. Yang boleh dipilih hanya sisi bisnisnya.

**Bagian 2, siapa boleh apa** (`rancang.html`). Pengguna mengatur lima pintu untuk tamu, pemilik pesanan, pembeli lain, dan penjual, lalu melihat semua orang mencobanya. Setelah itu: perpindahan status pesanan, pembatalan setelah lunas, server yang mati di tengah pekerjaan, dan pesanan yang terkirim dua kali. Di akhir ada daftar pintu dari kebutuhan "Wajib sekarang", jadi siapkan juga tahap `kebutuhan`.

- Baris `izin-...` menentukan kolom "Siapa yang boleh". Jangan membuka pintu lebih lebar dari itu.
- `berhasil-semua` berarti langkahnya berada dalam satu transaksi. `pesan-ulang` berarti permintaannya membawa kunci idempoten.
- `status-batal-lunas` menentukan urutan status di PLAN.md. Kalau pilihannya butuh halaman baru, tambahkan ke FR dan peta kebutuhan.

Permainan ini simulasi. Jangan memberi pengguna alat atau langkah untuk menyerang situs orang lain. Kalau mereka ingin menguji sungguhan, arahkan ke aplikasi mereka sendiri di laptop atau toko latihan.

## Tulis: rancangan/backend.md
```markdown
## Pintu backend
| Pintu | Siapa yang boleh | Yang dicek | Kalau ditolak |
|---|---|---|---|
| `GET /produk` | Semua orang | Hanya barang yang masih dijual | Daftar kosong |
| `POST /pesanan` | Pembeli yang sudah masuk | Barang dijual, stok cukup, harga dihitung dari database | Pesan jelas, tidak ada pesanan dibuat |
```
"Pintu" adalah alamat yang bisa dipanggil (endpoint). Setiap pintu wajib menyebut siapa yang boleh. Yang tidak tertulis berarti ditutup.

Tambahkan langkah untuk alur penting: buat pesanan, bayar, terima kabar pembayaran, batalkan. Tulis urutannya dengan bahasa sehari-hari.

Kesepakatan yang ikut ditulis: bentuk pesan error yang seragam, daftar panjang selalu dibagi per halaman, permintaan yang bisa terulang (bayar) punya kunci idempoten, dan jawaban error tidak membocorkan isi server.

Pada tahap ini tulis juga **rancangan/keamanan.md** sesuai [keamanan.md](keamanan.md).

## Selesai kalau
Tidak ada pintu tanpa keterangan siapa yang boleh, semua pengaman punya cara uji, dan pengguna bisa menjelaskan kenapa harga tidak diambil dari browser.
