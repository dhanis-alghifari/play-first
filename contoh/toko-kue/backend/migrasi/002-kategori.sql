-- Kategori untuk tombol di rak toko. Kue lama dibiarkan kosong dan tetap tampil di "Semua".
BEGIN;
ALTER TABLE produk ADD COLUMN kategori text;
COMMIT;
