# Tahap 9: Struktur kode dan aturan AI

Tujuan: kode mudah ditemukan, dan AI bekerja dengan aturan yang jelas.

## Mainkan
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> kode
```
Kejadiannya: ongkir berubah tetapi satu tempat terlewat, kode bayar sulit dicari, AI mengubah database tanpa bertanya, AI bilang selesai tanpa bukti, paket palsu, perintah tersembunyi di halaman web.

## Pasang aturan AI
Jelaskan isinya dulu, lalu minta izin sebelum menulis ke folder proyek:
```sh
node <folder skill>/scripts/siapkan.mjs <folder proyek> aturan-ai
```

| File | Gunanya |
|---|---|
| `CLAUDE.md` | Aturan kerja untuk AI: rencana dulu, bukti sebelum selesai, rahasia, paket, susunan kode |
| `AGENTS.md` | Menunjuk ke CLAUDE.md, untuk AI lain |
| `.claude/settings.json` | Claude Code tidak membaca `.env` lewat alat bacanya, dan bertanya sebelum commit, push, menghapus, atau memasang paket |
| `.gitignore`, `.env.example` | Rahasia tidak ikut terunggah |

File yang sudah ada tidak ditimpa. Tunjukkan bedanya dan gabungkan bersama pengguna. Sesuaikan CLAUDE.md dengan pilihan pengguna, terutama `ai-langsung-ubah` (ubahan mana yang menunggu izin) dan `ai-bilang-selesai` (bukti apa yang diminta).

Jujur soal batasnya: pengaturan ini mengurangi kecelakaan, bukan tembok. Perintah yang ditulis dengan cara lain masih bisa lolos, jadi kunci asli sebaiknya tidak pernah ada di laptop pengembangan.

## Tulis: rancangan/struktur-kode.md
- `## Peta folder`: pohon folder pendek dengan satu kalimat per folder, sesuai pilihan di `cari-kode-bayar`.
- `## Satu tempat untuk satu aturan`: tabel `| Aturan | Tempatnya |` untuk harga, ongkir, batas waktu bayar, hak akses, status pesanan.
- `## Arah panggilan`: tampilan → aturan → data. Tidak boleh lompat.
- `## Tes`: tes aturan, tes kejadian dengan database sungguhan, dan satu tes belanja dari awal sampai lunas.

Contoh untuk Next.js: `app/` hanya halaman dan pintu backend yang tipis, `fitur/<nama>/` berisi aturan dan tesnya, `data/` berisi akses database dan migrasi, `komponen/` berisi design system. Tidak perlu lapisan tambahan sampai ada alasannya.

## Selesai kalau
Pengguna bisa menunjuk di mana ongkir diubah, dan tahu harus bertanya "mana buktinya?" saat AI bilang selesai.
