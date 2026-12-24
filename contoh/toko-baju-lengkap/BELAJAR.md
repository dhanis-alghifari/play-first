# Yang sudah saya pahami

Ini contoh. Di proyek Anda, baris "Kata saya" berisi kalimat Anda sendiri.

## Kebutuhan
- **Kebutuhan fungsional (FR)**: apa yang bisa dilakukan toko, misalnya "pembeli bisa membatalkan pesanan".
- **Kebutuhan mutu (NFR)**: seberapa baik toko melakukannya, misalnya "tampil dalam 3 detik".

Kata saya: "FR itu tombolnya bisa apa, NFR itu enak atau tidaknya dipakai."

## Tampilan
- **Alur pengguna**: urutan layar dari melihat baju sampai lunas.
- **Keadaan kosong, memuat, dan gagal**: layar yang sering lupa dibuat.

Kata saya: "Tiap halaman harus dipikirin juga kalau lagi kosong atau internetnya putus."

## Design system
- **Token**: nama untuk warna, huruf, dan jarak.
- **Kontras**: beda terang antara tulisan dan latarnya. Minimal 4,5 supaya terbaca.

Kata saya: "Warnanya dikasih nama, jadi gantinya sekali dan email juga ikut berubah."

## Database
- **Rebutan stok (race condition)**: dua orang mengubah catatan yang sama hampir bersamaan.
- **Idempoten**: perintah yang diulang hasilnya tetap sama.
- **Snapshot**: harga disalin ke pesanan, seperti angka di nota.

Kata saya: "Stok harus dicek lagi pas bayar, soalnya bisa aja udah keduluan orang."

## Backend dan keamanan
- **Endpoint**: pintu backend. Setiap pintu tahu siapa yang boleh lewat.
- **Hash**: password diubah menjadi sidik yang tidak bisa dikembalikan.

Kata saya: "Browser itu di tangan pembeli, jadi harga dari sana nggak boleh dipercaya."

## Frontend
- **State**: hal yang sedang diingat layar, misalnya tulisan di kolom alamat.
- **Penyimpanan browser (local storage)**: ingatan di HP pembeli. Cukup untuk keranjang, bukan untuk harga.
- **Rute (route)**: alamat untuk setiap halaman.

Kata saya: "Layar itu cuma nanya sama nunjukin jawaban. Yang mutusin tetap backend."

## Desain sistem
- **Tugas belakang**: pekerjaan yang boleh menyusul, misalnya mengirim nota.
- **Batas menunggu (timeout)**: kapan toko berhenti menunggu layanan lain.

Kata saya: "Email boleh telat, stok sama uang nggak boleh."

## Tech stack
- **Tech stack**: kumpulan teknologi yang dipakai bersama.
- **LTS**: versi yang dijanjikan tetap diperbaiki dalam waktu lama.

Kata saya: "Pilih satu aplikasi karena saya sendirian. Kalau nanti ada tim, baru dipisah."

## Struktur kode dan aturan AI
- **Satu sumber**: satu aturan ditulis di satu tempat.
- **Tes**: pemeriksaan otomatis yang bisa diulang kapan saja.

Kata saya: "Kalau AI bilang selesai, saya tanya mana buktinya."

## Infra
- **Toko latihan (staging)**: tempat mencoba sebelum pembeli melihat.
- **Kembali ke versi sebelumnya (rollback)**: jalan pulang kalau versi baru rusak.

Kata saya: "Cadangan belum bisa dipercaya sebelum pernah dicoba dipulihkan."

## Kasir, gudang, dan tim
- **Jejak audit (audit trail)**: catatan siapa melakukan apa dan kapan, yang tidak bisa dihapus dari layar.
- **Mutasi stok**: setiap barang masuk dan keluar dicatat, seperti buku tabungan.
- **Void**: membatalkan penjualan tanpa menghapus catatannya.

Kata saya: "Angkanya jangan ditimpa, soalnya nanti nggak tahu barangnya hilang di mana."

## Asisten AI
- **Persetujuan orang (human in the loop)**: AI menyiapkan, orang yang menekan tombol terakhir.
- **Prompt injection**: perintah yang diselipkan di dalam pesan supaya AI menurut.
- **Tanda hidup (heartbeat)**: kabar rutin yang membuktikan tugas masih berjalan.

Kata saya: "AI boleh bantu jawab, tapi uang tetap saya yang pencet."
