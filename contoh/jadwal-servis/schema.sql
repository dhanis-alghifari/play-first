-- Servis Sejuk, PostgreSQL 14+. Contoh database untuk aplikasi yang bukan toko.
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE akun (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email        text NOT NULL UNIQUE,  -- selalu huruf kecil
  sandi_hash   text NOT NULL,         -- Argon2id, bukan password aslinya
  peran        text NOT NULL DEFAULT 'pelanggan' CHECK (peran IN ('pelanggan', 'teknisi', 'admin')),
  dibuat_pada  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sesi (
  sidik       text PRIMARY KEY,  -- hash dari isi cookie, bukan isinya
  akun_id     bigint NOT NULL REFERENCES akun (id) ON DELETE CASCADE,
  habis_pada  timestamptz NOT NULL
);
CREATE INDEX sesi_per_akun ON sesi (akun_id);

CREATE TABLE tautan_password (
  sidik         text PRIMARY KEY,
  akun_id       bigint NOT NULL REFERENCES akun (id) ON DELETE CASCADE,
  habis_pada    timestamptz NOT NULL,
  dipakai_pada  timestamptz
);
CREATE INDEX tautan_password_per_akun ON tautan_password (akun_id);

CREATE TABLE percobaan_masuk (
  kunci         text PRIMARY KEY,  -- sidik email atau sidik jaringan
  jumlah        integer NOT NULL DEFAULT 0,
  ditahan_pada  timestamptz
);

CREATE TABLE pelanggan (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  akun_id      bigint NOT NULL UNIQUE REFERENCES akun (id) ON DELETE RESTRICT,
  nama         text NOT NULL,
  telepon      text NOT NULL UNIQUE,
  dibuat_pada  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE teknisi (
  id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  akun_id  bigint NOT NULL UNIQUE REFERENCES akun (id) ON DELETE RESTRICT,
  nama     text NOT NULL,
  aktif    boolean NOT NULL DEFAULT true  -- jangan DELETE teknisi, namanya ada di jadwal lama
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
  alamat        text NOT NULL CHECK (length(alamat) <= 300),
  waktu         tstzrange NOT NULL,
  status        text NOT NULL DEFAULT 'dipesan' CHECK (status IN ('dipesan', 'selesai', 'batal')),
  dibuat_pada   timestamptz NOT NULL DEFAULT now(),
  -- Satu teknisi tidak bisa berada di dua tempat.
  EXCLUDE USING gist (teknisi_id WITH =, waktu WITH &&) WHERE (status <> 'batal')
);
CREATE INDEX jadwal_per_pelanggan ON jadwal (pelanggan_id, id DESC);
CREATE INDEX jadwal_per_teknisi ON jadwal (teknisi_id, id DESC);
CREATE INDEX jadwal_per_waktu ON jadwal USING gist (waktu);

-- Paling banyak 4 rumah sehari. Backend menambah terisi dengan satu perintah bersyarat, bersama jadwalnya.
CREATE TABLE hari_teknisi (
  teknisi_id  bigint NOT NULL REFERENCES teknisi (id) ON DELETE RESTRICT,
  tanggal     date NOT NULL,  -- menurut WIB
  terisi      integer NOT NULL DEFAULT 0 CHECK (terisi BETWEEN 0 AND 4),
  PRIMARY KEY (teknisi_id, tanggal)
);

-- Jadwal baru bisa menjadi selesai kalau ada barisnya di sini.
CREATE TABLE foto (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  jadwal_id    bigint NOT NULL REFERENCES jadwal (id) ON DELETE RESTRICT,
  nama_file    text NOT NULL UNIQUE,  -- dibuat backend, bukan nama dari HP
  dibuat_pada  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX foto_per_jadwal ON foto (jadwal_id);

-- Riwayat hanya ditambah, tidak pernah diubah.
CREATE TABLE catatan_kejadian (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  akun_id      bigint NOT NULL REFERENCES akun (id) ON DELETE RESTRICT,
  jadwal_id    bigint REFERENCES jadwal (id) ON DELETE RESTRICT,
  tindakan     text NOT NULL,
  dari         text,
  menjadi      text,
  alasan       text,
  dibuat_pada  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX catatan_kejadian_per_jadwal ON catatan_kejadian (jadwal_id, id DESC);
CREATE INDEX catatan_kejadian_per_akun ON catatan_kejadian (akun_id, id DESC);

-- Kabar yang dikirim belakangan, dan dicoba lagi kalau gagal.
CREATE TABLE tugas (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kunci            text NOT NULL UNIQUE,  -- supaya satu pengingat dikirim satu kali
  jadwal_id        bigint NOT NULL REFERENCES jadwal (id) ON DELETE RESTRICT,
  status           text NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'selesai', 'gagal')),
  percobaan        integer NOT NULL DEFAULT 0,
  jalankan_pada    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tugas_per_jadwal ON tugas (jadwal_id);
CREATE INDEX tugas_menunggu ON tugas (jalankan_pada) WHERE status = 'menunggu';

-- Laporan membaca ini, bukan menghitung ulang semua jadwal. Diperbarui setiap jam.
CREATE TABLE ringkasan_bulanan (
  bulan          date PRIMARY KEY,
  selesai        integer NOT NULL,
  batal          integer NOT NULL,
  dihitung_pada  timestamptz NOT NULL
);
