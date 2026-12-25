# Hasil ukur query

Ditulis oleh query.mjs. Jangan diubah dengan tangan. Datanya palsu dan sengaja banyak: pengguna 100.000, produk 20.000, tarif_ongkir 500, pengaturan_toko 1, jadwal 3.650, pesanan 100.000, isi_pesanan 100.000, pembayaran 100.000, pengembalian_uang 100.000, kabar_pembayaran 100.000, sesi 100.000, tautan_sekali_pakai 100.000, percobaan_masuk 100.000, tugas_belakang 100.000, catatan_kejadian 100.000.

LULUS berarti yang dibaca paling banyak 2.000 baris, atau paling banyak 20 kali yang dipakai. Waktunya dari satu komputer tanpa antrean, jadi yang dinilai jumlah baris, bukan waktunya.

- LULUS: 86
- BOLEH, dengan alasan tertulis: 1
- GAGAL: 0
- BELUM DIUJI: 0

| Query | Dibaca | Dipakai | Waktu | Status |
|---|---|---|---|---|
| SELECT * FROM percobaan_masuk WHERE kunci = $1 FOR UPDATE | 0 | 0 | 0,03 ms | LULUS |
| UPDATE percobaan_masuk SET jumlah_salah = $2, ditahan_sampai = $3, diubah_pada = $4 WHERE  | 0 | 0 | 0,03 ms | LULUS |
| SELECT id, nama, peran, sandi_hash FROM pengguna WHERE lower(email) = $1 | 0 | 0 | 0,01 ms | LULUS |
| DELETE FROM percobaan_masuk WHERE kunci = $1 | 0 | 0 | 0,02 ms | LULUS |
| UPDATE percobaan_masuk SET jumlah_salah = greatest(jumlah_salah - 1, 0), ditahan_sampai =  | 0 | 0 | 0,02 ms | LULUS |
| SELECT id, nama, keterangan, foto_url, harga, kategori FROM produk WHERE dihapus_pada IS N | 25 | 25 | 0,03 ms | LULUS |
| SELECT DISTINCT kategori FROM produk WHERE dihapus_pada IS NULL AND kategori IS NOT NULL O | 14.433 | 8 | 3,35 ms | BOLEH: Membaca semua kue yang dijual untuk tombol kategori. Kuenya paling banyak 20.000, dan yang dibaca index-nya saja, jadi tetap di bawah 10 milidetik |
| DELETE FROM sesi WHERE token_hash = $1 | 0 | 0 | 0,02 ms | LULUS |
| SELECT id, nama, keterangan, foto_url, harga, kategori FROM produk WHERE dihapus_pada IS N | 25 | 25 | 0,03 ms | LULUS |
| SELECT p.id, p.nama, p.peran FROM sesi s JOIN pengguna p ON p.id = s.pengguna_id WHERE s.t | 0 | 0 | 0,02 ms | LULUS |
| SELECT id, untuk_tanggal, status, nama_penerima, telepon, kota, alamat, ongkir, total, bay | 1 | 1 | 0,02 ms | LULUS |
| SELECT pesanan_id, produk_id, nama_produk, harga, jumlah, permintaan_khusus FROM isi_pesan | 0 | 0 | 0,03 ms | LULUS |
| SELECT id FROM pengguna WHERE lower(email) = $1 | 0 | 0 | 0,02 ms | LULUS |
| SELECT id FROM pesanan WHERE pembeli_id = $1 AND kunci_permintaan = $2 | 0 | 0 | 0,01 ms | LULUS |
| SELECT * FROM pengaturan_toko | 1 | 1 | 0,01 ms | LULUS |
| SELECT * FROM jadwal WHERE tanggal = $1 | 0 | 0 | 0,01 ms | LULUS |
| SELECT id, nama, harga FROM produk WHERE id = ANY($1) AND dihapus_pada IS NULL | 1 | 1 | 0,02 ms | LULUS |
| SELECT ongkir FROM tarif_ongkir WHERE kota = $1 | 0 | 0 | 0,01 ms | LULUS |
| SELECT id, untuk_tanggal, status, nama_penerima, telepon, kota, alamat, ongkir, total, bay | 1 | 0 | 0,03 ms | LULUS |
| SELECT p.id, b.id AS pembayaran, b.kunci_idempoten, b.jumlah FROM pesanan p LEFT JOIN pemb | 200 | 200 | 0,84 ms | LULUS |
| UPDATE tugas_belakang SET percobaan = percobaan + 1, jalankan_pada = $2 WHERE id = ( SELEC | 34 | 1 | 0,21 ms | LULUS |
| SELECT nama, email FROM pengguna WHERE id = $1 AND email NOT LIKE '%@tidak-ada.invalid' | 1 | 1 | 0,01 ms | LULUS |
| UPDATE tugas_belakang SET selesai_pada = $2 WHERE id = $1 | 1 | 1 | 0,07 ms | LULUS |
| UPDATE tautan_sekali_pakai SET dipakai_pada = $2 WHERE token_hash = $1 AND dipakai_pada IS | 0 | 0 | 0,02 ms | LULUS |
| UPDATE pengguna SET sandi_hash = $2 WHERE id = $1 | 1 | 1 | 0,10 ms | LULUS |
| DELETE FROM sesi WHERE pengguna_id = $1 | 0 | 0 | 0,02 ms | LULUS |
| DELETE FROM tautan_sekali_pakai WHERE pengguna_id = $1 AND dipakai_pada IS NULL | 0 | 0 | 0,02 ms | LULUS |
| SELECT * FROM pesanan WHERE id = $1 AND ($2::bigint IS NULL OR pembeli_id = $2) FOR UPDATE | 1 | 0 | 0,03 ms | LULUS |
| UPDATE jadwal SET terisi = terisi + 1 WHERE tanggal = $1 AND NOT libur AND terisi < batas | 0 | 0 | 0,02 ms | LULUS |
| SELECT libur FROM jadwal WHERE tanggal = $1 | 0 | 0 | 0,01 ms | LULUS |
| SELECT * FROM jadwal WHERE tanggal BETWEEN $1 AND $2 | 0 | 0 | 0,01 ms | LULUS |
| SELECT id, untuk_tanggal, status, nama_penerima, telepon, kota, alamat, ongkir, total, bay | 50 | 50 | 0,03 ms | LULUS |
| SELECT * FROM jadwal WHERE tanggal >= $1::date AND tanggal < $1::date + interval '1 month' | 0 | 0 | 0,01 ms | LULUS |
| UPDATE pesanan SET status = 'pembayaran_diproses', jatah_terpakai = true WHERE id = $1 | 1 | 1 | 0,10 ms | LULUS |
| UPDATE percobaan_masuk SET jumlah_salah = $2, ditahan_sampai = $3, diubah_pada = $4 WHERE  | 0 | 0 | 0,06 ms | LULUS |
| UPDATE pembayaran SET id_layanan = $2 WHERE id = $1 AND id_layanan IS NULL | 0 | 0 | 0,02 ms | LULUS |
| SELECT id, pesanan_id FROM pembayaran WHERE kunci_idempoten = $1 | 0 | 0 | 0,01 ms | LULUS |
| SELECT * FROM pesanan WHERE id = $1 AND ($2::bigint IS NULL OR pembeli_id = $2) FOR UPDATE | 1 | 1 | 0,04 ms | LULUS |
| SELECT * FROM pembayaran WHERE id = $1 FOR UPDATE | 1 | 1 | 0,02 ms | LULUS |
| UPDATE pembayaran SET status = 'berhasil' WHERE id = $1 | 1 | 1 | 0,06 ms | LULUS |
| UPDATE pesanan SET status = 'lunas' WHERE id = $1 | 1 | 1 | 0,09 ms | LULUS |
| SELECT kota, ongkir FROM tarif_ongkir ORDER BY kota | 500 | 500 | 0,21 ms | LULUS |
| SELECT id, nama, keterangan, foto_url, harga, kategori FROM produk WHERE dihapus_pada IS N | 1 | 1 | 0,03 ms | LULUS |
| SELECT last_value, is_called FROM public.catatan_kejadian_id_seq | 1 | 1 | 0,01 ms | LULUS |
| SELECT last_value, is_called FROM public.isi_pesanan_id_seq | 1 | 1 | 0,01 ms | LULUS |
| SELECT last_value, is_called FROM public.pembayaran_id_seq | 1 | 1 | 0,01 ms | LULUS |
| SELECT last_value, is_called FROM public.pengembalian_uang_id_seq | 1 | 1 | 0,01 ms | LULUS |
| SELECT last_value, is_called FROM public.pengguna_id_seq | 1 | 1 | 0,01 ms | LULUS |
| SELECT last_value, is_called FROM public.pesanan_id_seq | 1 | 1 | 0,01 ms | LULUS |
| SELECT last_value, is_called FROM public.produk_id_seq | 1 | 1 | 0,01 ms | LULUS |
| SELECT last_value, is_called FROM public.tarif_ongkir_id_seq | 1 | 1 | 0,01 ms | LULUS |
| SELECT last_value, is_called FROM public.tugas_belakang_id_seq | 1 | 1 | 0,01 ms | LULUS |
| SELECT sandi_hash FROM pengguna WHERE id = $1 | 1 | 1 | 0,03 ms | LULUS |
| SELECT 1 FROM pengguna WHERE id = $1 FOR UPDATE | 1 | 1 | 0,03 ms | LULUS |
| SELECT id FROM pesanan WHERE pembeli_id = $1 AND status IN ('menunggu_bayar', 'pembayaran_ | 1 | 1 | 0,02 ms | LULUS |
| SELECT kunci_idempoten FROM pembayaran WHERE pesanan_id = $1 AND status = 'menunggu' | 0 | 0 | 0,02 ms | LULUS |
| UPDATE pesanan SET status = 'batal', jatah_terpakai = false WHERE id = $1 | 1 | 1 | 0,08 ms | LULUS |
| UPDATE pembayaran SET status = 'gagal' WHERE pesanan_id = $1 AND status = 'menunggu' RETUR | 0 | 0 | 0,02 ms | LULUS |
| SELECT u.nama, u.email FROM pesanan p JOIN pengguna u ON u.id = p.pembeli_id WHERE p.id =  | 2 | 1 | 0,03 ms | LULUS |
| SELECT nama, email FROM pengguna WHERE peran = 'penjual' ORDER BY id LIMIT 1 | 1 | 1 | 0,02 ms | LULUS |
| UPDATE pengguna SET nama = 'Akun dihapus', email = 'dihapus-' \|\| id \|\| '@tidak-ada.invalid | 1 | 1 | 0,07 ms | LULUS |
| UPDATE isi_pesanan SET permintaan_khusus = NULL WHERE pesanan_id IN (SELECT id FROM pesana | 2 | 1 | 0,16 ms | LULUS |
| UPDATE pesanan SET nama_penerima = '-', telepon = '-', alamat = '-' WHERE pembeli_id = $1 | 1 | 1 | 0,06 ms | LULUS |
| DELETE FROM tautan_sekali_pakai WHERE pengguna_id = $1 | 1 | 1 | 0,04 ms | LULUS |
| SELECT * FROM jadwal WHERE tanggal = $1 FOR UPDATE | 0 | 0 | 0,01 ms | LULUS |
| UPDATE jadwal SET batas = $2, libur = $3 WHERE tanggal = $1 RETURNING * | 0 | 0 | 0,02 ms | LULUS |
| SELECT * FROM produk WHERE id = $1 FOR UPDATE | 1 | 1 | 0,02 ms | LULUS |
| UPDATE produk SET nama = $2, keterangan = $3, harga = $4, foto_url = $5, dihapus_pada = $6 | 1 | 1 | 0,07 ms | LULUS |
| SELECT * FROM pembayaran WHERE pesanan_id = $1 AND status = 'menunggu' | 1 | 0 | 0,01 ms | LULUS |
| UPDATE pesanan SET untuk_tanggal = $2, bayar_sebelum = $3 WHERE id = $1 | 1 | 1 | 0,06 ms | LULUS |
| SELECT 1 FROM catatan_kejadian WHERE tindakan = 'uang_tanpa_pesanan' AND sasaran = $1 | 0 | 0 | 0,01 ms | LULUS |
| UPDATE jadwal SET terisi = terisi + 1 WHERE tanggal = $1 AND terisi < batas | 0 | 0 | 0,02 ms | LULUS |
| UPDATE jadwal SET terisi = terisi - 1 WHERE tanggal = $1 | 0 | 0 | 0,01 ms | LULUS |
| SELECT 1 | 0 | 1 | 0,00 ms | LULUS |
| SELECT id FROM pembayaran WHERE kunci_idempoten = $1 AND status = 'menunggu' | 0 | 0 | 0,02 ms | LULUS |
| SELECT b.*, p.bayar_sebelum FROM pembayaran b JOIN pesanan p ON p.id = b.pesanan_id WHERE  | 2 | 1 | 0,03 ms | LULUS |
| SELECT u.*, b.kunci_idempoten, b.pesanan_id FROM pengembalian_uang u JOIN pembayaran b ON  | 2 | 1 | 0,02 ms | LULUS |
| UPDATE pengembalian_uang SET status = 'berhasil' WHERE id = $1 | 1 | 1 | 0,05 ms | LULUS |
| UPDATE produk SET nama = $2, keterangan = $3, harga = $4, foto_url = $5, dihapus_pada = $6 | 1 | 1 | 0,08 ms | LULUS |
| UPDATE tugas_belakang SET jalankan_pada = $2 WHERE id = $1 | 1 | 1 | 0,04 ms | LULUS |
| SELECT p.id AS pesanan, i.nama_produk AS nama, i.jumlah, i.permintaan_khusus FROM pesanan  | 0 | 0 | 0,03 ms | LULUS |
| SELECT id, untuk_tanggal, status, nama_penerima, telepon, kota, alamat, ongkir, total, bay | 19 | 0 | 0,01 ms | LULUS |
| SELECT id, nama, keterangan, foto_url, harga, kategori FROM produk WHERE dihapus_pada IS N | 0 | 0 | 0,04 ms | LULUS |
| SELECT id, nama, keterangan, foto_url, harga, kategori, dihapus_pada IS NOT NULL AS disemb | 50 | 50 | 0,04 ms | LULUS |
| UPDATE produk SET nama = $2, keterangan = $3, harga = $4, foto_url = $5, dihapus_pada = $6 | 1 | 1 | 0,10 ms | LULUS |
| SELECT id, nama, keterangan, foto_url, harga, kategori FROM produk WHERE dihapus_pada IS N | 0 | 0 | 0,02 ms | LULUS |
| UPDATE produk SET nama = $2, keterangan = $3, harga = $4, foto_url = $5, dihapus_pada = $6 | 1 | 1 | 0,07 ms | LULUS |

## Perlu dilihat
- dijalankan 20 kali berturut-turut: SELECT p.id, p.nama, p.peran FROM sesi s JOIN pengguna p ON p.id = s.pengguna_id WHERE s.t. Kalau ini mengisi satu daftar, ambil semuanya sekaligus
