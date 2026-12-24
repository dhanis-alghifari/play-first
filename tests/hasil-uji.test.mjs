// Tes untuk hasil-uji.mjs: hasil tes aplikasi asli dicocokkan dengan rancangan, tanpa pernah membuatnya tampak lebih bagus.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bacaHasil, cocokkan, kunciTes, statusUntuk } from '../skills/play-first/scripts/hasil-uji.mjs';
import { bacaKasus, tabel } from '../skills/play-first/scripts/uji.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const TOKO = jalur('contoh/toko-kue');
const isi = (nama) => readFileSync(join(TOKO, nama), 'utf8');
const semuaNama = [
  ...bacaKasus(isi('rancangan/uji.md')).map((k) => `${k.id} ${k.jenis}`),
  ...tabel(isi('SPEC.md'), 'Kejadian').map((s) => s[0]),
  ...tabel(isi('rancangan/keamanan.md'), 'Pengaman').map((s) => s[0]),
];
const tap = (ubah = (n) => `ok 1 - ${n}: berjalan`) => `TAP version 13\n${semuaNama.map(ubah).filter(Boolean).join('\n')}\n1..90\n`;

function jalankan(t, teks) {
  const folder = mkdtempSync(join(tmpdir(), 'hasil-uji-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  mkdirSync(join(folder, 'rancangan'));
  for (const f of ['SPEC.md', 'rancangan/uji.md', 'rancangan/keamanan.md']) cpSync(join(TOKO, f), join(folder, f));
  if (teks !== null) writeFileSync(join(folder, 'hasil.tap'), teks);
  const h = spawnSync(process.execPath, [jalur('skills/play-first/scripts/hasil-uji.mjs'), folder, join(folder, 'hasil.tap')], { encoding: 'utf8' });
  let tertulis = null;
  try { tertulis = readFileSync(join(folder, 'rancangan/hasil-uji.md'), 'utf8'); } catch { /* memang tidak dibuat */ }
  return { kode: h.status, keluaran: h.stdout + h.stderr, tertulis };
}

test('semua tes lulus: 90 hal terbukti', (t) => {
  const h = jalankan(t, tap());
  assert.equal(h.kode, 0, h.keluaran);
  assert.match(h.keluaran, /90 hal yang harus dibuktikan: 90 LULUS, 0 BARU SEBAGIAN, 0 BELUM DIUJI, 0 GAGAL/);
});
test('satu kasus gagal: skrip menolak dan menyebut kasusnya', (t) => {
  const h = jalankan(t, tap((n) => `${n === 'FR-6 batas' ? 'not ok' : 'ok'} 1 - ${n}: berjalan`));
  assert.equal(h.kode, 1);
  assert.match(h.keluaran, /GAGAL:\n- FR-6 batas: Uang ditarik sekali/);
  assert.match(h.tertulis, /\| FR-6 batas \|.*\| GAGAL \|/);
});
test('tes yang tidak ada atau dilewati tidak pernah menjadi LULUS', (t) => {
  const h = jalankan(t, tap((n) => (n === 'NFR-5 positif' ? '' : `ok 1 - ${n}: berjalan${n === 'FR-1 batas' ? ' # SKIP nanti' : n === 'FR-2 batas' ? ' # TODO' : ''}`)));
  assert.equal(h.kode, 0, h.keluaran);
  for (const k of ['NFR-5 positif', 'FR-1 batas', 'FR-2 batas']) assert.match(h.tertulis, new RegExp(`\\| ${k} \\|.*\\| BELUM DIUJI \\|`));
});
test('awalan sebagian menahan kata LULUS', (t) => {
  const h = jalankan(t, tap((n) => `ok 1 - ${n === 'NFR-1 batas' ? 'sebagian ' : ''}${n}: berjalan`));
  assert.match(h.tertulis, /\| NFR-1 batas \|.*\| BARU SEBAGIAN \|/);
});
test('bagian yang diuji terpisah: lulus kalau ada satu tes yang membuktikan semuanya', () => {
  const status = (...tes) => statusUntuk('FR-1 batas', tes.map(([hasil, sebagian]) => ({ kunci: 'FR-1 batas', hasil, sebagian })));
  assert.equal(status(['lulus', true], ['lulus', true]), 'BARU SEBAGIAN');
  assert.equal(status(['lulus', true], ['lulus', false]), 'LULUS');
  assert.equal(status(['lulus', true], ['dilewati', false]), 'BARU SEBAGIAN');
  assert.equal(status(['gagal', true], ['lulus', false]), 'GAGAL');
});
test('pengaman yang mengaku LULUS tanpa bukti ditolak', (t) => {
  const h = jalankan(t, tap((n) => (n === 'akses-milik-sendiri' ? '' : `ok 1 - ${n}: berjalan`)));
  assert.equal(h.kode, 1);
  assert.match(h.keluaran, /Tertulis LULUS di rancangan\/keamanan\.md.*\n- akses-milik-sendiri/);
});
test('nomor yang salah ketik dan tes lain yang gagal disebutkan', (t) => {
  const h = jalankan(t, `${tap()}ok 2 - FR-99 batas: entah\nnot ok 3 - cari kue\n`);
  assert.equal(h.kode, 1);
  assert.match(h.keluaran, /Tes lain yang gagal:\n- cari kue/);
  assert.match(h.keluaran, /tidak cocok dengan kasus mana pun.*\n- FR-99 batas: entah/);
});
test('file kosong atau tidak ada ditolak tanpa menulis hasil', (t) => {
  for (const teks of ['', 'semua lulus!', null]) {
    const h = jalankan(t, teks);
    assert.equal(h.kode, 2);
    assert.equal(h.tertulis, null);
  }
});
test('membaca TAP bertingkat dan JUnit XML', () => {
  assert.deepEqual(bacaHasil('# Subtest: a\n    ok 1 - FR-1 positif: a \\# b\n      ---\n      duration_ms: 1\n    not ok 2 - x\nok 1 - a\n').map((t) => [t.nama, t.hasil]), [['FR-1 positif: a # b', 'lulus'], ['x', 'gagal'], ['a', 'lulus']]);
  const xml = '<?xml version="1.0"?><testsuites><testsuite><testcase name="FR-1 positif: a &gt; b" time="1"/><testcase classname="k" name="FR-2 edge: c"><failure message="x > y">z</failure></testcase><testcase name="d"><skipped/></testcase></testsuite></testsuites>';
  assert.deepEqual(bacaHasil(xml).map((t) => [t.nama, t.hasil]), [['FR-1 positif: a > b', 'lulus'], ['FR-2 edge: c', 'gagal'], ['d', 'dilewati']]);
  assert.deepEqual(kunciTes('partial FR-2 edge: c'), { kunci: 'FR-2 batas', sebagian: true });
});

test('contoh toko kue: nama tes, hasil yang tertulis, dan angka di README sama', () => {
  const nama = readdirSync(join(TOKO, 'backend/uji')).filter((f) => f.endsWith('.uji.mjs')).flatMap((f) => [...isi(`backend/uji/${f}`).matchAll(/^(?:test|uji)\('([^']+)'/gm)].map((m) => ({ nama: m[1], hasil: 'lulus' })));
  const h = cocokkan({ spec: isi('SPEC.md'), uji: isi('rancangan/uji.md'), keamanan: isi('rancangan/keamanan.md'), hasil: nama });
  assert.deepEqual([h.salahNama, h.mengaku], [[], []]);
  const tertulis = isi('rancangan/hasil-uji.md');
  for (const b of h.semua) assert.ok(tertulis.includes(`| ${b.kunci} | ${b.isi} | ${b.status} |`), `${b.kunci} belum diperbarui di hasil-uji.md`);
  for (const [daftar, inggris, indonesia] of [[h.kebutuhan, '69 cases', '69 kasus'], [h.kejadian, '5 incidents', '5 kejadian'], [h.pengaman, '16 safeguards', '16 pengaman']]) {
    const n = ['LULUS', 'BARU SEBAGIAN', 'BELUM DIUJI'].map((s) => daftar.filter((b) => b.status === s).length).join(' | ');
    assert.ok(readFileSync(jalur('README.md'), 'utf8').includes(`| ${inggris} | ${n} |`), `${inggris} ${n}`);
    assert.ok(readFileSync(jalur('README.id.md'), 'utf8').includes(`| ${indonesia} | ${n} |`), `${indonesia} ${n}`);
  }
});
