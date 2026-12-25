// Tes susunan kode: memilih bahasa dan ukuran, menulis rancangannya, dan menemukan pelanggaran batas di enam bahasa.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BAHASA, uraiKurung } from '../skills/play-first/scripts/susunan-bahasa.mjs';
import { bacaSusunan, cekSusunan } from '../skills/play-first/scripts/susunan.mjs';
import { CONTOH } from './bantuan/susunan.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const DOK = 'rancangan/struktur-kode.md';
function tulis(folder, isi) {
  for (const [nama, teks] of Object.entries(isi)) {
    mkdirSync(dirname(join(folder, nama)), { recursive: true });
    writeFileSync(join(folder, nama), teks);
  }
}
function proyek(t, isi = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  tulis(folder, isi);
  return folder;
}
function jalankan(...argumen) {
  const hasil = spawnSync(process.execPath, [jalur('skills/play-first/scripts/susunan.mjs'), ...argumen], { encoding: 'utf8' });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
}
const baca = (folder, nama = DOK) => readFileSync(join(folder, nama), 'utf8');
const ubah = (folder, nama, isi) => writeFileSync(join(folder, nama), isi(existsSync(join(folder, nama)) ? baca(folder, nama) : ''));

for (const [nama, contoh] of Object.entries(CONTOH)) {
  test(`${nama}: susunan yang benar lulus`, (t) => {
    const folder = proyek(t, contoh.isi);
    const mulai = jalankan(folder, 'mulai', ...contoh.mulai);
    assert.equal(mulai.kode, 0, mulai.keluaran);
    const { kode, keluaran } = jalankan(folder, 'cek');
    assert.equal(kode, 0, keluaran);
    assert.match(keluaran, /^LULUS/m);
  });
  test(`${nama}: setiap pelanggaran ditemukan dengan alasannya`, (t) => {
    for (const [berkas, isi, alasan] of contoh.salah) {
      const folder = proyek(t, contoh.isi);
      jalankan(folder, 'mulai', ...contoh.mulai);
      const asli = existsSync(join(folder, berkas)) ? baca(folder, berkas) : null;
      mkdirSync(dirname(join(folder, berkas)), { recursive: true });
      ubah(folder, berkas, isi);
      assert.notEqual(baca(folder, berkas), asli, `${berkas} tidak berubah`);
      const { kode, keluaran } = jalankan(folder, 'cek');
      assert.equal(kode, 1, `${berkas}: ${keluaran}`);
      assert.match(keluaran, alasan);
      assert.equal(keluaran.match(/^GAGAL .*: .*/gm).filter((b) => !/hal dari/.test(b)).length, 1, `hanya satu yang salah: ${keluaran}`);
    }
  });
}

test('ukuran dipilih dari jumlah fitur dan uang, tanpa bertanya', (t) => {
  const ukuran = (fitur, isi = {}) => {
    const folder = proyek(t, isi);
    jalankan(folder, 'mulai', '--fitur', Array.from({ length: fitur }, (_, i) => `f${i}`).join(','));
    return bacaSusunan(baca(folder)).ukuran;
  };
  const aplikasi = JSON.parse(baca(jalur('contoh/jadwal-servis'), 'play/aplikasi.json'));
  const uang = { 'play/aplikasi.json': JSON.stringify({ ...aplikasi, ciri: { ...aplikasi.ciri, uang: true } }) };
  assert.deepEqual([ukuran(1), ukuran(3), ukuran(4), ukuran(8), ukuran(9)], ['kecil', 'kecil', 'sedang', 'sedang', 'besar']);
  assert.equal(ukuran(2, uang), 'sedang');
});
test('bahasa mengikuti kode yang ada, dan JavaScript selalu menjadi TypeScript', (t) => {
  const kenal = (isi) => jalankan(proyek(t, isi), 'kenali').keluaran;
  assert.match(kenal({}), /TypeScript[\s\S]*kode-typescript\.md/);
  assert.match(kenal({ 'backend/go.mod': 'module x\n' }), /Bahasa: Go.*folder kode: backend[\s\S]*kode-go\.md/);
  assert.match(kenal({ 'pyproject.toml': '', 'backend/pyproject.toml': '' }), /folder kode: backend/, 'folder backend didahulukan dari akar proyek');
  assert.match(kenal({ 'composer.json': '{}', 'package.json': '{}' }), /Bahasa: PHP/);
  assert.match(kenal({ 'requirements.txt': 'Django==5\n' }), /kerangka: django/);
  assert.match(kenal({ 'package.json': '{"dependencies":{"next":"1"}}', 'a.js': 'x' }), /kerangka: next[\s\S]*1 file masih JavaScript/);
  const folder = proyek(t);
  jalankan(folder, 'mulai', '--fitur', 'a', '--bahasa', 'javascript');
  assert.equal(bacaSusunan(baca(folder)).bahasa, 'typescript');
});
test('setiap bahasa, kerangka, dan ukuran menghasilkan rancangan yang sah', (t) => {
  for (const [bahasa, { kerangka, panduan }] of Object.entries(BAHASA)) {
    assert.ok(existsSync(jalur(`skills/play-first/references/${panduan}`)), panduan);
    for (const k of kerangka) for (const u of ['kecil', 'sedang', 'besar']) {
      const folder = proyek(t);
      const { kode, keluaran } = jalankan(folder, 'mulai', '--fitur', 'a,b', '--bahasa', bahasa, '--kerangka', k, '--ukuran', u);
      assert.equal(kode, 0, keluaran);
      assert.deepEqual(cekSusunan(baca(folder).replaceAll('(isi)', '`x`')), [], `${bahasa} ${k} ${u}`);
      assert.equal(jalankan(folder, 'cek').kode, 2);
    }
  }
});
test('rancangan yang sudah ada tidak ditimpa, dan nama fitur harus jelas', (t) => {
  const folder = proyek(t);
  assert.match(jalankan(folder, 'mulai').keluaran, /Sebutkan fiturnya/);
  assert.match(jalankan(folder, 'mulai', '--fitur', 'Atur Jadwal').keluaran, /huruf kecil/);
  jalankan(folder, 'mulai', '--fitur', 'a');
  assert.match(jalankan(folder, 'mulai', '--fitur', 'b').keluaran, /tidak ditimpa/);
  assert.match(baca(folder), /Fiturnya: a\./);
});
test('aturan dari cerita pengguna harus punya tempat', (t) => {
  const folder = proyek(t, { 'play/aplikasi.json': baca(jalur('contoh/jadwal-servis'), 'play/aplikasi.json') });
  jalankan(folder, 'mulai', '--fitur', 'akun,jadwal');
  const khas = ['khas-selesai-tanpa-foto', 'khas-teknisi-penuh'];
  assert.match(cekSusunan(baca(folder), khas).join('\n'), /Satu teknisi paling banyak 4 rumah sehari.*belum punya tempat/);
  const isi = baca(folder).replaceAll('(isi)', '`src/fitur/jadwal.ts`');
  assert.deepEqual(cekSusunan(isi, khas), []);
  assert.match(cekSusunan(isi.replace('`khas-teknisi-penuh`', ''), khas).join(), /khas-teknisi-penuh.*belum ada di tabel Aturan/);
  assert.match(cekSusunan(isi.replace('bahasa: typescript', 'bahasa: javascript')).join(), /selalu TypeScript/);
});
test('pengecualian harus beralasan, dilaporkan, dan dihapus kalau tidak dipakai', (t) => {
  const { isi, mulai } = CONTOH['typescript kecil'];
  const folder = proyek(t, { ...isi, 'src/fitur/lama.js': 'export const x = 1;\n' });
  jalankan(folder, 'mulai', ...mulai);
  const asli = baca(folder);
  const tambah = (alasan) => writeFileSync(join(folder, DOK), `${asli}\n## Pengecualian\n\n| Tempat | Jenis | Alasan |\n|---|---|---|\n| \`src/fitur/\` | javascript | ${alasan} |\n`);
  tambah('');
  assert.match(jalankan(folder, 'cek').keluaran, /belum punya alasan/);
  tambah('Ditulis sebelum aturan ini');
  const boleh = jalankan(folder, 'cek');
  assert.equal(boleh.kode, 0, boleh.keluaran);
  assert.match(boleh.keluaran, /BOLEH src\/fitur\/ \(javascript\): 1 hal, Ditulis sebelum aturan ini/);
  writeFileSync(join(folder, 'src/fitur/lama.js'), "import '../pintu.ts';\n");
  assert.match(jalankan(folder, 'cek').keluaran, /GAGAL src\/fitur\/lama\.js: memanggil src\/pintu\.ts/, 'izin JavaScript tidak meloloskan arah yang salah');
  rmSync(join(folder, 'src/fitur/lama.js'));
  assert.match(jalankan(folder, 'cek').keluaran, /tidak dipakai lagi/);
});
test('tanda DRY, KISS, dan YAGNI disebut tanpa menggagalkan', (t) => {
  const { isi, mulai } = CONTOH['typescript kecil'];
  const potong = Array.from({ length: 9 }, (_, i) => `export const nilai${i} = ${i};`).join('\n');
  const folder = proyek(t, { ...isi, 'src/fitur/a.ts': `${potong}\n`, 'src/fitur/b.ts': `// lain\n${potong}\n${Array.from({ length: 300 }, (_, i) => `export const x${i} = 1;`).join('\n')}\n` });
  jalankan(folder, 'mulai', ...mulai);
  const { kode, keluaran } = jalankan(folder, 'cek');
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /src\/fitur\/a\.ts:1 dan src\/fitur\/b\.ts:2: isinya sama/);
  assert.match(keluaran, /b\.ts: 309 baris/);
  assert.match(keluaran, /a\.ts: tidak dipakai file lain/);
  assert.doesNotMatch(keluaran, /bayar\.ts: tidak dipakai/);
});
test('daftar impor Rust dan PHP yang bertingkat diurai', () => {
  assert.deepEqual(uraiKurung('a::{b, c::{d as x, e}}'), ['a::b', 'a::c::d', 'a::c::e']);
});
test('hanya satu lembar bahasa yang dibaca, dan ukurannya tetap kecil', () => {
  const ukuran = (nama) => Buffer.byteLength(baca(jalur('skills/play-first/references'), nama));
  const lembar = readdirSync(jalur('skills/play-first/references')).filter((n) => /^kode-(?!umum)/.test(n));
  assert.deepEqual(lembar.sort(), Object.values(BAHASA).map((b) => b.panduan).sort());
  assert.ok(ukuran('kode-umum.md') <= 3072, `kode-umum.md ${ukuran('kode-umum.md')}`);
  for (const n of lembar) assert.ok(ukuran(n) <= 1536, `${n} ${ukuran(n)}`);
  const skill = baca(jalur('skills/play-first'), 'SKILL.md');
  for (const n of ['kode-umum.md', ...lembar]) assert.ok(skill.includes(`references/${n}`), `SKILL.md belum menunjuk ${n}`);
});
test('aturan mutu kode di proyek pengguna sama di semua tempat', () => {
  const aturan = baca(jalur('skills/play-first/assets/proyek'), 'kode.md').trim();
  for (const kata of ['SOLID', 'YAGNI', 'KISS', 'DRY', 'TypeScript']) assert.ok(aturan.includes(kata), kata);
  for (const f of ['skills/play-first/assets/proyek', 'contoh/jadwal-servis', 'contoh/toko-kue', 'contoh/toko-baju-lengkap']) assert.ok(baca(jalur(f), 'CLAUDE.md').includes(aturan), f);
});
