# Menyusun dokumen

Semua ditulis di folder proyek pengguna. Tulis untuk dibaca pemiliknya, bukan untuk programmer. Hanya `schema.sql` dan `tokens.json` yang ditujukan untuk AI dan alat.

| File | Isinya | Tahap |
|---|---|---|
| `SPEC.md` | Cerita toko, FR, NFR, keputusan, cara mengecek, yang masih perlu diputuskan | 1, lalu setiap tahap |
| `PLAN.md` | Gambaran besar, desain database, peta kebutuhan, urutan membangun | 4, 5 |
| `schema.sql` | Bentuk database | 4 |
| `rancangan/*.md` | Satu file per tahap lainnya | 2, 3, 5 sampai 12 |
| `rancangan/struktur-kode.md` | Bahasa, ukuran, peta folder, dan tempat setiap aturan ([caranya](kode-umum.md)) | 9, atau langkah 3 Cepat jadi |
| `rancangan/langkah.md` | Langkah membangun, cara mencobanya, dan kata pengguna ([caranya](langkah.md)) | setelah pengguna setuju membangun |
| `rancangan/uji.md` | Tiga kasus uji untuk setiap FR dan NFR, dan catatan yang sudah dimainkan ([caranya](uji.md)) | sebelum membangun |
| `rancangan/figma/` | Bahan untuk Figma dan hasil ekspornya, hanya kalau dipakai ([caranya](figma.md)) | 3 |
| `rancangan/uji-orang.md` | Hasil uji desain dengan orang, atau "belum diuji" ([caranya](uji-orang.md)) | setelah 3 |
| `BELAJAR.md` | Istilah yang sudah dipahami dan kata-kata pengguna sendiri | setiap tahap |
| `CLAUDE.md` | Aturan untuk AI yang membangun | 9 |

Kalau file sudah ada, ubah bagian yang perlu saja. Jangan menulis ulang keputusan lama.

## Peta kebutuhan
Ditulis di PLAN.md setelah tahap 5, lalu dicek lagi setelah tahap 6. Ini yang membuktikan tidak ada kebutuhan yang tertinggal.

```markdown
## Peta kebutuhan
| Kebutuhan | Halaman | Backend | Database | Cara uji |
|---|---|---|---|---|
| FR-4 | Pesanan saya | `POST /pesanan/{id}/bayar` | `pesanan`, `pembayaran` | Bayar dua kali bersamaan, uang ditarik sekali |
| NFR-4 | Rak toko | `GET /produk` | `produk` | Buka di HP dengan 4G, paling lama 3 detik |
```
- Setiap FR dan NFR punya satu baris dengan lima kolom terisi. Kalau memang tidak ada, tulis "tidak perlu", jangan dikosongkan.
- Pintu backend ditulis persis seperti di rancangan/backend.md, dan nama catatan persis seperti di schema.sql. Pengecek mencocokkannya.
- Cara uji menyebut hasil yang diharapkan, bukan "dites".

## Cara mengecek di SPEC.md
Setiap kejadian yang dimainkan menjadi tes wajib aplikasi asli nanti, dijalankan dengan database sungguhan. Buat tabel: kejadian, yang dilakukan tes, hasil yang wajib. Kasus positif, negatif, dan batas untuk setiap kebutuhan ditulis terpisah di `rancangan/uji.md`.

## BELAJAR.md
```markdown
# Yang sudah saya pahami

## Database
- **Rebutan stok (race condition)**: dua orang mengubah catatan yang sama hampir bersamaan. Saya lihat di kejadian baju terakhir.
- **Snapshot**: harga disalin ke pesanan, seperti angka di nota.

Kata saya: "Stok harus dicek lagi pas bayar, soalnya bisa aja udah keduluan orang."
```
- Judul bagian sama persis dengan nama tahap: `Kebutuhan`, `Tampilan`, `Design system`, `Database`, `Backend dan keamanan`, `Frontend`, `Desain sistem`, `Tech stack`, `Struktur kode dan aturan AI`, `Infra`, `Kasir, gudang, dan tim`, `Asisten AI`.
- `Kata saya:` berisi kalimat pengguna apa adanya. Jangan dikarang atau dirapikan. Kalau pengguna melewatinya, jangan tulis baris itu; pengecek hanya memberi catatan.
- Paling banyak lima istilah per tahap.

## Urutan membangun
Bagian terakhir PLAN.md. Mulai dari yang paling cepat bisa dicoba pengguna. Setiap langkah punya hasil yang terlihat, tes yang harus LULUS, dan titik berhenti untuk ditunjukkan.
