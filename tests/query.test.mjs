// Tes pengecek query: relasi tanpa index, kode yang mencurigakan, log database, dan pengukuran di PostgreSQL sementara.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bacaLog, bacaQuery } from '../skills/play-first/scripts/query.mjs';
import { relasiTanpaIndex } from '../skills/play-first/scripts/relasi.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const ID = 'id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY';
const kurang = (sql) => relasiTanpaIndex(sql).map((r) => `${r.tabel}.${r.kolom.join('+')}`);

function proyek(t, isi) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  mkdirSync(join(folder, 'rancangan'));
  mkdirSync(join(folder, 'kode'));
  for (const [nama, teks] of Object.entries(isi)) writeFileSync(join(folder, nama), teks);
  return folder;
}
function query(argumen, env = {}) {
  const hasil = spawnSync(process.execPath, [jalur('skills/play-first/scripts/query.mjs'), ...argumen], { encoding: 'utf8', timeout: 110_000, env: { ...process.env, ...env } });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
}
const adaPostgres = !/TERHALANG/.test(query([jalur('contoh/tidak-ada'), 'ukur']).keluaran) && spawnSync('sh', ['-c', 'ls /usr/lib/postgresql/*/bin/initdb || pg_config --bindir']).status === 0;
const denganPostgres = { skip: adaPostgres ? false : 'PostgreSQL belum terpasang' };

test('relasi tanpa index ditemukan, apa pun bentuk aplikasinya', () => {
  assert.deepEqual(kurang(`CREATE TABLE a (${ID}); CREATE TABLE b (${ID}, a_id bigint REFERENCES a (id));`), ['b.a_id']);
  assert.deepEqual(kurang(`CREATE TABLE a (${ID}); CREATE TABLE b (${ID}, a_id bigint REFERENCES a (id)); CREATE INDEX ON b (a_id, id DESC);`), []);
  assert.deepEqual(kurang('CREATE TABLE "Tim" (id uuid PRIMARY KEY); ALTER TABLE tugas ADD COLUMN tim_id uuid REFERENCES public."Tim" (id);'), ['tugas.tim_id']);
});
test('kolom kedua di index gabungan tidak dihitung', () => {
  const sql = 'CREATE TABLE anggota (tim_id int REFERENCES tim (id), orang_id int REFERENCES orang (id), PRIMARY KEY (tim_id, orang_id));';
  assert.deepEqual(kurang(sql), ['anggota.orang_id']);
});
test('relasi gabungan, index sebagian, dan larangan bertabrakan dibaca dengan benar', () => {
  const murid = 'CREATE TABLE murid (id int PRIMARY KEY, sekolah int, kode text, FOREIGN KEY (sekolah, kode) REFERENCES kelas (sekolah, kode));';
  assert.deepEqual(kurang(murid), ['murid.sekolah+kode']);
  assert.deepEqual(kurang(`${murid} CREATE INDEX ON murid (kode, sekolah);`), []);
  const tugas = `CREATE TABLE tugas (${ID}, orang_id int REFERENCES orang (id));`;
  assert.deepEqual(kurang(`${tugas} CREATE INDEX ON tugas (orang_id) WHERE orang_id IS NOT NULL;`), []);
  assert.deepEqual(kurang(`${tugas} CREATE INDEX ON tugas (orang_id) WHERE selesai;`), ['tugas.orang_id']);
  const ruang = (syarat) => `CREATE TABLE jadwal (${ID}, ruang_id int REFERENCES ruang (id), waktu tstzrange, batal bool, EXCLUDE USING gist (ruang_id WITH =, waktu WITH &&)${syarat});`;
  assert.deepEqual(kurang(ruang('')), []);
  assert.deepEqual(kurang(ruang(' WHERE (NOT batal)')), ['jadwal.ruang_id']);
});
test('pengecualian harus punya alasan', () => {
  const sql = (catatan) => `CREATE TABLE b (\n  id int PRIMARY KEY,\n  a_id int REFERENCES a (id)  -- ${catatan}\n);`;
  assert.deepEqual(kurang(sql('tanpa index: hanya 10 kota')), []);
  assert.deepEqual(kurang(sql('no index: only 10 cities')), []);
  assert.deepEqual(kurang(sql('tanpa index:')), ['b.a_id']);
});
test('cek menunjukkan query di dalam perulangan dan OFFSET, tanpa menolak karenanya', (t) => {
  const folder = proyek(t, {
    'schema.sql': 'CREATE TABLE a (id int PRIMARY KEY);',
    'kode/daftar.mjs': 'for (const x of daftar) {\n  x.nama = await db.query("SELECT nama FROM a WHERE id = $1", [x.id]);\n}\nawait db.query("SELECT id FROM a ORDER BY id LIMIT 25 OFFSET $1", [n]);\n',
    'kode/aman.mjs': 'for (const x of daftar) {\n  tampil(x);\n}\nawait db.query("SELECT id FROM a LIMIT 25");\n',
  });
  const { kode, keluaran } = query([folder, 'cek', join(folder, 'kode')]);
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /daftar\.mjs:1 .*perulangan/);
  assert.match(keluaran, /daftar\.mjs:4 .*OFFSET/);
  assert.doesNotMatch(keluaran, /aman\.mjs/);
});
test('query.sql dan log PostgreSQL dibaca utuh', () => {
  assert.deepEqual(bacaQuery('-- query: Satu\nSELECT 1;\n\n-- query: Kosong\n\n-- query: Dua\n-- catatan\nSELECT 2\nFROM a;\n'), [{ nama: 'Satu', sql: 'SELECT 1' }, { nama: 'Dua', sql: 'SELECT 2\nFROM a' }]);
  const jalan = bacaLog("2026-12-25 05:31:24 UTC [7] LOG:  execute <unnamed>: SELECT *\n\tFROM a WHERE nama = $1 AND b = $2\n2026-12-25 05:31:24 UTC [7] DETAIL:  parameters: $1 = 'it''s', $2 = NULL\n2026-12-25 05:31:24 UTC [8] LOG:  statement: BEGIN\n");
  assert.equal(jalan.length, 2);
  assert.equal(jalan[0].sql, 'SELECT *\nFROM a WHERE nama = $1 AND b = $2');
  assert.deepEqual([...jalan[0].isian], [['1', "'it''s'"], ['2', 'NULL']]);
});
test('tanpa PostgreSQL jawabannya TERHALANG, bukan LULUS', (t) => {
  const folder = proyek(t, { 'schema.sql': 'CREATE TABLE a (id int PRIMARY KEY);', 'rancangan/query.sql': '-- query: Satu\nSELECT id FROM a LIMIT 1;\n' });
  const { kode, keluaran } = query([folder, 'ukur'], { PLAY_FIRST_TANPA_POSTGRES: '1' });
  assert.equal(kode, 2);
  assert.match(keluaran, /TERHALANG/);
});

const TIM = `CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE TYPE status_tugas AS ENUM ('baru', 'jalan', 'selesai');
CREATE DOMAIN surel AS text CHECK (VALUE LIKE '%@%');
CREATE TABLE tim (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nama varchar(80) NOT NULL UNIQUE);
CREATE TABLE anggota (id uuid PRIMARY KEY, tim_id uuid NOT NULL REFERENCES tim (id), email surel NOT NULL, UNIQUE (tim_id, email));
CREATE TABLE tugas (${ID}, tim_id uuid NOT NULL REFERENCES tim (id), induk_id bigint REFERENCES tugas (id), judul varchar(120) NOT NULL, status status_tugas NOT NULL,
  bobot numeric(4,1) CHECK (bobot > 0), label text[] NOT NULL, jenis text NOT NULL, panjang int GENERATED ALWAYS AS (length(judul)) STORED);
CREATE INDEX ON tugas (tim_id, id DESC);
CREATE INDEX ON tugas (jenis, id);
CREATE TABLE tugas_anggota (tugas_id bigint REFERENCES tugas (id), anggota_id uuid REFERENCES anggota (id), PRIMARY KEY (tugas_id, anggota_id));
CREATE TABLE ruang (id smallint PRIMARY KEY);
CREATE TABLE pakai_ruang (${ID}, ruang_id smallint NOT NULL REFERENCES ruang (id), waktu tstzrange NOT NULL, EXCLUDE USING gist (ruang_id WITH =, waktu WITH &&));`;
const UKURAN = '## Ukuran\n| Catatan | Baris |\n|---|---|\n| tim | 500 |\n| ruang | 40 |\n| anggota | 5.000 |\n| tugas | 20.000 |\n| tugas.jenis | 5 |\n| tugas_anggota | 20.000 |\n| pakai_ruang | 5.000 |\n';
const status = (folder) => Object.fromEntries([...readFileSync(join(folder, 'rancangan/hasil-query.md'), 'utf8').matchAll(/^\| ([^|]+) \| [^|]* \| [^|]* \| [^|]* \| (LULUS|BOLEH|GAGAL|BELUM DIUJI)/gm)].map((m) => [m[1], m[2]]));

test('aplikasi kerja tim: yang memakai index lulus, yang membaca semuanya ditolak', denganPostgres, (t) => {
  const folder = proyek(t, {
    'schema.sql': TIM, 'rancangan/query.md': UKURAN,
    'rancangan/query.sql': `-- query: Tugas tim
SELECT id FROM tugas WHERE tim_id = {{tim.id}} ORDER BY id DESC LIMIT 25;
-- query: Ruang bentrok
SELECT id FROM pakai_ruang WHERE ruang_id = 3 AND waktu && tstzrange(now() - interval '3 hours', now());
-- query: Tandai selesai
UPDATE tugas SET status = 'selesai' WHERE id = {{tugas.id}};
-- query: Ambil satu tugas dari antrean
UPDATE tugas SET status = 'jalan' WHERE id = (SELECT id FROM tugas WHERE jenis = {{tugas.jenis}} ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED);
-- query: Tugas terbaru lewat subquery
SELECT judul FROM tugas WHERE id = (SELECT max(id + 0) FROM tugas WHERE tim_id = {{tim.id}});
-- query: Banyak nomor sekaligus
SELECT id FROM tugas WHERE id = ANY ('{1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,900001,900002,900003,900004,900005,900006,900007,900008,900009,900010,900011,900012}');
-- query: Tugas milik anggota
SELECT tugas_id FROM tugas_anggota WHERE anggota_id = {{anggota.id}};
-- query: Lompat jauh
SELECT id FROM tugas ORDER BY id LIMIT 25 OFFSET 15000;
-- query: Macam jenis
SELECT DISTINCT jenis FROM tugas;
-- query: Salah ketik
SELECT id FROM tugasku;
`,
  });
  const { kode, keluaran } = query([folder, 'ukur']);
  assert.equal(kode, 1, keluaran);
  assert.deepEqual(status(folder), { 'Tugas tim': 'LULUS', 'Ruang bentrok': 'LULUS', 'Tandai selesai': 'LULUS', 'Ambil satu tugas dari antrean': 'LULUS', 'Banyak nomor sekaligus': 'LULUS', 'Tugas terbaru lewat subquery': 'LULUS', 'Tugas milik anggota': 'GAGAL', 'Lompat jauh': 'GAGAL', 'Macam jenis': 'GAGAL', 'Salah ketik': 'BELUM DIUJI' });
});
test('pengecualian diterima dengan alasan, dan ditolak kalau tidak dipakai lagi', denganPostgres, (t) => {
  const boleh = '\n## Boleh membaca banyak\n| Potongan query | Alasan |\n|---|---|\n| Rekap | Setahun sekali |\n';
  const folder = proyek(t, { 'schema.sql': TIM, 'rancangan/query.md': UKURAN + boleh, 'rancangan/query.sql': '-- query: Rekap\nSELECT count(*) FROM tugas;\n' });
  assert.equal(query([folder, 'ukur']).kode, 0);
  assert.deepEqual(status(folder), { Rekap: 'BOLEH' });
  writeFileSync(join(folder, 'rancangan/query.md'), `${UKURAN}${boleh}| Sudah dihapus | Dulu ada |\n`);
  const sisa = query([folder, 'ukur']);
  assert.equal(sisa.kode, 1);
  assert.match(sisa.keluaran, /"Sudah dihapus" tidak cocok/);
});
test('query dari log diukur, termasuk yang diulang untuk setiap baris', denganPostgres, (t) => {
  const satu = (n) => `2026-12-25 05:31:24 UTC [7] LOG:  execute <unnamed>: SELECT nama FROM tim WHERE nama = $1\n2026-12-25 05:31:24 UTC [7] DETAIL:  parameters: $1 = 'tim ${n}'\n`;
  const folder = proyek(t, { 'schema.sql': TIM, 'rancangan/query.md': UKURAN, 'tes.log': Array.from({ length: 12 }, (_, i) => satu(i)).join('') });
  const { kode, keluaran } = query([folder, 'ukur', '--log', join(folder, 'tes.log')]);
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /COCOK: 1 dari 1/);
  assert.match(keluaran, /PERLU DILIHAT dijalankan 12 kali/);
});
test('query yang belum bisa dijalankan tidak pernah menjadi COCOK', denganPostgres, (t) => {
  const folder = proyek(t, { 'schema.sql': 'CREATE TABLE a (id int PRIMARY KEY);', 'rancangan/query.md': '## Ukuran\n| Catatan | Baris |\n|---|---|\n| a | 10 |\n', 'rancangan/query.sql': '-- query: Salah\nSELECT id FROM tidak_ada;\n' });
  const { kode, keluaran } = query([folder, 'ukur']);
  assert.equal(kode, 1);
  assert.match(keluaran, /BELUM LENGKAP/);
});
test('skema toko baju bisa diisi data palsu, termasuk catatan yang hanya boleh punya satu penjual', denganPostgres, (t) => {
  const tabel = [...readFileSync(jalur('contoh/toko-baju-lengkap/schema.sql'), 'utf8').matchAll(/^CREATE TABLE (\w+)/gm)].map((m) => m[1]);
  const folder = proyek(t, {
    'schema.sql': readFileSync(jalur('contoh/toko-baju-lengkap/schema.sql'), 'utf8'),
    'rancangan/query.md': `## Ukuran\n| Catatan | Baris |\n|---|---|\n${tabel.map((x) => `| ${x} | 3.000 |`).join('\n')}\n`,
    'rancangan/query.sql': '-- query: Tukar barang\nSELECT id FROM permintaan_tukar WHERE isi_pesanan_id = {{isi_pesanan.id}};\n',
  });
  const { kode, keluaran } = query([folder, 'ukur']);
  assert.equal(kode, 0, keluaran);
  assert.match(readFileSync(join(folder, 'rancangan/hasil-query.md'), 'utf8'), /pengguna 3\.000.*daftar_tunggu 3\.000/);
});

test('ketiga contoh: semua relasi punya index atau alasan, dan query yang tercatat tidak ada yang gagal', () => {
  for (const nama of ['toko-baju-lengkap', 'toko-kue', 'jadwal-servis']) assert.deepEqual(kurang(readFileSync(jalur(`contoh/${nama}/schema.sql`), 'utf8')), [], nama);
  for (const nama of ['toko-kue', 'jadwal-servis']) assert.match(readFileSync(jalur(`contoh/${nama}/rancangan/hasil-query.md`), 'utf8'), /- GAGAL: 0\n- BELUM DIUJI: 0/, nama);
});
