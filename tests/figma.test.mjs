// Tes untuk jembatan Figma: bentuk file yang dikirim, dan perbandingan hasil ekspor tanpa mengubah tokens.json.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cekBentukToken, daftarToken } from '../skills/play-first/scripts/token.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const CONTOH = jalur('contoh/toko-baju-lengkap');
const figma = (...argumen) => {
  const hasil = spawnSync(process.execPath, [jalur('skills/play-first/scripts/figma.mjs'), ...argumen], { encoding: 'utf8', timeout: 30_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
};
function salinan(t) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  cpSync(join(CONTOH, 'rancangan'), join(folder, 'rancangan'), { recursive: true });
  return folder;
}
const TOKEN = readFileSync(join(CONTOH, 'rancangan', 'tokens.json'), 'utf8');
function banding(t, ekspor) {
  const folder = salinan(t);
  const berkas = join(folder, 'ekspor.json');
  writeFileSync(berkas, typeof ekspor === 'string' ? ekspor : JSON.stringify(ekspor));
  const hasil = figma(folder, 'banding', berkas);
  assert.equal(readFileSync(join(folder, 'rancangan', 'tokens.json'), 'utf8'), TOKEN, 'tokens.json tidak boleh berubah');
  return hasil;
}

test('kirim: bentuknya sesuai impor bawaan Figma, dan contohnya selalu terbaru', (t) => {
  const folder = salinan(t);
  rmSync(join(folder, 'rancangan', 'figma'), { recursive: true });
  assert.equal(figma(folder, 'kirim').kode, 0);
  const teks = readFileSync(join(folder, 'rancangan', 'figma', 'variabel.json'), 'utf8');
  assert.equal(teks, readFileSync(join(CONTOH, 'rancangan', 'figma', 'variabel.json'), 'utf8'));
  const hasil = daftarToken(JSON.parse(teks));
  assert.equal(hasil.length, daftarToken(JSON.parse(TOKEN)).length);
  for (const { nama, jenis, nilai } of hasil) {
    if (jenis === 'dimension') { assert.equal(typeof nilai.value, 'number', nama); assert.equal(nilai.unit, 'px', nama); }
    if (jenis === 'color') { assert.equal(nilai.colorSpace, 'srgb', nama); assert.equal(nilai.components.length, 3, nama); }
    if (jenis === 'fontFamily') assert.equal(typeof nilai, 'string', nama);
  }
});

test('banding: file yang baru dikirim dianggap sama', (t) => {
  const { kode, keluaran } = banding(t, readFileSync(join(CONTOH, 'rancangan', 'figma', 'variabel.json'), 'utf8'));
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /^SAMA/);
});

test('banding: ekspor gaya FigCraft (warna hex, ukuran angka saja) juga dikenali', (t) => {
  const ekspor = {};
  for (const { nama, jenis, nilai } of daftarToken(JSON.parse(TOKEN))) {
    ekspor[nama.replaceAll('.', '/')] = { $type: jenis === 'dimension' ? 'number' : jenis, $value: jenis === 'dimension' ? parseFloat(nilai) : jenis === 'color' ? nilai.toUpperCase() : nilai };
  }
  const { kode, keluaran } = banding(t, ekspor);
  assert.equal(kode, 0, keluaran);
});

test('banding: yang berubah, hilang, dan baru disebut satu per satu', (t) => {
  const ekspor = JSON.parse(TOKEN);
  ekspor.color.utama.$value = '#17663f';
  delete ekspor.color.garis;
  ekspor.color.aksen = { $type: 'color', $value: '#ffaa00' };
  const { kode, keluaran } = banding(t, ekspor);
  assert.equal(kode, 2);
  assert.match(keluaran, /BERUBAH color\.utama: #27408b di rancangan, #17663f di Figma/);
  assert.match(keluaran, /HILANG color\.garis/);
  assert.match(keluaran, /BARU color\.aksen/);
  assert.match(keluaran, /BEDA: 3 hal\. tokens\.json belum diubah/);
});

test('file ekspor yang kosong atau rusak ditolak dengan alasan', (t) => {
  assert.match(banding(t, {}).keluaran, /tidak berisi nilai desain/);
  const rusak = banding(t, '{ rusak');
  assert.equal(rusak.kode, 1);
  assert.match(rusak.keluaran, /tidak bisa dibaca/);
  assert.match(figma(CONTOH, 'banding', '/tidak/ada.json').keluaran, /belum ada/);
  assert.match(figma(CONTOH).keluaran, /Pakai: node figma\.mjs/);
});

test('bentuk yang gagal diam-diam di Figma ditolak sebelum dikirim', () => {
  const cek = ($type, $value) => cekBentukToken({ a: { b: { $type, $value } } }).length;
  assert.deepEqual([cek('fontFamily', 'Inter'), cek('dimension', '16px'), cek('dimension', '0px')], [0, 0, 0]);
  assert.deepEqual([cek('fontFamily', ['Inter']), cek('fontFamily', 'Inter, sans-serif'), cek('dimension', '1rem'), cek('dimension', { value: 16, unit: 'px' }), cek(undefined, '#ffffff')], [1, 1, 1, 1, 1]);
});
