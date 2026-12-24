// Tes untuk semua tahap: disiapkan, dimainkan sampai selesai, lalu keputusannya diterima pengecek.

import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { TAHAP, folderTahap } from '../skills/play-first/scripts/tahap.mjs';
import { bukaHalaman, mainSampaiSelesai, simpananBaru } from './bantuan/browser-kecil.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const SKILL = jalur('skills/play-first');
const KUE = {
  nama: "Dapur Bu Sri's", warna: '#8a2f2b',
  produk: { nama: 'Kue Lapis', varian: 'loyang besar', harga: 120000, gambar: '🎂' },
  produkLain: [{ nama: 'Nastar', harga: 65000, gambar: '🍪' }, { nama: 'Roti Sobek', harga: 30000, gambar: '🍞' }],
};

function jalankan(skrip, ...argumen) {
  const hasil = spawnSync(process.execPath, [join(SKILL, 'scripts', skrip), ...argumen], { encoding: 'utf8', timeout: 30_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
}
function proyekBaru(toko = KUE) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  mkdirSync(join(folder, 'play'));
  if (toko) writeFileSync(join(folder, 'play', 'toko.json'), typeof toko === 'string' ? toko : JSON.stringify(toko));
  return folder;
}
function proyek(t, toko) {
  const folder = proyekBaru(toko);
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}
function bacaModel(folder, id) {
  const konteks = vm.createContext({});
  vm.runInContext(readFileSync(join(folder, folderTahap(id), 'model.js'), 'utf8'), konteks);
  return konteks.PlayModel ?? konteks.PlayPilihan ?? konteks.PlayRancang;
}
const daftarId = (model) => Array.from(model.kejadian ?? model.pertanyaan ?? model.langkah.filter((l) => l.id), (x) => x.id);

let kue;
before(() => {
  kue = proyekBaru();
  const { kode, keluaran } = jalankan('siapkan.mjs', kue, 'semua');
  assert.equal(kode, 0, keluaran);
});
after(() => rmSync(kue, { recursive: true, force: true }));

test('ID keputusan tidak ada yang sama di semua tahap', () => {
  const semua = TAHAP.flatMap((tahap) => daftarId(bacaModel(kue, tahap.id)));
  assert.deepEqual(semua.filter((id, i) => semua.indexOf(id) !== i), []);
});

for (const tahap of TAHAP) {
  test(`${tahap.id}: bisa dimainkan sampai selesai dan keputusannya diterima`, () => {
    const folder = join(kue, folderTahap(tahap.id));
    for (const pilih of ['saran', 0, 1]) {
      const halaman = bukaHalaman(folder);
      const salinan = mainSampaiSelesai(halaman, pilih);
      for (const id of daftarId(bacaModel(kue, tahap.id))) assert.match(salinan, new RegExp(`^- ${id}: `, 'm'));
      assert.ok(salinan.includes(KUE.nama));
      writeFileSync(join(kue, 'SPEC.md'), `## Keputusan\n${salinan}\n`);
      if (tahap.mesin === 'index.html') {
        const { kode, keluaran } = jalankan('check-play.mjs', kue, tahap.id);
        assert.equal(kode, 0, keluaran);
      }
    }
  });

  test(`${tahap.id}: isinya memakai toko pengguna, bukan toko contoh`, () => {
    const model = readFileSync(join(kue, folderTahap(tahap.id), 'model.js'), 'utf8');
    assert.ok(model.includes('Dapur Bu Sri'));
    assert.doesNotMatch(model, /Toko Benang|Kemeja Linen|Kaos Polos/);
  });
}

test('"Belum tahu" dicatat sebagai ikut saran, bukan pilihan pengguna', () => {
  const salinan = mainSampaiSelesai(bukaHalaman(join(kue, folderTahap('tampilan'))), 'saran');
  assert.match(salinan, /^- susunan-depan: ikut saran\./m);
  assert.doesNotMatch(salinan, /dipilih pengguna/);
});

test('kata pengguna sendiri ikut tersalin dan tetap ada setelah dimuat ulang', () => {
  const folder = join(kue, folderTahap('backend'));
  const simpanan = simpananBaru();
  const halaman = bukaHalaman(folder, simpanan);
  mainSampaiSelesai(halaman, 0);
  const [cerita, salinan] = halaman.kotakTeks();
  cerita.value = 'Harga dari browser bisa diubah orang.';
  cerita.oninput();
  assert.match(salinan.value, /Kata saya sendiri: Harga dari browser bisa diubah orang\./);
  const lagi = bukaHalaman(folder, simpanan);
  assert.match(lagi.kotakTeks().at(-1).value, /Harga dari browser bisa diubah orang\./);
});

test('--hanya memilih kejadian, dan menambahnya nanti tidak menghapus keputusan lama', (t) => {
  const folder = proyek(t);
  const tiga = 'stok-terakhir,bayar-dua-kali,bayar-setelah-batal';
  assert.equal(jalankan('siapkan.mjs', folder, 'database', '--hanya', tiga).kode, 0);
  assert.deepEqual(daftarId(bacaModel(folder, 'database')), tiga.split(','));

  const kurang = jalankan('siapkan.mjs', folder, 'database', '--hanya', 'stok-terakhir');
  assert.equal(kurang.kode, 1);
  assert.match(kurang.keluaran, /tidak bisa dikurangi.*bayar-dua-kali, bayar-setelah-batal/);
  const salah = jalankan('siapkan.mjs', folder, 'database', '--hanya', `${tiga},tidak-ada`);
  assert.equal(salah.kode, 1);
  assert.deepEqual(daftarId(bacaModel(folder, 'database')), tiga.split(','), 'model tidak berubah kalau perintahnya salah');

  const simpanan = simpananBaru();
  mainSampaiSelesai(bukaHalaman(join(folder, 'play'), simpanan), 1);

  assert.equal(jalankan('siapkan.mjs', folder, 'database').kode, 0);
  assert.equal(daftarId(bacaModel(folder, 'database')).length, 8);
  const lagi = bukaHalaman(join(folder, 'play'), simpanan);
  assert.doesNotMatch(lagi.teks(), /Ini keputusan untuk toko Anda/);
  assert.match(mainSampaiSelesai(lagi, 0), /stok-terakhir: aturan wajib\..*Tawarkan barang lain \(dipilih pengguna\)/);
});

test('kejadian buatan sendiri di model.js tidak ditimpa', (t) => {
  const folder = proyek(t);
  jalankan('siapkan.mjs', folder, 'kebutuhan');
  const lokasi = join(folder, 'play', 'kebutuhan', 'model.js');
  const punyaSendiri = `${readFileSync(lokasi, 'utf8')}\n// kejadian saya sendiri\n`;
  writeFileSync(lokasi, punyaSendiri);
  assert.match(jalankan('siapkan.mjs', folder, 'semua').keluaran, /kebutuhan\/model\.js sudah ada, isinya tidak diubah/);
  assert.equal(readFileSync(lokasi, 'utf8'), punyaSendiri);
});

test('aturan AI dipasang tanpa menimpa file yang sudah ada', (t) => {
  const folder = proyek(t);
  writeFileSync(join(folder, 'CLAUDE.md'), 'aturan lama');
  const { kode, keluaran } = jalankan('siapkan.mjs', folder, 'aturan-ai');
  assert.equal(kode, 0, keluaran);
  assert.equal(readFileSync(join(folder, 'CLAUDE.md'), 'utf8'), 'aturan lama');
  assert.match(keluaran, /CLAUDE\.md sudah ada, tidak ditimpa/);
  for (const nama of ['AGENTS.md', '.claude/settings.json', '.gitignore', '.env.example']) assert.ok(existsSync(join(folder, nama)), nama);
  assert.ok(!readdirSync(folder).includes('.env'), '.env tidak pernah dibuat');
  const { permissions } = JSON.parse(readFileSync(join(folder, '.claude', 'settings.json'), 'utf8'));
  assert.ok(permissions.deny.includes('Read(.env)'));
});

test('toko.json yang salah ditolak dengan alasan yang jelas', (t) => {
  const kasus = [
    [null, /toko\.json belum ada/],
    ['{ bukan json', /tidak bisa dibaca/],
    [{ ...KUE, warna: '#f2c230' }, /terlalu terang/],
    [{ ...KUE, produkLain: [] }, /minimal dua barang/],
    [{ ...KUE, produk: { ...KUE.produk, harga: '120.000' } }, /produk\.harga/],
    [{ ...KUE, produk: { ...KUE.produk, gambar: '<img src=x onerror=alert(1)>' } }, /produk\.gambar/],
  ];
  for (const [toko, alasan] of kasus) {
    const folder = proyek(t, toko);
    const { kode, keluaran } = jalankan('siapkan.mjs', folder, 'semua');
    assert.equal(kode, 1);
    assert.match(keluaran, alasan);
    assert.ok(!existsSync(join(folder, 'play', 'index.html')), 'tidak ada halaman setengah jadi');
  }
});

test('nama toko berisi kode tidak pernah menjadi kode', (t) => {
  const jahat = '</script><script>globalThis.jebol = true</script>';
  const folder = proyek(t, { ...KUE, nama: jahat });
  assert.equal(jalankan('siapkan.mjs', folder, 'semua').kode, 0);
  const peta = readFileSync(join(folder, 'play', 'peta.html'), 'utf8');
  assert.ok(!peta.includes(jahat), 'peta.html harus mengamankan nama toko');
  for (const tahap of TAHAP) assert.equal(bacaModel(folder, tahap.id).toko.nama, jahat);
});
