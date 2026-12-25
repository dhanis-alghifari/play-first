-- Servis Sejuk, PostgreSQL 14+. Contoh database untuk aplikasi yang bukan toko.
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE pelanggan (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama         text NOT NULL,
  telepon      text NOT NULL UNIQUE,
  dibuat_pada  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE teknisi (
  id     bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama   text NOT NULL,
  aktif  boolean NOT NULL DEFAULT true  -- jangan DELETE teknisi, namanya ada di jadwal lama
);

CREATE TABLE layanan (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama           text NOT NULL,
  lama           interval NOT NULL,
  dihapus_pada   timestamptz  -- disembunyikan, bukan dihapus
);

CREATE TABLE jadwal (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kode_isian    uuid NOT NULL UNIQUE,  -- dari layar, supaya ditekan dua kali tetap satu
  pelanggan_id  bigint NOT NULL REFERENCES pelanggan (id) ON DELETE RESTRICT,
  teknisi_id    bigint NOT NULL REFERENCES teknisi (id) ON DELETE RESTRICT,
  layanan_id    bigint NOT NULL REFERENCES layanan (id) ON DELETE RESTRICT,  -- tanpa index: layanan hanya disembunyikan, dan jadwal tidak pernah dicari lewat layanan
  waktu         tstzrange NOT NULL,
  status        text NOT NULL DEFAULT 'dipesan' CHECK (status IN ('dipesan', 'selesai', 'batal')),
  dibuat_pada   timestamptz NOT NULL DEFAULT now(),
  -- Satu teknisi tidak bisa berada di dua tempat.
  EXCLUDE USING gist (teknisi_id WITH =, waktu WITH &&) WHERE (status <> 'batal')
);
CREATE INDEX jadwal_per_pelanggan ON jadwal (pelanggan_id, id DESC);
CREATE INDEX jadwal_per_teknisi ON jadwal (teknisi_id, id DESC);
CREATE INDEX jadwal_per_waktu ON jadwal USING gist (waktu);

-- Laporan membaca ini, bukan menghitung ulang semua jadwal. Diperbarui setiap jam.
CREATE TABLE ringkasan_bulanan (
  bulan          date PRIMARY KEY,
  selesai        integer NOT NULL,
  batal          integer NOT NULL,
  dihitung_pada  timestamptz NOT NULL
);
