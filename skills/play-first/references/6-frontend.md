# Tahap 6: Frontend

Tujuan: pengguna paham bahwa layar hanya bertanya dan menunjukkan jawaban. Di sini halaman dari tahap 2 disambungkan ke pintu dari tahap 5.

Tahap ini setelah backend, karena halaman baru bisa disambungkan kalau pintunya sudah ada. Warna dan komponen sudah selesai di tahap 2 dan 3, jadi jangan ditanyakan lagi.

## Mainkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> frontend
```
1. **Simpan.** Empat hal ditaruh di layar, di HP pembeli, atau di backend.
2. **Putuskan.** Enam kejadian: keranjang hilang, isian hilang, harga berubah saat halaman terbuka, tautan salah tujuan, waktu masuk habis, dan layar yang bilang berhasil terlalu cepat.
3. **Sambungan.** Setiap halaman dengan pintu yang diambil dan dikirim. Isinya dari kartu "Wajib sekarang", jadi siapkan juga tahap `kebutuhan`.

- `layar-isian` dan `layar-jujur` adalah aturan wajib.
- `layar-keranjang` menentukan apakah keranjang ada di HP atau di akun. Kalau di akun, tambahkan catatan dan pintunya.
- `layar-tautan` menentukan alamat halaman. Alamat halaman pribadi tetap dijaga backend.

## Tulis: rancangan/frontend.md
```markdown
## Sambungan halaman
| Halaman | Mengambil | Mengirim | Setelah berhasil |
|---|---|---|---|
| Rak toko | `GET /produk` | tidak ada | Barang, harga, dan sisa stok |
| Pesanan saya | `GET /pesanan/{id}` | `POST /pesanan/{id}/batal` | Status Batal, setelah backend menjawab |

## Tempat menyimpan data
| Data | Disimpan di | Kenapa |
|---|---|---|
| Menu terbuka | Layar | Tidak perlu diingat |
| Keranjang sebelum masuk | Perangkat | Pembeli bisa memilih tanpa akun |
| Total yang ditagih | Backend | Tidak boleh diubah dari browser |

## Alamat halaman
```
- Semua halaman di `rancangan/tampilan.md` harus ada di tabel pertama, dengan nama yang sama.
- Pintunya ditulis persis seperti di `rancangan/backend.md`. Pengecek mencocokkannya.
- "Disimpan di" diawali Layar, Perangkat, atau Backend. Password tidak pernah disimpan di perangkat.
- Keadaan kosong, memuat, dan gagal sudah ada di `rancangan/tampilan.md`. Jangan ditulis dua kali.

Kalau sebuah halaman butuh pintu yang belum ada, kembali ke tahap 5 dan putuskan siapa yang boleh membukanya. Jangan menambah pintu diam-diam.

## Selesai kalau
Tidak ada halaman tanpa sambungan, setiap data punya satu tempat, dan pengguna bisa menjelaskan kenapa layar menunggu jawaban backend sebelum bilang berhasil.
