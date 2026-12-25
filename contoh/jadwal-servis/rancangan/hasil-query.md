# Hasil ukur query

Ditulis oleh query.mjs. Jangan diubah dengan tangan. Datanya palsu dan sengaja banyak: pelanggan 20.000, teknisi 200, layanan 30, jadwal 100.000, ringkasan_bulanan 120.

LULUS berarti yang dibaca paling banyak 2.000 baris, atau paling banyak 20 kali yang dipakai. Waktunya dari satu komputer tanpa antrean, jadi yang dinilai jumlah baris, bukan waktunya.

- LULUS: 6
- BOLEH, dengan alasan tertulis: 0
- GAGAL: 0
- BELUM DIUJI: 0

| Query | Dibaca | Dipakai | Waktu | Status |
|---|---|---|---|---|
| Jadwal saya | 5 | 5 | 0,02 ms | LULUS |
| Semua jadwal, lanjut dari baris terakhir | 25 | 25 | 0,03 ms | LULUS |
| Nama pelanggan untuk satu daftar | 25 | 25 | 0,09 ms | LULUS |
| Teknisi yang sibuk pada satu jam | 2 | 2 | 0,08 ms | LULUS |
| Laporan setahun | 12 | 12 | 0,03 ms | LULUS |
| Tandai selesai | 1 | 0 | 0,02 ms | LULUS |
