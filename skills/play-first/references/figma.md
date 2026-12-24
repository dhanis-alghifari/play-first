# Ke Figma dan kembali lagi

Baca ini hanya kalau pengguna memilih memakai Figma di tahap 3. Tahap 3 tetap selesai tanpa Figma.

## Perlu atau tidak
| Keadaan pengguna | Saran |
|---|---|
| Bekerja sendiri, langsung mau membangun | Lewati. tokens.json dan lembar komponen sudah cukup untuk AI |
| Bekerja dengan desainer, atau mau menunjukkan desain ke orang lain | Pakai Figma |
| Ingin belajar Figma | Boleh, mulai dari satu halaman saja |

## Pilih satu jalan
| Jalan | Yang diperlukan | Yang didapat |
|---|---|---|
| A. Impor bawaan Figma | Paket berbayar atau Education | Warna, huruf, dan ukuran menjadi variabel. Komponennya dibuat sendiri |
| B. [FigCraft](https://github.com/DivikWu/figcraft) | Figma Desktop, Node.js 20 ke atas, dipasang dari kode sumber | AI membuat variabel dan komponen lewat plugin |
| C. [MCP resmi Figma](https://developers.figma.com/docs/figma-mcp-server/) | Paket berbayar atau Education dan hak mengedit supaya AI bisa menulis | AI membaca dan menulis di file Figma. Jumlah pemakaiannya dibatasi per paket |

Paket dan batasnya sering berubah. Buka [batas MCP](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/), [hak menulis](https://developers.figma.com/docs/figma-mcp-server/write-to-canvas), dan [cara impor variabel](https://help.figma.com/hc/en-us/articles/15343816063383-Modes-for-variables) saat itu juga sebelum menjanjikan apa pun.

Ada proyek lain yang juga bernama FigCraft. Pastikan pengguna memaksudkan yang mana. Memasang plugin atau server, membuat akun, dan membayar butuh izin pengguna. Jangan menjalankannya diam-diam.

## Langkahnya
Satu langkah per giliran. Setelah setiap langkah, tanya apa yang terlihat di layar pengguna.

1. **Siapkan bahannya.**
   ```sh
   node <folder skill>/scripts/figma.mjs <folder proyek> kirim
   ```
   Perintah ini memeriksa tokens.json, lalu menulis `rancangan/figma/variabel.json`.
2. **Masukkan ke Figma.**
   - Jalan A: buka jendela Variables, pilih impor, lalu pilih `variabel.json`. Bukan tokens.json, karena bentuk ukurannya berbeda.
   - Jalan B: baca README terbarunya, pasang dengan izin, lalu minta FigCraft menyinkronkan `rancangan/tokens.json`. Bukan `variabel.json`, karena ukurannya akan menjadi 0.
   - Jalan C: buat variabel dari tokens.json lewat alatnya.
3. **Cocokkan tiga hal.** Minta pengguna melihat warna utama, nama huruf, dan jarak sedang di Figma. Ketiganya harus sama dengan tokens.json. Kalau hurufnya berbeda, pasang dulu huruf itu di komputernya.
4. **Buat satu komponen dulu**, yaitu tombol, dengan semua keadaannya sebagai varian. Setelah cocok, lanjutkan ke komponen lain di design-system.md.
5. **Susun satu halaman dari galeri**, biasanya rak toko, pada lebar 390 piksel. Pakai komponen dan variabel, jangan menulis warna baru. Halaman kosong, memuat, dan gagal ikut dibuat.
6. **Pengguna menilai**, dan boleh mengubah apa saja di Figma.

## Bawa pulang perubahannya
Ekspor variabelnya dari Figma atau FigCraft sebagai JSON, simpan di `rancangan/figma/`, lalu:
```sh
node <folder skill>/scripts/figma.mjs <folder proyek> banding <file ekspor>
```
Hasilnya `BERUBAH`, `HILANG`, atau `BARU` untuk setiap nilai. Perintah ini tidak pernah mengubah tokens.json.

- Bacakan satu per satu dengan bahasa sehari-hari: "Warna utamanya sekarang hijau. Dibawa pulang?"
- Yang disetujui baru ditulis ke tokens.json. Kalau menyangkut `warna-utama`, `huruf`, `sudut`, atau `jarak`, baris keputusannya di SPEC.md ikut diubah.
- Jalankan pengecek rancangan lagi. Warna yang sulit dibaca tetap ditolak walaupun terlihat bagus di Figma.
- Jalankan `kirim` lagi supaya kedua sisi sama.

Sumber utamanya selalu tokens.json. Kalau Figma dan tokens.json berbeda dan belum diputuskan, tulis di "Masih perlu diputuskan" di SPEC.md.
