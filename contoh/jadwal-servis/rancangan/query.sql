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

-- query: Siapa yang sedang masuk
SELECT akun.id, akun.peran FROM sesi JOIN akun ON akun.id = sesi.akun_id WHERE sesi.sidik = {{sesi.sidik}} AND sesi.habis_pada > now();

-- query: Satu jadwal, hanya untuk pemiliknya
SELECT id, waktu, status, alamat FROM jadwal WHERE id = {{jadwal.id}} AND pelanggan_id = {{pelanggan.id}};

-- query: Rumah teknisi pada satu hari
SELECT terisi FROM hari_teknisi WHERE teknisi_id = {{teknisi.id}} AND tanggal = current_date;

-- query: Foto satu jadwal
SELECT nama_file FROM foto WHERE jadwal_id = {{jadwal.id}};

-- query: Riwayat satu jadwal
SELECT tindakan, dari, menjadi, alasan, dibuat_pada FROM catatan_kejadian WHERE jadwal_id = {{jadwal.id}} ORDER BY id DESC LIMIT 25;

-- query: Pengingat yang harus dikirim sekarang
SELECT id, jadwal_id FROM tugas WHERE status = 'menunggu' AND jalankan_pada <= now() ORDER BY jalankan_pada LIMIT 25;
