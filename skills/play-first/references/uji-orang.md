# Uji desain dengan orang

Tujuan: membuktikan bahwa orang yang belum pernah melihat toko ini bisa belanja tanpa bertanya. Pemilik toko tidak bisa menilainya sendiri, karena sudah hafal letak semua tombol.

Tawarkan setelah tahap 2 dan 3. Boleh menyusul, tetapi lakukan sebelum toko dibuka. Kalau belum dilakukan, tulis `belum diuji`. Jangan mengarang orang atau hasilnya, dan jangan memainkannya sendiri lalu menyebutnya hasil orang.

## Siapkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> uji-orang
```
Tahap kebutuhan harus sudah disiapkan, karena tugasnya diambil dari kartu "Wajib sekarang". Tokonya memakai pilihan pengguna di tahap 2 dan 3, jadi buka di browser yang sama.

Minta pengguna membuka `play/orang/index.html`, atau **Uji desain dengan orang** di peta:
1. **Coba dulu sendiri**, untuk mencari hal yang aneh.
2. **Uji satu orang**, lalu berikan layarnya. Cukup teman, keluarga, atau tetangga yang belum pernah melihatnya. Sekitar lima menit per orang.
3. Diam. Kalau ditanya, jawab "menurut Anda bagaimana?"
4. Jawab jujur apakah tadi sempat membantu. Orang yang dibantu tidak dihitung berhasil.

## Yang diuji
| Uji | Yang ingin diketahui |
|---|---|
| Kesan 5 detik | Apakah orang langsung tahu ini toko apa dan bisa apa |
| Tugas | Berhasil atau tidak, berapa lama, salah tekan di mana, dan buntu di mana |
| Arti tulisan | Apakah tombol dan pesannya dipahami sama |

Nama tidak dicatat, dan semuanya tersimpan di browser itu saja. Kalau yang mencoba masih anak-anak, minta izin orang tuanya dulu.

## Membaca hasilnya
- Targetnya dari `nfr-mudah` di SPEC.md, biasanya 4 dari 5 orang baru.
- Yang paling penting adalah tugas membeli. Yang lain menunjukkan apa yang diperbaiki berikutnya.
- Lima orang cukup untuk menemukan masalah besar, tetapi bukan angka statistik. Jangan menyebutnya "80 persen pembeli".
- Waktu dipakai untuk membandingkan putaran, bukan untuk menilai orangnya.
- Kalau belum tercapai, pengguna memilih perbaikan. Toko contohnya langsung berubah dan putaran baru dimulai dengan orang yang berbeda. Hasil lama tidak dicampur.

## Tulis: rancangan/uji-orang.md
Tempel salinan dari halamannya apa adanya:
```markdown
# Uji desain dengan orang

- uji-desain: putaran 2, 4 dari 5 orang baru berhasil belanja tanpa dibantu, target 4 dari 5.
- perbaikan-status-pintasan: dipilih pengguna. Tautan ke pesanan di atas rak.
```
Lalu:
1. Bawa setiap baris `perbaikan-...` ke rancangan/tampilan.md atau rancangan/design-system.md, dan sebutkan apa yang berubah.
2. Baca "Kata mereka". Kalau isi yang mereka tebak berbeda dari tokonya, usulkan satu kalimat untuk halaman depan.
3. Masalah yang dibiarkan ditulis di "Masih perlu diputuskan" di SPEC.md.

Pengecek menolak hasil yang belum mencapai target atau targetnya berbeda dari `nfr-mudah`. Kalau orangnya kurang dari lima, hasilnya disebut belum cukup, bukan lulus.

## Kalau bukan toko barang
Halaman ini hanya untuk toko barang. Untuk usaha lain, pakai gambar halaman dari tahap 2: tunjukkan satu halaman, sebutkan tugasnya, lalu tanya "Anda akan menekan apa?" Setelah dijawab, tunjukkan halaman berikutnya. Catat berhasil atau tidak, dan di mana orangnya berhenti. Tulis dengan bentuk baris yang sama.

## Setelah aplikasinya dibangun
Ulangi tugas yang sama di aplikasi asli dengan lima orang baru. Sejak toko dibuka, pantau di langkah mana orang paling sering pergi: rak, barang, keranjang, atau bayar.
