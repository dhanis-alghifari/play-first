// Tes untuk uji kebutuhan: setiap FR dan NFR punya kasus positif, negatif, dan batas, dan semuanya dimainkan.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bukaHalaman, simpananBaru } from './bantuan/browser-kecil.mjs';
import { JENIS, bacaKasus, daftarKebutuhan } from '../skills/play-first/scripts/uji.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const CONTOH = jalur('contoh/toko-baju-lengkap');
const jalankan = (skrip, ...argumen) => {
  const hasil = spawnSync(process.execPath, [jalur(`skills/play-first/scripts/${skrip}`), ...argumen], { encoding: 'utf8', timeout: 60_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
};
const cek = (folder) => jalankan('check-rancangan.mjs', folder);
const siapkan = (folder) => jalankan('siapkan.mjs', folder, 'uji');

function salinan(t) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  cpSync(CONTOH, folder, { recursive: true });
  return folder;
}
const baca = (folder, nama = 'rancangan/uji.md') => readFileSync(join(folder, nama), 'utf8');
function ubah(folder, fungsi, nama = 'rancangan/uji.md') {
  const asli = baca(folder, nama);
  const baru = fungsi(asli);
  assert.notEqual(baru, asli, 'perubahannya harus benar-benar terjadi');
  writeFileSync(join(folder, nama), baru);
}
const tanpaBaris = (awal) => (teks) => teks.split('\n').filter((baris) => !baris.startsWith(awal)).join('\n');

const buka = (folder, simpanan) => bukaHalaman(join(folder, 'play', 'uji'), simpanan);
function tekan(halaman, teks) {
  const target = halaman.semuaElemen().find((e) => e.tag === 'button' && !e.hidden && !e.disabled && e.textContent.startsWith(teks));
  assert.ok(target, `tombol "${teks}" harus bisa ditekan di: ${halaman.teks().slice(0, 120)}`);
  target.onclick();
}
const kartu = (halaman) => halaman.semuaElemen().filter((e) => e.punya('pilih'));
// Bermain sampai halaman terakhir. Tombol pertama yang ditekan, jadi sebagian tebakan memang salah.
function mainkan(halaman, sebelum = () => {}) {
  let tebakan = 0;
  for (let langkah = 0; langkah < 400; langkah += 1) {
    sebelum();
    if (halaman.kotakTeks().length) return { tebakan, salinan: halaman.kotakTeks().at(-1).value };
    if (kartu(halaman).length) { kartu(halaman)[0].onclick(); tebakan += 1; } else halaman.id.lanjut.onclick();
  }
  throw new Error('Uji tidak pernah selesai');
}

test('contoh: ketiga jenis kasus ada untuk setiap FR dan NFR, juga dalam bahasa Inggris', () => {
  const kebutuhan = daftarKebutuhan(baca(CONTOH, 'SPEC.md')).map((k) => k.id);
  assert.ok(kebutuhan.some((id) => id.startsWith('NFR')));
  const wajib = kebutuhan.flatMap((id) => JENIS.map((j) => `${id}:${j}`)).sort();
  const inggris = baca(CONTOH, 'rancangan/uji.en.md');
  for (const teks of [baca(CONTOH), inggris]) assert.deepEqual(bacaKasus(teks).map((k) => `${k.id}:${k.jenis}`).sort(), wajib);
  assert.deepEqual(daftarKebutuhan(inggris).map((k) => k.id).sort(), kebutuhan.sort());
});

test('halaman uji di contoh sesuai dengan SPEC.md, uji.md, dan mesinnya', (t) => {
  const folder = salinan(t);
  assert.equal(siapkan(folder).kode, 0);
  for (const nama of ['index.html', 'uji.js']) assert.equal(baca(CONTOH, `play/uji/${nama}`), baca(folder, `play/uji/${nama}`), nama);
});

for (const bahasa of ['id', 'en']) {
  test(`semua kasus bisa dimainkan, dan salinannya diterima pengecek (${bahasa})`, (t) => {
    const folder = salinan(t);
    ubah(folder, (s) => s.slice(0, s.indexOf('## Sudah dimainkan')));
    assert.match(cek(folder).keluaran, /DITOLAK Uji kebutuhan: .*belum dimainkan.*FR-1, FR-2/);
    const halaman = buka(folder);
    halaman.id[`bahasa-${bahasa}`].onclick();
    const { tebakan, salinan: hasil } = mainkan(halaman);
    assert.equal(tebakan, 3 + bacaKasus(baca(folder)).length);
    assert.match(hasil, bahasa === 'id' ? /Perlu dijelaskan lagi: .*(positif|negatif|batas)/ : /Explain again: .*(positive|negative|edge)/);
    ubah(folder, (s) => `${s}\n## Sudah dimainkan\n\n${hasil}\n`);
    const { kode, keluaran } = cek(folder);
    assert.equal(kode, 0, keluaran);
    assert.match(keluaran, /OK Uji kebutuhan: 108 kasus untuk 36 kebutuhan/);
  });
}

test('seluruh halaman uji bisa dibaca dalam bahasa Inggris', () => {
  const halaman = buka(CONTOH);
  halaman.id['bahasa-en'].onclick();
  mainkan(halaman, () => assert.doesNotMatch(halaman.teksSemua(), /(^|[^\p{L}])(yang|dan|dari|untuk|tidak|belum|sudah|kalau|kasus|tekan|kebutuhan|pesanan|baju)(?=[^\p{L}]|$)/iu));
});

test('peta menghitung kasus, dan permainan berlanjut setelah dimuat ulang', () => {
  const simpanan = simpananBaru();
  const peta = () => bukaHalaman(join(CONTOH, 'play'), simpanan, 'peta.html').teksSemua();
  assert.match(peta(), /0 dari 108 kasus sudah dimainkan/);
  const halaman = buka(CONTOH, simpanan);
  for (let i = 0; i < 3; i += 1) { kartu(halaman)[0].onclick(); halaman.id.lanjut.onclick(); }
  tekan(halaman, 'Mainkan berikutnya');
  kartu(halaman)[0].onclick();
  assert.match(peta(), /1 dari 108 kasus sudah dimainkan/);
  const lagi = buka(CONTOH, simpanan);
  assert.match(lagi.teks(), /Papan cakupan/);
  mainkan(lagi);
  assert.match(peta(), /108 dari 108 kasus sudah dimainkan/);
});

test('Kembali tidak menghapus catatan, dan tebakan pertama yang tetap dicatat', () => {
  const simpanan = simpananBaru();
  const halaman = buka(CONTOH, simpanan);
  mainkan(halaman);
  const catatan = () => Object.values(JSON.parse(simpanan.getItem(`play-first:${join(CONTOH, 'play', 'uji', 'index.html')}`)));
  const awal = catatan();
  assert.equal(awal.length, 108);
  while (!kartu(halaman).length) halaman.id.kembali.onclick();
  kartu(halaman)[1].onclick();
  assert.deepEqual(catatan(), awal);
});

test('kasus yang ditandai pengguna ikut disalin', () => {
  const halaman = buka(CONTOH);
  let ditandai = false;
  const { salinan: hasil } = mainkan(halaman, () => {
    if (!ditandai && halaman.teks().includes('Saya mau hasil yang lain')) { tekan(halaman, 'Saya mau hasil yang lain'); ditandai = true; }
  });
  assert.match(hasil, /^Saya mau hasil yang lain untuk: FR-1 positif$/m);
});

test('kasus yang diubah harus dimainkan lagi, dan hanya kasus itu', (t) => {
  const folder = salinan(t);
  const simpanan = simpananBaru();
  mainkan(buka(folder, simpanan));
  ubah(folder, (s) => s.replace('Baju diterima tepat 7 hari lalu', 'Baju diterima tepat 14 hari lalu'));
  assert.match(cek(folder).keluaran, /kasusnya berubah setelah dimainkan: FR-14$/m);
  assert.equal(siapkan(folder).kode, 0);
  assert.equal(mainkan(buka(folder, simpanan)).tebakan, 1);
});

test('kebutuhan baru tanpa kasus terlihat di papan dan ditolak pengecek', (t) => {
  const folder = salinan(t);
  ubah(folder, (s) => s.replace('- FR-1:', '- FR-99: Memberi ulasan.\n- FR-1:'), 'SPEC.md');
  assert.match(cek(folder).keluaran, /FR-99 belum punya kasus positif, negatif, batas/);
  const { kode, keluaran } = siapkan(folder);
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /Masih kurang: FR-99/);
  const halaman = buka(folder);
  assert.throws(() => mainkan(halaman), 'halaman terakhir tidak boleh terbuka selama ada kasus yang kurang');
  assert.match(halaman.teks(), /Minta Claude melengkapi: FR-99 positif, FR-99 negatif, FR-99 batas/);
});

test('rancangan tanpa uji.md belum selesai', (t) => {
  const folder = salinan(t);
  rmSync(join(folder, 'rancangan', 'uji.md'));
  const { kode, keluaran } = cek(folder);
  assert.equal(kode, 2, keluaran);
  assert.match(keluaran, /Berikutnya: uji kebutuhan/);
  assert.match(siapkan(folder).keluaran, /rancangan\/uji\.md belum ada/);
});

const baris = (id, jenis) => new RegExp(`^(\\| ${id} \\| ${jenis} \\|)(.*)\\|(.*)\\|(.*)\\|(.*)\\|$`, 'm');
const KASUS = [
  ['kasus negatif hilang', tanpaBaris('| FR-4 | negatif |'), /FR-4 belum punya kasus negatif/],
  ['kasus batas NFR hilang', tanpaBaris('| NFR-7 | batas |'), /NFR-7 belum punya kasus batas/],
  ['kolom kosong', (s) => s.replace(baris('FR-3', 'positif'), '$1$2|$3| - |$5|'), /FR-3 positif: masih ada kolom yang kosong/],
  ['hasil yang tidak bisa dicek', (s) => s.replace(baris('FR-3', 'negatif'), '$1$2|$3| Ditolak |$5|'), /FR-3 negatif: "Ditolak" belum bisa dicek/],
  ['hasil benar dan salah sama', (s) => s.replace(baris('FR-3', 'negatif'), '$1$2|$3|$4|$4|'), /sama dengan yang tidak boleh terjadi/],
  ['jenis yang tidak dikenal', (s) => s.replace('| FR-3 | negatif |', '| FR-3 | biasa |'), /FR-3 biasa: jenisnya harus/],
  ['kebutuhan yang tidak ada', (s) => s.replace('| FR-3 | negatif |', '| FR-77 | negatif |'), /FR-77 negatif: kebutuhan itu tidak ada/],
  ['kasus dobel', (s) => s.replace('| FR-3 | negatif |', '| FR-3 | positif |'), /FR-3 punya lebih dari satu kasus positif/],
  ['kasus batas hanya menyalin kasus positif', (s) => {
    const [, , keadaan, aksi] = baris('FR-14', 'positif').exec(s);
    return s.replace(baris('FR-14', 'batas'), (_, awal, a, b, harus, jangan) => `${awal}${keadaan}|${aksi}|${harus}|${jangan}|`);
  }, /FR-14: ada dua jenis kasus dengan keadaan dan langkah yang sama/],
];
for (const [nama, fungsi, alasan] of KASUS) {
  test(`ditolak: ${nama}`, (t) => {
    const folder = salinan(t);
    ubah(folder, fungsi);
    const { kode, keluaran } = cek(folder);
    assert.equal(kode, 1, keluaran);
    assert.match(keluaran, alasan);
  });
}
