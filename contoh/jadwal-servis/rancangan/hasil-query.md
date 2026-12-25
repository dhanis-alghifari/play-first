# Hasil ukur query

Ditulis oleh query.mjs. Jangan diubah dengan tangan. Datanya palsu dan sengaja banyak: akun 100.000, sesi 100.000, tautan_password 100.000, percobaan_masuk 100.000, pelanggan 20.000, teknisi 200, layanan 30, jadwal 100.000, hari_teknisi 100.000, foto 100.000, catatan_kejadian 100.000, tugas 100.000, ringkasan_bulanan 120.

LULUS berarti yang dibaca paling banyak 2.000 baris, atau paling banyak 20 kali yang dipakai. Waktunya dari satu komputer tanpa antrean, jadi yang dinilai jumlah baris, bukan waktunya.

- LULUS: 12
- BOLEH, dengan alasan tertulis: 0
- GAGAL: 0
- BELUM DIUJI: 0

| Query | Dibaca | Dipakai | Waktu | Status |
|---|---|---|---|---|
| Jadwal saya | 5 | 5 | 0,02 ms | LULUS |
| Semua jadwal, lanjut dari baris terakhir | 25 | 25 | 0,03 ms | LULUS |
| Nama pelanggan untuk satu daftar | 25 | 25 | 0,05 ms | LULUS |
| Teknisi yang sibuk pada satu jam | 2 | 2 | 0,06 ms | LULUS |
| Laporan setahun | 12 | 12 | 0,01 ms | LULUS |
| Tandai selesai | 1 | 0 | 0,02 ms | LULUS |
| Siapa yang sedang masuk | 1 | 0 | 0,02 ms | LULUS |
| Satu jadwal, hanya untuk pemiliknya | 1 | 0 | 0,01 ms | LULUS |
| Rumah teknisi pada satu hari | 0 | 0 | 0,01 ms | LULUS |
| Foto satu jadwal | 1 | 1 | 0,01 ms | LULUS |
| Riwayat satu jadwal | 1 | 1 | 0,02 ms | LULUS |
| Pengingat yang harus dikirim sekarang | 25 | 25 | 0,06 ms | LULUS |
