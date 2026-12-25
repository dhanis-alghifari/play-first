-- Query yang dipakai aplikasi, untuk diukur dengan query.mjs ukur.
-- {{tabel.kolom}} diganti satu isi yang ada. {{tabel.kolom*50}} diganti 50 isi.

-- query: Jadwal saya
SELECT id, waktu, status FROM jadwal WHERE pelanggan_id = {{pelanggan.id}} ORDER BY id DESC LIMIT 25;

-- query: Semua jadwal, lanjut dari baris terakhir
SELECT id, pelanggan_id, waktu, status FROM jadwal WHERE id < 50000 ORDER BY id DESC LIMIT 25;

-- query: Nama pelanggan untuk satu daftar
SELECT id, nama FROM pelanggan WHERE id IN ({{pelanggan.id*25}});

-- query: Teknisi yang sibuk pada satu jam
SELECT teknisi_id FROM jadwal WHERE waktu && tstzrange(now() - interval '3 hours', now()) AND status <> 'batal';

-- query: Laporan setahun
SELECT bulan, selesai, batal FROM ringkasan_bulanan ORDER BY bulan DESC LIMIT 12;

-- query: Tandai selesai
UPDATE jadwal SET status = 'selesai' WHERE id = {{jadwal.id}} AND status = 'dipesan';
