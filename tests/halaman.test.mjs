// Tes untuk halaman permainan, contoh toko baju, dan tambahan pengecek.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const PENGECEK = jalur('skills/play-first/scripts/check-play.mjs');
const CONTOH = jalur('contoh/toko-baju');

function cek(folder) {
  const hasil = spawnSync(process.execPath, [PENGECEK, folder], { encoding: 'utf8', timeout: 10_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
}

// Menyalin contoh, lalu menambahkan kode yang merusak modelnya.
function cekRusak(t, kode) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  cpSync(CONTOH, folder, { recursive: true });
  const model = join(folder, 'play', 'model.js');
  writeFileSync(model, `${readFileSync(model, 'utf8')}\n${kode}\n`);
  return cek(folder);
}

test('contoh toko baju diterima pengecek', () => {
  const { kode, keluaran } = cek(CONTOH);
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /DITERIMA: 3 kejadian/);
});

test('halaman contoh sama persis dengan mesin di folder skill', () => {
  assert.ok(
    readFileSync(join(CONTOH, 'play/index.html')).equals(readFileSync(jalur('skills/play-first/assets/index.html'))),
    'Salin ulang skills/play-first/assets/index.html ke contoh/toko-baju/play/index.html',
  );
});

test('satu pilihan yang gagal ditolak dan disebut', (t) => {
  const { kode, keluaran } = cekRusak(t, `
    var k = PlayModel.kejadian[0], asli = k.jalankan;
    k.jalankan = function (a, b, aturan, pilihan) { asli(a, b, aturan && pilihan !== 'tawarkan-mirip', pilihan); };`);
  assert.match(keluaran, /DITOLAK stok-terakhir: masih gagal dengan aturan \(pilihan tawarkan-mirip\)/);
  assert.doesNotMatch(keluaran, /pilihan daftar-tunggu/);
  assert.equal(kode, 1);
});

test('belanja normal yang tidak berhasil ditolak', (t) => {
  const { kode, keluaran } = cekRusak(t, 'PlayModel.belanjaNormal.aksi.pop();');
  assert.match(keluaran, /DITOLAK: belanja normal belum berhasil/);
  assert.equal(kode, 1);
});

test('layar yang error ditolak', (t) => {
  const { kode, keluaran } = cekRusak(t, 'PlayModel.kejadian[1].layar = function () { return tidakAda; };');
  assert.match(keluaran, /DITOLAK bayar-dua-kali: error saat dijalankan: tidakAda/);
  assert.equal(kode, 1);
});
