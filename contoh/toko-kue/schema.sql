-- Dapur Manis, PostgreSQL 14+. Dibaca AI; penjelasan untuk pengguna ada di PLAN.md.
-- Uang dalam rupiah utuh. "Hari ini" selalu dihitung dengan jam toko:
-- (now() AT TIME ZONE 'Asia/Jakarta')::date

BEGIN;

CREATE TABLE pengguna (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama         text NOT NULL,
  email        text NOT NULL,
  sandi_hash   text NOT NULL,
  peran        text NOT NULL DEFAULT 'pembeli' CHECK (peran IN ('pembeli', 'penjual')),
  dibuat_pada  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX pengguna_email_unik ON pengguna (lower(email));

CREATE TABLE produk (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama          text NOT NULL,
  keterangan    text NOT NULL DEFAULT '',
  foto_url      text,
  harga         bigint NOT NULL CHECK (harga > 0),
  dihapus_pada  timestamptz,  -- disembunyikan; jangan DELETE produk
  dibuat_pada   timestamptz NOT NULL DEFAULT now(),
  kategori      text  -- boleh kosong; kuenya tetap tampil di "Semua"
);
CREATE INDEX produk_dijual ON produk (id DESC) WHERE dihapus_pada IS NULL;
CREATE INDEX produk_per_kategori ON produk (kategori, id DESC) WHERE dihapus_pada IS NULL;
-- Mencari sebagian nama, misalnya "coklat", tanpa membaca semua kue.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX produk_cari_nama ON produk USING gin (nama gin_trgm_ops) WHERE dihapus_pada IS NULL;

CREATE TABLE tarif_ongkir (
  id      bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kota    text NOT NULL UNIQUE,
  ongkir  bigint NOT NULL CHECK (ongkir >= 0)
);

-- Selalu tepat satu baris.
CREATE TABLE pengaturan_toko (
  id                  boolean PRIMARY KEY DEFAULT true CHECK (id),
  maksimal_sehari     integer NOT NULL DEFAULT 20 CHECK (maksimal_sehari BETWEEN 1 AND 1000),
  paling_lambat_hari  integer NOT NULL DEFAULT 1 CHECK (paling_lambat_hari BETWEEN 1 AND 60),
  paling_jauh_hari    integer NOT NULL DEFAULT 60 CHECK (paling_jauh_hari BETWEEN 1 AND 365),
  batas_bayar_jam     integer NOT NULL DEFAULT 24 CHECK (batas_bayar_jam BETWEEN 1 AND 168),
  CHECK (paling_jauh_hari >= paling_lambat_hari)
);

-- Baris dibuat saat tanggalnya pertama kali dipakai, dengan batas dari pengaturan_toko.
CREATE TABLE jadwal (
  tanggal  date PRIMARY KEY,
  batas    integer NOT NULL CHECK (batas >= 0),
  terisi   integer NOT NULL DEFAULT 0 CHECK (terisi >= 0),
  libur    boolean NOT NULL DEFAULT false,
  CHECK (terisi <= batas)
);

CREATE TABLE pesanan (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pembeli_id       bigint NOT NULL REFERENCES pengguna (id) ON DELETE RESTRICT,
  -- Dibuat browser; permintaan yang sama tidak membuat pesanan kedua.
  kunci_permintaan uuid NOT NULL,
  untuk_tanggal    date NOT NULL REFERENCES jadwal (tanggal) ON DELETE RESTRICT,
  status           text NOT NULL DEFAULT 'menunggu_bayar'
                   CHECK (status IN ('menunggu_bayar', 'pembayaran_diproses', 'lunas', 'dikirim', 'batal')),
  nama_penerima    text NOT NULL,
  telepon          text NOT NULL,
  kota             text NOT NULL,
  alamat           text NOT NULL,
  ongkir           bigint NOT NULL CHECK (ongkir >= 0),  -- salinan saat dipesan
  total            bigint NOT NULL CHECK (total > 0),
  -- true selama pesanan ini memakai satu jatah; mencegah jatah dibuka dua kali.
  jatah_terpakai   boolean NOT NULL DEFAULT false,
  bayar_sebelum    timestamptz NOT NULL,
  dibuat_pada      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (pembeli_id, kunci_permintaan),
  CHECK (jatah_terpakai = (status IN ('pembayaran_diproses', 'lunas', 'dikirim')))
);
CREATE INDEX pesanan_pembeli ON pesanan (pembeli_id, dibuat_pada DESC);
CREATE INDEX pesanan_per_tanggal ON pesanan (untuk_tanggal, status);
CREATE INDEX pesanan_kedaluwarsa ON pesanan (bayar_sebelum)
  WHERE status IN ('menunggu_bayar', 'pembayaran_diproses');

-- nama_produk dan harga adalah salinan saat dipesan; jangan diubah.
CREATE TABLE isi_pesanan (
  id                  bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pesanan_id          bigint NOT NULL REFERENCES pesanan (id) ON DELETE RESTRICT,
  produk_id           bigint NOT NULL REFERENCES produk (id) ON DELETE RESTRICT,  -- tanpa index: kue hanya disembunyikan, dan isi pesanan selalu dicari lewat pesanannya
  nama_produk         text NOT NULL,
  harga               bigint NOT NULL CHECK (harga > 0),
  jumlah              integer NOT NULL CHECK (jumlah BETWEEN 1 AND 10),
  permintaan_khusus   text CHECK (length(permintaan_khusus) <= 200)
);
CREATE INDEX isi_per_pesanan ON isi_pesanan (pesanan_id);

CREATE TABLE pembayaran (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pesanan_id       bigint NOT NULL REFERENCES pesanan (id) ON DELETE RESTRICT,  -- tanpa index: pencariannya memakai satu_pembayaran_aktif
  kunci_idempoten  uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  id_layanan       text UNIQUE,
  jumlah           bigint NOT NULL CHECK (jumlah > 0),
  -- masuk_terlambat: uang masuk setelah pesanan batal. Wajib dikembalikan.
  status           text NOT NULL DEFAULT 'menunggu'
                   CHECK (status IN ('menunggu', 'berhasil', 'gagal', 'masuk_terlambat')),
  dibuat_pada      timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX satu_pembayaran_aktif ON pembayaran (pesanan_id)
  WHERE status IN ('menunggu', 'berhasil');

CREATE TABLE pengembalian_uang (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pembayaran_id  bigint NOT NULL UNIQUE REFERENCES pembayaran (id) ON DELETE RESTRICT,
  jumlah         bigint NOT NULL CHECK (jumlah > 0),
  status         text NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'berhasil', 'gagal')),
  dibuat_pada    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE kabar_pembayaran (
  id_kabar       text PRIMARY KEY,
  pembayaran_id  bigint NOT NULL REFERENCES pembayaran (id) ON DELETE RESTRICT,  -- tanpa index: kabar hanya dicari lewat id_kabar
  jenis          text NOT NULL,
  diterima_pada  timestamptz NOT NULL DEFAULT now()
);

-- Token asli hanya ada di cookie atau email; yang disimpan sidiknya (SHA-256).
CREATE TABLE sesi (
  token_hash     bytea PRIMARY KEY,
  pengguna_id    bigint NOT NULL REFERENCES pengguna (id) ON DELETE CASCADE,
  berakhir_pada  timestamptz NOT NULL
);
CREATE INDEX sesi_per_pengguna ON sesi (pengguna_id);

CREATE TABLE tautan_sekali_pakai (
  token_hash     bytea PRIMARY KEY,
  pengguna_id    bigint NOT NULL REFERENCES pengguna (id) ON DELETE CASCADE,
  berakhir_pada  timestamptz NOT NULL,
  dipakai_pada   timestamptz
);
CREATE INDEX tautan_per_pengguna ON tautan_sekali_pakai (pengguna_id);

CREATE TABLE percobaan_masuk (
  kunci           text PRIMARY KEY,  -- 'akun:<sidik>' atau 'jaringan:<sidik>'
  jumlah_salah    integer NOT NULL DEFAULT 0 CHECK (jumlah_salah >= 0),
  ditahan_sampai  timestamptz,
  diubah_pada     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE tugas_belakang (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  jenis          text NOT NULL CHECK (jenis IN ('email', 'tanya_status_bayar', 'kembalikan_uang', 'pesanan_kedaluwarsa')),
  kunci          text NOT NULL UNIQUE,  -- misalnya 'nota:101', supaya tidak dibuat dua kali
  isi            jsonb NOT NULL DEFAULT '{}',
  percobaan      integer NOT NULL DEFAULT 0 CHECK (percobaan >= 0),
  jalankan_pada  timestamptz NOT NULL DEFAULT now(),
  selesai_pada   timestamptz
);
CREATE INDEX tugas_berikutnya ON tugas_belakang (jalankan_pada) WHERE selesai_pada IS NULL;

-- Hanya ditambah. Tanpa password, token, atau data kartu.
CREATE TABLE catatan_kejadian (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pelaku_id     bigint REFERENCES pengguna (id) ON DELETE SET NULL,  -- tanpa index: akun disamarkan, tidak dihapus
  tindakan      text NOT NULL,
  sasaran       text NOT NULL,
  rincian       jsonb NOT NULL DEFAULT '{}',
  terjadi_pada  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX kejadian_per_sasaran ON catatan_kejadian (tindakan, sasaran);

COMMIT;

-- Catatan untuk backend:
-- 1. Bayar, pindah tanggal, batal, kedaluwarsa, dan kabar pembayaran: satu transaksi, mulai dengan
--    SELECT ... FROM pesanan WHERE id = $1 FOR UPDATE, lalu cek status dan pemilik.
-- 2. Ambil jatah, hanya saat membayar. Batas memesan dicek di pernyataan yang sama:
--    UPDATE jadwal SET terisi = terisi + 1
--     WHERE tanggal = $1 AND NOT libur AND terisi < batas
--       AND tanggal - (now() AT TIME ZONE 'Asia/Jakarta')::date >= $paling_lambat_hari;
--    0 baris berarti penuh, libur, atau terlambat: jangan hubungi layanan pembayaran.
-- 3. Buka jatah (terisi - 1) hanya kalau pesanan.jatah_terpakai masih true, lalu jadikan false.
-- 4. Hubungi layanan pembayaran setelah transaksi selesai, dengan kunci_idempoten.
