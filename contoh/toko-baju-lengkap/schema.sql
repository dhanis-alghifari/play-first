-- Toko Benang, PostgreSQL 14+. Dibaca AI; penjelasan untuk pengguna ada di PLAN.md.
-- Semua uang dalam rupiah utuh. Aturan yang bergantung pada peran atau
-- perubahan status dijaga backend di dalam transaksi (lihat catatan di bawah).

BEGIN;

CREATE EXTENSION IF NOT EXISTS pg_trgm;  -- pencarian nama produk tanpa membaca semua catatan

CREATE TABLE pengguna (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama          text NOT NULL,
  email         text NOT NULL,
  sandi_hash    text NOT NULL,
  peran         text NOT NULL DEFAULT 'pembeli' CHECK (peran IN ('pembeli', 'penjual')),
  dibuat_pada   timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX pengguna_email_unik ON pengguna (lower(email));
-- Toko ini hanya punya satu penjual.
CREATE UNIQUE INDEX satu_penjual ON pengguna (peran) WHERE peran = 'penjual';

CREATE TABLE produk (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama          text NOT NULL,
  deskripsi     text NOT NULL DEFAULT '',
  foto_url      text,
  harga         bigint NOT NULL CHECK (harga > 0),
  dihapus_pada  timestamptz,  -- soft delete: jangan DELETE produk
  dibuat_pada   timestamptz NOT NULL DEFAULT now()
);
-- Rak toko: produk terbaru dulu, dilanjutkan dari id terakhir ("Muat lagi").
CREATE INDEX produk_dijual ON produk (id DESC) WHERE dihapus_pada IS NULL;
CREATE INDEX produk_cari ON produk USING gin (lower(nama) gin_trgm_ops) WHERE dihapus_pada IS NULL;

CREATE TABLE tarif_ongkir (
  id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  wilayah  text NOT NULL UNIQUE,
  ongkir   bigint NOT NULL CHECK (ongkir >= 0),
  aktif    boolean NOT NULL DEFAULT true
);

-- Selalu tepat satu baris.
CREATE TABLE pengaturan_toko (
  id                boolean PRIMARY KEY DEFAULT true CHECK (id),
  batas_bayar_jam   integer NOT NULL DEFAULT 24 CHECK (batas_bayar_jam BETWEEN 1 AND 168),
  diubah_pada       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ukuran_produk (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  produk_id     bigint NOT NULL REFERENCES produk (id) ON DELETE RESTRICT,
  ukuran        text NOT NULL,
  stok          integer NOT NULL DEFAULT 0 CHECK (stok >= 0),
  UNIQUE (produk_id, ukuran)
);

CREATE TABLE pesanan (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pembeli_id       bigint NOT NULL REFERENCES pengguna (id) ON DELETE RESTRICT,
  status           text NOT NULL DEFAULT 'menunggu_bayar'
                   CHECK (status IN ('menunggu_bayar', 'pembayaran_diproses', 'lunas', 'dikirim', 'batal')),
  nama_penerima    text NOT NULL,
  telepon          text NOT NULL,
  kota             text NOT NULL,
  alamat           text NOT NULL,
  catatan_pembeli  text CHECK (length(catatan_pembeli) <= 500),  -- kosong = tidak pernah diisi
  -- ongkir disalin dari tarif_ongkir saat dipesan; jangan diubah.
  ongkir           bigint NOT NULL DEFAULT 0 CHECK (ongkir >= 0),
  total            bigint NOT NULL CHECK (total > 0),
  -- true selama stok pesanan ini sudah dikurangi; mencegah stok dikembalikan dua kali.
  stok_disisihkan  boolean NOT NULL DEFAULT false,
  bayar_sebelum    timestamptz NOT NULL,
  dikirim_pada     timestamptz,
  diterima_pada    timestamptz,  -- awal hitungan 7 hari untuk menukar barang
  dibuat_pada      timestamptz NOT NULL DEFAULT now(),
  CHECK (stok_disisihkan = (status IN ('pembayaran_diproses', 'lunas', 'dikirim')))
);
CREATE INDEX pesanan_pembeli ON pesanan (pembeli_id, dibuat_pada DESC);
CREATE INDEX pesanan_kedaluwarsa ON pesanan (bayar_sebelum)
  WHERE status IN ('menunggu_bayar', 'pembayaran_diproses');

-- nama_produk, ukuran, dan harga adalah salinan saat dipesan; jangan diubah.
CREATE TABLE isi_pesanan (
  id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pesanan_id        bigint NOT NULL REFERENCES pesanan (id) ON DELETE RESTRICT,
  ukuran_produk_id  bigint NOT NULL REFERENCES ukuran_produk (id) ON DELETE RESTRICT,  -- tanpa index: ukuran tidak pernah dihapus, dan isi pesanan dicari lewat pesanannya
  nama_produk       text NOT NULL,
  ukuran            text NOT NULL,
  harga             bigint NOT NULL CHECK (harga > 0),
  jumlah            integer NOT NULL CHECK (jumlah > 0),
  UNIQUE (pesanan_id, ukuran_produk_id)
);

CREATE TABLE pembayaran (
  id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pesanan_id        bigint NOT NULL REFERENCES pesanan (id) ON DELETE RESTRICT,
  -- Dikirim ke layanan pembayaran sebagai kunci idempoten.
  kunci_idempoten   uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  id_layanan        text UNIQUE,
  jumlah            bigint NOT NULL CHECK (jumlah > 0),
  -- masuk_terlambat: uang masuk, tetapi pesanan sudah batal atau sudah lunas. Wajib dikembalikan.
  status            text NOT NULL DEFAULT 'menunggu'
                    CHECK (status IN ('menunggu', 'berhasil', 'gagal', 'masuk_terlambat')),
  dibuat_pada       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pembayaran_per_pesanan ON pembayaran (pesanan_id);
CREATE UNIQUE INDEX satu_pembayaran_aktif ON pembayaran (pesanan_id)
  WHERE status IN ('menunggu', 'berhasil');

CREATE TABLE pengembalian_uang (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pembayaran_id   bigint NOT NULL UNIQUE REFERENCES pembayaran (id) ON DELETE RESTRICT,
  jumlah          bigint NOT NULL CHECK (jumlah > 0),
  status          text NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'berhasil', 'gagal')),
  id_layanan      text UNIQUE,
  dibuat_pada     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE kabar_pembayaran (
  id_kabar        text PRIMARY KEY,  -- ID dari layanan pembayaran
  pembayaran_id   bigint NOT NULL REFERENCES pembayaran (id) ON DELETE RESTRICT,  -- tanpa index: kabar hanya dicari lewat id kabarnya
  jenis           text NOT NULL,
  diterima_pada   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE daftar_tunggu (
  id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pengguna_id       bigint NOT NULL REFERENCES pengguna (id) ON DELETE CASCADE,
  ukuran_produk_id  bigint NOT NULL REFERENCES ukuran_produk (id) ON DELETE RESTRICT,
  dibuat_pada       timestamptz NOT NULL DEFAULT now(),
  dikabari_pada     timestamptz
);
CREATE INDEX daftar_tunggu_per_pengguna ON daftar_tunggu (pengguna_id);
CREATE INDEX daftar_tunggu_per_ukuran_produk ON daftar_tunggu (ukuran_produk_id);
CREATE UNIQUE INDEX satu_tunggu_aktif ON daftar_tunggu (pengguna_id, ukuran_produk_id)
  WHERE dikabari_pada IS NULL;

CREATE TABLE permintaan_tukar (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  isi_pesanan_id   bigint NOT NULL REFERENCES isi_pesanan (id) ON DELETE RESTRICT,
  alasan           text NOT NULL CHECK (length(alasan) BETWEEN 1 AND 500),
  status           text NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'diterima', 'ditolak')),
  jawaban          text,
  dibuat_pada      timestamptz NOT NULL DEFAULT now(),
  dijawab_pada     timestamptz,
  CHECK ((status = 'menunggu') = (dijawab_pada IS NULL)),
  CHECK (status <> 'ditolak' OR jawaban IS NOT NULL)
);
CREATE INDEX permintaan_tukar_per_isi_pesanan ON permintaan_tukar (isi_pesanan_id);
CREATE UNIQUE INDEX satu_tukar_menunggu ON permintaan_tukar (isi_pesanan_id) WHERE status = 'menunggu';

-- Akun. Token asli hanya ada di cookie atau email; yang disimpan sidiknya (SHA-256).
CREATE TABLE sesi (
  token_hash     bytea PRIMARY KEY,
  pengguna_id    bigint NOT NULL REFERENCES pengguna (id) ON DELETE CASCADE,
  berakhir_pada  timestamptz NOT NULL,
  dibuat_pada    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sesi_pengguna ON sesi (pengguna_id);

CREATE TABLE tautan_sekali_pakai (
  token_hash     bytea PRIMARY KEY,
  pengguna_id    bigint NOT NULL REFERENCES pengguna (id) ON DELETE CASCADE,
  berakhir_pada  timestamptz NOT NULL,
  dipakai_pada   timestamptz
);
CREATE INDEX tautan_sekali_pakai_per_pengguna ON tautan_sekali_pakai (pengguna_id);

-- kunci: 'akun:<sidik email>' atau 'jaringan:<sidik alamat>'. Dihapus setelah 24 jam.
CREATE TABLE percobaan_masuk (
  kunci           text PRIMARY KEY,
  jumlah_salah    integer NOT NULL DEFAULT 0 CHECK (jumlah_salah >= 0),
  ditahan_sampai  timestamptz,
  diubah_pada     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE tugas_belakang (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  jenis            text NOT NULL CHECK (jenis IN ('email', 'tanya_status_bayar', 'kembalikan_uang', 'pesanan_kedaluwarsa')),
  -- Kunci yang sama tidak bisa dibuat dua kali, misalnya 'nota:101'.
  kunci            text NOT NULL UNIQUE,
  isi              jsonb NOT NULL DEFAULT '{}',
  percobaan        integer NOT NULL DEFAULT 0 CHECK (percobaan >= 0),
  jalankan_pada    timestamptz NOT NULL DEFAULT now(),
  selesai_pada     timestamptz,
  menyerah_pada    timestamptz
);
CREATE INDEX tugas_berikutnya ON tugas_belakang (jalankan_pada)
  WHERE selesai_pada IS NULL AND menyerah_pada IS NULL;

-- Hanya ditambah. Tanpa password, token, atau data kartu.
CREATE TABLE catatan_kejadian (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pelaku_id    bigint REFERENCES pengguna (id) ON DELETE SET NULL,  -- tanpa index: akun disamarkan, tidak dihapus
  tindakan     text NOT NULL,
  sasaran      text NOT NULL,
  rincian      jsonb NOT NULL DEFAULT '{}',
  terjadi_pada timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX catatan_terbaru ON catatan_kejadian (terjadi_pada DESC);

-- Kios dan tim. Staf masuk dengan PIN di tablet yang terdaftar, terpisah dari akun pembeli.
CREATE TABLE staf (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama         text NOT NULL,
  peran        text NOT NULL CHECK (peran IN ('kasir', 'kepala_kios', 'kurir')),
  pin_hash     text NOT NULL,
  aktif        boolean NOT NULL DEFAULT true,  -- jangan DELETE staf, namanya ada di catatan lama
  dibuat_pada  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE penjualan_kios (
  id               uuid PRIMARY KEY,  -- dibuat tablet, supaya kiriman ulang tidak menjadi penjualan baru
  nomor            bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  kasir_id         bigint NOT NULL REFERENCES staf (id) ON DELETE RESTRICT,
  cara_bayar       text NOT NULL CHECK (cara_bayar IN ('tunai', 'qris', 'kartu')),
  total            bigint NOT NULL CHECK (total > 0),
  status           text NOT NULL DEFAULT 'terjual' CHECK (status IN ('terjual', 'batal')),
  alasan_batal     text,
  disetujui_oleh   bigint REFERENCES staf (id) ON DELETE RESTRICT,  -- tanpa index: staf hanya dinonaktifkan, tidak dihapus
  dijual_pada      timestamptz NOT NULL,  -- jam di tablet
  diterima_pada    timestamptz NOT NULL DEFAULT now(),
  CHECK (status = 'terjual' OR (alasan_batal IS NOT NULL AND disetujui_oleh IS NOT NULL)),
  CHECK (disetujui_oleh IS NULL OR disetujui_oleh <> kasir_id)
);
CREATE INDEX penjualan_kios_per_kasir ON penjualan_kios (kasir_id, dijual_pada DESC);
CREATE INDEX penjualan_per_hari ON penjualan_kios (dijual_pada DESC);

CREATE TABLE isi_penjualan_kios (
  penjualan_id      uuid NOT NULL REFERENCES penjualan_kios (id) ON DELETE RESTRICT,
  ukuran_produk_id  bigint NOT NULL REFERENCES ukuran_produk (id) ON DELETE RESTRICT,  -- tanpa index: ukuran tidak pernah dihapus, dan isinya dicari lewat penjualannya
  nama_produk       text NOT NULL,
  ukuran            text NOT NULL,
  harga             bigint NOT NULL CHECK (harga > 0),
  jumlah            integer NOT NULL CHECK (jumlah > 0),
  PRIMARY KEY (penjualan_id, ukuran_produk_id)
);

-- Hanya ditambah. ukuran_produk.stok = jumlah semua perubahan untuk ukuran itu.
CREATE TABLE mutasi_stok (
  id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ukuran_produk_id  bigint NOT NULL REFERENCES ukuran_produk (id) ON DELETE RESTRICT,
  jenis             text NOT NULL CHECK (jenis IN ('masuk', 'pesanan', 'kios', 'batal', 'rusak', 'koreksi')),
  perubahan         integer NOT NULL CHECK (perubahan <> 0),
  alasan            text,
  foto_url          text,
  -- Rujukan ke asalnya, misalnya 'pesanan:101'. Satu asal hanya mengubah satu ukuran sekali.
  asal              text NOT NULL,
  staf_id           bigint REFERENCES staf (id) ON DELETE RESTRICT,  -- tanpa index: staf hanya dinonaktifkan, tidak dihapus
  pengguna_id       bigint REFERENCES pengguna (id) ON DELETE SET NULL,  -- tanpa index: akun disamarkan, tidak dihapus
  terjadi_pada      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (ukuran_produk_id, jenis, asal),
  CHECK (jenis NOT IN ('rusak', 'koreksi') OR (alasan IS NOT NULL AND foto_url IS NOT NULL))
);
CREATE INDEX mutasi_per_ukuran ON mutasi_stok (ukuran_produk_id, terjadi_pada DESC);

CREATE TABLE pengantaran (
  pesanan_id    bigint PRIMARY KEY REFERENCES pesanan (id) ON DELETE RESTRICT,
  kurir_id      bigint NOT NULL REFERENCES staf (id) ON DELETE RESTRICT,
  foto_url      text,
  lokasi        point,
  sampai_pada   timestamptz,
  CHECK (sampai_pada IS NULL OR (foto_url IS NOT NULL AND lokasi IS NOT NULL))
);
CREATE INDEX pengantaran_per_kurir ON pengantaran (kurir_id);

-- Asisten AI. pemegang menentukan siapa yang boleh membalas.
CREATE TABLE percakapan (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pembeli_id    bigint NOT NULL REFERENCES pengguna (id) ON DELETE CASCADE,
  pemegang      text NOT NULL DEFAULT 'asisten' CHECK (pemegang IN ('asisten', 'penjual')),
  dibuat_pada   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX percakapan_pembeli ON percakapan (pembeli_id, dibuat_pada DESC);

CREATE TABLE isi_chat (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  percakapan_id  bigint NOT NULL REFERENCES percakapan (id) ON DELETE CASCADE,
  dari           text NOT NULL CHECK (dari IN ('pembeli', 'asisten', 'penjual')),
  isi            text NOT NULL CHECK (length(isi) BETWEEN 1 AND 2000),
  ditahan        text,  -- alasan saringan menahan balasan; kosong = terkirim
  dibuat_pada    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX isi_chat_urut ON isi_chat (percakapan_id, id);

CREATE TABLE usulan_asisten (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  jenis            text NOT NULL CHECK (jenis IN ('kembalikan_uang', 'pesan_ke_pemasok')),
  -- Kunci yang sama tidak bisa diusulkan dua kali, misalnya 'pesan-ulang:12:2026-12-24'.
  kunci            text NOT NULL UNIQUE,
  percakapan_id    bigint REFERENCES percakapan (id) ON DELETE SET NULL,
  isi              jsonb NOT NULL,
  status           text NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'disetujui', 'ditolak')),
  diputuskan_oleh  bigint REFERENCES pengguna (id) ON DELETE RESTRICT,  -- tanpa index: akun disamarkan, tidak dihapus
  diputuskan_pada  timestamptz,
  dibuat_pada      timestamptz NOT NULL DEFAULT now(),
  CHECK ((status = 'menunggu') = (diputuskan_oleh IS NULL)),
  CHECK ((status = 'menunggu') = (diputuskan_pada IS NULL))
);
CREATE INDEX usulan_asisten_per_percakapan ON usulan_asisten (percakapan_id);

CREATE TABLE tugas_terjadwal (
  nama          text NOT NULL,
  untuk         date NOT NULL,
  status        text NOT NULL DEFAULT 'berjalan' CHECK (status IN ('berjalan', 'berhasil', 'gagal')),
  keterangan    text,
  dikabari_pada timestamptz,
  mulai_pada    timestamptz NOT NULL DEFAULT now(),
  selesai_pada  timestamptz,
  PRIMARY KEY (nama, untuk),  -- tugas yang sama untuk hari yang sama hanya ada satu
  CHECK ((status = 'berjalan') = (selesai_pada IS NULL))
);

COMMIT;

-- Catatan untuk backend:
-- 1. Bayar, batal, kedaluwarsa, dan kabar pembayaran: satu transaksi, mulai dengan
--    SELECT ... FROM pesanan WHERE id = $1 FOR UPDATE, lalu cek status dan pemilik.
-- 2. Sisihkan stok berurutan menurut ukuran_produk_id supaya tidak deadlock:
--    UPDATE ukuran_produk SET stok = stok - $jumlah WHERE id = $id AND stok >= $jumlah;
--    kalau ada yang mengubah 0 baris, kembali ke SAVEPOINT, lalu set pesanan 'batal'
--    dan isi daftar_tunggu untuk ukuran yang habis.
-- 3. Panggil layanan pembayaran setelah COMMIT, memakai kunci_idempoten. Kalau panggilan
--    terputus, ulangi dengan kunci yang sama; jangan membuat pembayaran baru.
-- 4. Pembatalan tidak mengubah pembayaran 'menunggu' menjadi 'gagal' sebelum layanan memastikannya.
-- 5. Kabar berhasil: pesanan 'pembayaran_diproses' dan pembayaran ini 'menunggu' -> 'berhasil'
--    dan pesanan 'lunas'. Kalau pembayaran ini sudah 'berhasil', abaikan. Selain itu ->
--    'masuk_terlambat' dan INSERT pengembalian_uang, termasuk kalau statusnya sudah 'gagal'.
-- 6. INSERT kabar_pembayaran ON CONFLICT DO NOTHING dalam transaksi yang sama; 0 baris = abaikan.
-- 7. Total pesanan = jumlah (harga * jumlah) isi_pesanan + ongkir; hitung di backend.
-- 8. Tugas belakang dibuat dalam transaksi yang sama dengan perubahan statusnya. Pekerja mengambil
--    dengan FOR UPDATE SKIP LOCKED. Setelah 5 kali gagal, isi menyerah_pada dan kabari penjual.
-- 9. Setelah password diganti, hapus semua sesi milik pengguna itu.
-- 10. ongkir pesanan disalin dari tarif_ongkir di backend, bukan dari angka yang dikirim browser.
-- 11. Semua perubahan stok lewat satu fungsi: INSERT mutasi_stok dan UPDATE ukuran_produk dalam satu
--     transaksi. Stok awal dicatat sebagai mutasi 'masuk'. Tugas malam mencocokkan jumlahnya.
-- 12. Penjualan kios: INSERT ... ON CONFLICT (id) DO NOTHING; 0 baris = sudah pernah diterima.
--     Kalau barangnya tercatat habis padahal sudah dibawa pembeli, buat mutasi 'koreksi' dulu dengan
--     alasan 'terjual di kios saat stok tercatat habis' dan tandai untuk dicek. Stok tetap tidak minus.
-- 13. kepala_kios yang menjadi kasir perlu persetujuan staf lain untuk membatalkan penjualannya.
-- 14. Asisten: ambil pembeli_id dari sesi, bukan dari isi chat atau jawaban AI. Sebelum mengirim balasan,
--     kunci percakapan (FOR UPDATE) dan pastikan pemegang masih 'asisten'.
-- 15. Usulan yang disetujui dijalankan backend atas nama penjual. AI tidak pernah menjalankannya.
-- 16. Tugas terjadwal: INSERT ... ON CONFLICT DO NOTHING sebelum bekerja. Penjaga terpisah mencari tugas
--     yang tidak ada, gagal, atau 'berjalan' terlalu lama, lalu mengabari lewat email.
