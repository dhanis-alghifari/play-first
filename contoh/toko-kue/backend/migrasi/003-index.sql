-- Pencarian yang tadinya membaca seluruh tabel. Ditemukan dengan query.mjs ukur.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX produk_per_kategori ON produk (kategori, id DESC) WHERE dihapus_pada IS NULL;
CREATE INDEX produk_cari_nama ON produk USING gin (nama gin_trgm_ops) WHERE dihapus_pada IS NULL;
CREATE INDEX sesi_per_pengguna ON sesi (pengguna_id);
CREATE INDEX tautan_per_pengguna ON tautan_sekali_pakai (pengguna_id);
CREATE INDEX kejadian_per_sasaran ON catatan_kejadian (tindakan, sasaran);
