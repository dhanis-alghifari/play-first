// Tes untuk tahap frontend: tempat data, kejujuran layar, dan sambungan halaman ke pintu backend.

import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { bukaHalaman, mainSampaiSelesai, simpananBaru } from './bantuan/browser-kecil.mjs';

const SIAPKAN = fileURLToPath(new URL('../skills/play-first/scripts/siapkan.mjs', import.meta.url));
const TOKO = {
  nama: 'Dapur Kue', warna: '#8a2f2b', produk: { nama: 'Kue Lapis', harga: 120000, gambar: '🎂' },
  produkLain: [{ nama: 'Nastar', harga: 65000, gambar: '🍪' }, { nama: 'Roti Sobek', harga: 30000, gambar: '🍞' }],
};
let folder;
before(() => {
  folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  mkdirSync(join(folder, 'play'));
  writeFileSync(join(folder, 'play/toko.json'), JSON.stringify(TOKO));
  for (const tahap of ['kebutuhan', 'backend', 'frontend']) assert.equal(spawnSync(process.execPath, [SIAPKAN, folder, tahap]).status, 0);
});
after(() => rmSync(folder, { recursive: true, force: true }));

const buka = (simpanan) => bukaHalaman(join(folder, 'play/frontend'), simpanan);
function isi(berkas, nama) {
  const konteks = vm.createContext({});
  vm.runInContext(readFileSync(join(folder, 'play', berkas), 'utf8'), konteks);
  return konteks[nama];
}
const tekan = (halaman, teks) => {
  const tombol = halaman.semuaElemen().find((e) => e.tag === 'button' && !e.hidden && e.onclick && e.textContent.startsWith(teks));
  assert.ok(tombol, `tombol "${teks}" harus ada`);
  tombol.onclick();
};

test('harga yang ditagih tidak boleh ditaruh di HP pembeli, dan yang salah boleh dicoba lagi', () => {
  const halaman = buka();
  for (const tempat of ['Layar ini saja', 'HP Ani']) { tekan(halaman, tempat); tekan(halaman, 'Lanjut'); }
  assert.match(halaman.teks(), /Total yang harus dibayar/);
  tekan(halaman, 'HP Ani');
  assert.match(halaman.teks(), /Belum pas di HP Ani.*Angka ini tidak boleh ikut berubah/);
  assert.ok(halaman.id.lanjut.hidden);
  tekan(halaman, 'Backend');
  assert.match(halaman.teks(), /Betul, Backend/);
});

test('setiap kartu kebutuhan punya sambungan, dan pintunya sama dengan daftar pintu backend', () => {
  const { perlu } = isi('frontend/model.js', 'PlayRancang');
  const backend = isi('backend/rancang.js', 'PlayRancang').perlu;
  for (const { id } of isi('kebutuhan/pilah.js', 'PlayPilah').kartu) {
    assert.ok(perlu[id], id);
    const ada = Array.from(backend[id], (p) => p[0]);
    for (const [pintu, arah] of perlu[id]) {
      assert.ok(ada.includes(pintu), `${id}: ${pintu}`);
      assert.match(arah, /^(Mengambil|Mengirim)$/);
    }
  }
});

test('halaman sambungan mengikuti kartu yang wajib, dan satu halaman hanya muncul sekali', () => {
  const simpanan = simpananBaru();
  simpanan.setItem(`play-first:${join(folder, 'play')}/kebutuhan/pilah.html`, JSON.stringify({ 'pilah-ulasan': { pilihan: 'wajib' }, 'pilah-lupa-password': { pilihan: 'nanti' } }));
  const halaman = buka(simpanan);
  mainSampaiSelesai(halaman, 'saran');
  halaman.id.kembali.onclick();
  halaman.id.kembali.onclick();
  const judul = halaman.semuaElemen().filter((e) => e.tag === 'h2').map((e) => e.textContent);
  assert.deepEqual(judul, ['Rak toko', 'Keranjang dan bayar', 'Pesanan saya', 'Detail barang', 'Atur barang', 'Semua pesanan']);
});

test('kata pengguna sendiri ikut tersalin, dan tidak ada pesan tentang bagian 1', () => {
  const simpanan = simpananBaru();
  const halaman = buka(simpanan);
  mainSampaiSelesai(halaman, 0);
  const [cerita, salinan] = halaman.kotakTeks();
  cerita.value = 'Layar cuma\nbertanya.';
  cerita.oninput();
  assert.match(salinan.value, /Kata saya sendiri: Layar cuma bertanya\./);
  assert.match(buka(simpanan).kotakTeks().at(-1).value, /Layar cuma bertanya\./);
  assert.doesNotMatch(halaman.teks(), /Bagian 1 belum ikut/);
});
