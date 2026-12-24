// Tes untuk pilihan bahasa: semua tahap berbahasa Inggris penuh, dan keputusannya tetap sama.

import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TAHAP, folderTahap } from '../skills/play-first/scripts/tahap.mjs';
import { bukaHalaman, mainSampaiSelesai, simpananBaru } from './bantuan/browser-kecil.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const TOKO = {
  nama: 'Sweet Corner', warna: '#8a2f2b',
  produk: { nama: 'Lemon Cake', varian: 'large', harga: 120000, gambar: '🎂' },
  produkLain: [{ nama: 'Butter Cookies', harga: 65000, gambar: '🍪' }, { nama: 'Soft Bread', harga: 30000, gambar: '🍞' }],
};
// Kata yang hanya ada di bahasa Indonesia. Nama tokonya berbahasa Inggris, jadi tidak ikut terjaring.
const INDONESIA = /(^|[^\p{L}])(yang|dan|di|ke|dari|untuk|tidak|belum|sudah|ini|itu|dengan|pada|kalau|supaya|saat|lagi|anda|pembeli|penjual|toko|barang|pesanan|uang|stok|harga|bayar|tekan|lihat|satu|dua|semua|gagal|berhasil|lunas|ubah|kirim|ukuran|sisa|catatan|kejadian|tahap|keputusan|pilihan)(?=[^\p{L}]|$)/iu;

function jalankan(skrip, ...argumen) {
  const hasil = spawnSync(process.execPath, [jalur(`skills/play-first/scripts/${skrip}`), ...argumen], { encoding: 'utf8', timeout: 30_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
}
function proyekBaru(toko) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  mkdirSync(join(folder, 'play'));
  writeFileSync(join(folder, 'play', 'toko.json'), JSON.stringify(toko));
  return folder;
}
function simpananInggris() {
  const simpanan = simpananBaru();
  simpanan.setItem('play-first:bahasa', 'en');
  return simpanan;
}
function periksaInggris(halaman) {
  for (const elemen of halaman.semuaElemen()) {
    for (const isi of elemen.anak ?? []) {
      if (typeof isi === 'string') assert.doesNotMatch(isi, INDONESIA, `Belum diterjemahkan: ${isi}`);
    }
  }
}
// "- stok-terakhir: chosen by the user. ..." dan "- stok-terakhir: dipilih pengguna. ..." punya ID yang sama.
const daftarId = (salinan) => Array.from(salinan.matchAll(/^- ([a-z0-9-]+): /gm), (m) => m[1]);

let folder;
before(() => {
  folder = proyekBaru(TOKO);
  const { kode, keluaran } = jalankan('siapkan.mjs', folder, 'semua');
  assert.equal(kode, 0, keluaran);
});
after(() => rmSync(folder, { recursive: true, force: true }));

for (const tahap of TAHAP) {
  test(`${tahap.id}: seluruhnya berbahasa Inggris dan keputusannya diterima pengecek`, () => {
    const isi = join(folder, folderTahap(tahap.id));
    for (const pilih of ['saran', 0, 1]) {
      const halaman = bukaHalaman(isi, simpananInggris());
      const maju = halaman.maju;
      halaman.maju = (p) => { periksaInggris(halaman); maju(p); };
      const salinan = mainSampaiSelesai(halaman, pilih);
      periksaInggris(halaman);
      assert.match(salinan, /chosen by the user|recommendation used|mandatory rule/);
      assert.deepEqual(daftarId(salinan), daftarId(mainSampaiSelesai(bukaHalaman(isi), pilih)));
      if (tahap.mesin === 'index.html') {
        writeFileSync(join(folder, 'SPEC.md'), `## Keputusan\n${salinan}\n`);
        const { kode, keluaran } = jalankan('check-play.mjs', folder, tahap.id);
        assert.equal(kode, 0, keluaran);
      }
    }
  });
}

test('peta tahap bisa dibaca dalam bahasa Inggris', () => {
  const halaman = bukaHalaman(join(folder, 'play'), simpananInggris(), 'peta.html');
  periksaInggris(halaman);
  assert.match(halaman.teksSemua(), /Requirements/);
});

test('mengganti bahasa di tengah permainan tidak mengubah posisi dan keputusan', () => {
  const simpanan = simpananBaru();
  const halaman = bukaHalaman(join(folder, 'play'), simpanan);
  while (!halaman.teks().includes('Kejadian 2 dari')) halaman.maju(0);
  halaman.id['bahasa-en'].onclick();
  assert.match(halaman.teks(), /Incident 2 of/);
  // Pilihan bahasanya diingat setelah halaman dibuka lagi.
  assert.match(bukaHalaman(join(folder, 'play'), simpanan).teks(), /Incident 2 of/);
  halaman.id['bahasa-id'].onclick();
  assert.match(halaman.teks(), /Kejadian 2 dari/);
  assert.match(mainSampaiSelesai(halaman, 0), /^- stok-terakhir: .*dipilih pengguna/m);
});

test('"bahasa": "en" di toko.json membuat halaman langsung berbahasa Inggris', (t) => {
  const inggris = proyekBaru({ ...TOKO, bahasa: 'en' });
  t.after(() => rmSync(inggris, { recursive: true, force: true }));
  assert.equal(jalankan('siapkan.mjs', inggris, 'semua').kode, 0);
  periksaInggris(bukaHalaman(join(inggris, folderTahap('kebutuhan'))));

  const salah = proyekBaru({ ...TOKO, bahasa: 'jp' });
  t.after(() => rmSync(salah, { recursive: true, force: true }));
  const { kode, keluaran } = jalankan('siapkan.mjs', salah, 'semua');
  assert.equal(kode, 1);
  assert.match(keluaran, /bahasa harus "id" atau "en"/);
});

test('tanpa bahasa.js halaman tetap berjalan dalam bahasa Indonesia', (t) => {
  const tanpa = proyekBaru(TOKO);
  t.after(() => rmSync(tanpa, { recursive: true, force: true }));
  assert.equal(jalankan('siapkan.mjs', tanpa, 'database').kode, 0);
  rmSync(join(tanpa, 'play', 'bahasa.js'));
  assert.match(mainSampaiSelesai(bukaHalaman(join(tanpa, 'play')), 0), /Keputusan saya untuk/);
});

test('bahasa.js di kedua contoh sama dengan yang ada di folder skill', () => {
  const asli = readFileSync(jalur('skills/play-first/assets/bahasa.js'), 'utf8');
  for (const contoh of ['toko-baju', 'toko-baju-lengkap']) {
    assert.equal(readFileSync(jalur(`contoh/${contoh}/play/bahasa.js`), 'utf8'), asli, contoh);
  }
});
