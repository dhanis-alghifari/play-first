// Tes untuk gaya.mjs: variabel CSS dari tokens.json, dan penolakan warna atau ukuran yang keluar dari design system.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cekKontras, pasanganKontras } from '../skills/play-first/scripts/token.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const KUE = jalur('contoh/toko-kue');
const gaya = (...argumen) => {
  const hasil = spawnSync(process.execPath, [jalur('skills/play-first/scripts/gaya.mjs'), ...argumen], { encoding: 'utf8', timeout: 30_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
};
function salinan(t) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  for (const nama of ['layar', 'rancangan']) cpSync(join(KUE, nama), join(folder, nama), { recursive: true });
  return folder;
}
const cek = (folder) => gaya(folder, 'cek', join(folder, 'layar'));
const tambah = (folder, nama, teks) => writeFileSync(join(folder, 'layar', nama), `${readFileSync(join(folder, 'layar', nama), 'utf8')}${teks}`);

test('contoh toko kue: halamannya hanya memakai design system', () => {
  const { kode, keluaran } = gaya(KUE, 'cek', join(KUE, 'layar'));
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /COCOK: \d+ file/);
});

test('tulis: warna, ukuran, dan huruf menjadi variabel yang bisa dipakai CSS', (t) => {
  const folder = salinan(t);
  cpSync(jalur('contoh/toko-baju-lengkap/rancangan/tokens.json'), join(folder, 'rancangan/tokens.json'));
  const tujuan = join(folder, 'baru/gaya/token.css');
  assert.equal(gaya(folder, 'tulis', tujuan).kode, 0);
  const css = readFileSync(tujuan, 'utf8');
  for (const baris of ['--warna-utama: #27408b;', '--jarak-sedang: 16px;', '--sudut-tombol: 12px;', '--huruf-judul: 1.5rem;', '--huruf-utama: Inter, "Segoe UI", system-ui, sans-serif;']) assert.ok(css.includes(baris), baris);
});

test('tulis: file milik pengguna tidak pernah ditimpa', (t) => {
  const folder = salinan(t);
  const lokasi = join(folder, 'layar/gaya.css');
  const asli = readFileSync(lokasi, 'utf8');
  const { kode, keluaran } = gaya(folder, 'tulis', lokasi);
  assert.equal(kode, 1);
  assert.match(keluaran, /bukan buatan gaya\.mjs/);
  assert.equal(readFileSync(lokasi, 'utf8'), asli);
});

test('tokens.json berubah tetapi CSS-nya belum: ditolak, lalu cocok lagi setelah ditulis', (t) => {
  const folder = salinan(t);
  const token = join(folder, 'rancangan/tokens.json');
  writeFileSync(token, readFileSync(token, 'utf8').replace('#17663f', '#0f5a35'));
  const { kode, keluaran } = cek(folder);
  assert.equal(kode, 1);
  assert.match(keluaran, /token\.css tidak sama dengan tokens\.json/);
  assert.equal(gaya(folder, 'tulis', join(folder, 'layar/token.css')).kode, 0);
  assert.equal(cek(folder).kode, 0);
});

for (const [nama, berkas, isi, alasan] of [
  ['warna hex', 'gaya.css', '.x { color: #8b2f2b; }', /gaya\.css:\d+ warna #8b2f2b di luar design system\. Yang paling dekat: var\(--warna-utama\)/],
  ['warna pendek', 'gaya.css', '.x { border: 1px solid #ccc; }', /warna #ccc di luar/],
  ['warna rgb', 'gaya.css', '.x { background: rgb(1 2 3 / .5); }', /warna rgb\(1 2 3 \/ \.5\) di luar/],
  ['nama warna', 'gaya.css', '.x { color: white; }', /warna white di luar/],
  ['warna di variabel sendiri', 'gaya.css', '.x { --punyaku: #123456; }', /warna #123456 di luar/],
  ['ukuran huruf', 'gaya.css', '.x { font-size: 17px; }', /ukuran huruf 17px di luar design system\. Yang paling dekat: var\(--huruf-/],
  ['sudut', 'gaya.css', '.x { border-radius: 10px; }', /sudut 10px di luar/],
  ['jarak', 'gaya.css', '.x { padding: 4px 1.25rem; }', /jarak 1\.25rem di luar/],
  ['nama variabel salah ketik', 'gaya.css', '.x { color: var(--warna-utma); }', /--warna-utma tidak ada di design system\. Salah ketik\?/],
  ['warna di JavaScript', 'alat.js', "\nel('p').style.color = '#ff0000';\n", /alat\.js:\d+ warna #ff0000 di luar/],
  ['warna di HTML', 'index.html', '<p style="color:#ff0000;">x</p>', /index\.html:\d+ warna #ff0000 di luar/],
]) {
  test(`ditolak: ${nama}`, (t) => {
    const folder = salinan(t);
    tambah(folder, berkas, isi);
    const { kode, keluaran } = cek(folder);
    assert.equal(kode, 1, keluaran);
    assert.match(keluaran, alasan);
    assert.match(keluaran, /DITOLAK: 1 hal/);
  });
}

test('yang wajar tidak dianggap salah', (t) => {
  const folder = salinan(t);
  tambah(folder, 'gaya.css', `
/* Dulu #ff0000 */
#fab { color: inherit; background: transparent; border-radius: 50%; border: 0 solid currentColor; }
.white-box:hover { margin: 0 auto; padding: 2px 6px; background: url("red.png#abc") no-repeat; }
.y { --geser: 3px; margin-left: var(--geser); color: var(--entah, var(--warna-utama)); }
`);
  tambah(folder, 'alat.js', "\nexport const cari = () => document.querySelector('#fab'); // dulu '#ff0000'\n");
  const { kode, keluaran } = cek(folder);
  assert.equal(kode, 0, keluaran);
});

test('pengecualian boleh, asal alasannya tertulis dan ikut dilaporkan', (t) => {
  const folder = salinan(t);
  tambah(folder, 'gaya.css', '\n.wa { background: #25d366; } /* di luar design system: warna resmi tombol WhatsApp */\n');
  const { kode, keluaran } = cek(folder);
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /BOLEH layar\/gaya\.css:\d+ warna resmi tombol WhatsApp/);
});

test('kontras dihitung untuk semua pasangan yang bertemu, dan yang sulit dibaca ditolak', (t) => {
  const token = JSON.parse(readFileSync(join(KUE, 'rancangan/tokens.json'), 'utf8'));
  assert.deepEqual(cekKontras(token), []);
  const pasangan = pasanganKontras(token).map((p) => `${p.atas}/${p.bawah}`);
  for (const p of ['tulisan-di-utama/utama-ditekan', 'tulisan-redup/latar-lembut', 'tunggu/tunggu-lembut', 'garis-isian/latar']) assert.ok(pasangan.includes(p), p);
  const ganti = (nama, nilai) => ({ ...token, color: { ...token.color, [nama]: { $value: nilai } } });
  assert.match(cekKontras(ganti('tunggu', '#c98a1b')).join(), /tunggu di atas tunggu-lembut kontrasnya 2\.\d, minimal 4\.5/);
  assert.match(cekKontras(ganti('garis-isian', '#ddd5d4')).join(), /garis-isian di atas latar kontrasnya 1\.\d, minimal 3/);
  const folder = salinan(t);
  writeFileSync(join(folder, 'rancangan/tokens.json'), JSON.stringify(ganti('tulisan-redup', '#aaa0a0')));
  assert.equal(gaya(folder, 'tulis', join(folder, 'layar/token.css')).kode, 1);
});

test('jalur cepat: design system yang sudah ditulis ikut diperiksa', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  cpSync(KUE, folder, { recursive: true, filter: (x) => !/node_modules|\.latihan/.test(x) });
  const lokasi = join(folder, 'rancangan/tokens.json');
  const periksa = () => spawnSync(process.execPath, [jalur('skills/play-first/scripts/check-rancangan.mjs'), folder], { encoding: 'utf8' });
  assert.match(periksa().stdout, /OK Design system/);
  writeFileSync(lokasi, readFileSync(lokasi, 'utf8').replace('"#8a2f2b"', '"#17663f"'));
  const hasil = periksa();
  assert.equal(hasil.status, 1);
  assert.match(hasil.stdout, /berbeda dari keputusan warna-utama #8a2f2b/);
});
