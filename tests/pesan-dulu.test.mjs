// Tes untuk toko yang membuat barang setelah dipesan ("pesanDulu" di play/toko.json).

import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { TAHAP, folderTahap } from '../skills/play-first/scripts/tahap.mjs';
import { bukaHalaman, mainSampaiSelesai, simpananBaru } from './bantuan/browser-kecil.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const TOKO = {
  nama: 'Sweet Corner', warna: '#8a2f2b',
  produk: { nama: 'Lemon Cake', varian: 'large', harga: 120000, gambar: '🎂' },
  produkLain: [{ nama: 'Butter Cookies', harga: 65000, gambar: '🍪' }, { nama: 'Soft Bread', harga: 30000, gambar: '🍞' }],
  pesanDulu: { maksimalSehari: 20, palingLambat: 1 },
};
const LIMA = ['jatah-terakhir', 'bayar-dua-kali', 'tanggal-mepet', 'pesanan-orang-lain', 'kabar-bayar-palsu'];
const INDONESIA = /(^|[^\p{L}])(yang|dan|di|dari|untuk|tidak|belum|sudah|ini|kalau|supaya|saat|anda|pembeli|penjual|toko|barang|pesanan|uang|jatah|tanggal|jadwal|sabtu|minggu|penuh)(?=[^\p{L}]|$)/iu;
// Tahap tambahan bercerita tentang kios dan asisten, dan di sana stok memang masih ada.
const INTI = TAHAP.filter((t) => !['operasional', 'asisten'].includes(t.id));

function jalankan(skrip, ...argumen) {
  const hasil = spawnSync(process.execPath, [jalur(`skills/play-first/scripts/${skrip}`), ...argumen], { encoding: 'utf8', timeout: 60_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
}
function proyekBaru(toko) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  mkdirSync(join(folder, 'play'));
  writeFileSync(join(folder, 'play/toko.json'), JSON.stringify(toko));
  return folder;
}
function sementara(t, toko) {
  const folder = proyekBaru(toko);
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}
const daftarId = (teks) => Array.from(teks.matchAll(/^- ([a-z0-9-]+): /gm), (m) => m[1]);
function mainkan(isi, { inggris = false, pilih = 'saran', periksa }) {
  const simpanan = simpananBaru();
  if (inggris) simpanan.setItem('play-first:bahasa', 'en');
  const layar = bukaHalaman(isi, simpanan);
  const periksaSemua = () => {
    for (const elemen of layar.semuaElemen()) for (const teks of elemen.anak ?? []) if (typeof teks === 'string') periksa(teks);
  };
  const maju = layar.maju;
  layar.maju = (p) => { periksaSemua(); maju(p); };
  const salinan = mainSampaiSelesai(layar, pilih);
  periksaSemua();
  return salinan;
}

let folder;
before(() => {
  folder = proyekBaru(TOKO);
  const { kode, keluaran } = jalankan('siapkan.mjs', folder, 'semua');
  assert.equal(kode, 0, keluaran);
});
after(() => rmSync(folder, { recursive: true, force: true }));

const HALAMAN = [
  ...INTI.map((t) => [t.id, folderTahap(t.id)]),
  ['cepat', 'play/cepat'],
];
for (const [nama, isi] of HALAMAN) {
  test(`${nama}: tidak lagi berbicara tentang stok, dan bahasa Inggrisnya lengkap`, () => {
    for (const pilih of ['saran', 0, 1]) {
      const indonesia = mainkan(join(folder, isi), {
        pilih, periksa: (teks) => { if (!teks.includes('seperti stok')) assert.doesNotMatch(teks, /\bstok/i); },
      });
      const inggris = mainkan(join(folder, isi), {
        pilih, inggris: true, periksa: (teks) => assert.doesNotMatch(teks, INDONESIA),
      });
      assert.deepEqual(daftarId(inggris), daftarId(indonesia));
    }
  });
}

// Bagian 2 punya cara main sendiri dan sudah diuji di berkas lain. Di sini yang diperiksa semua kalimatnya.
const semuaKalimat = (isi, kunci) => {
  if (typeof isi === 'string') return kunci === 'id' || !/[A-Z].* /.test(isi) ? [] : [isi];
  return isi && typeof isi === 'object' ? Object.entries(isi).flatMap(([k, v]) => semuaKalimat(v, k)) : [];
};
for (const berkas of ['play/kebutuhan/pilah.js', 'play/tampilan/desain.js', 'play/design-system/desain.js', 'play/rancang.js', 'play/backend/rancang.js', 'play/orang/orang.js']) {
  test(`${berkas}: kalimatnya tidak memakai stok dan punya terjemahan`, () => {
    const konteks = vm.createContext({ localStorage: { getItem: () => 'en', setItem() {} } });
    konteks.window = konteks;
    vm.runInContext(readFileSync(jalur('skills/play-first/assets/bahasa.js'), 'utf8'), konteks);
    vm.runInContext(readFileSync(join(folder, berkas), 'utf8'), konteks);
    const kalimat = semuaKalimat(konteks.PlayPilah ?? konteks.PlayDesain ?? konteks.PlayRancang ?? konteks.PlayOrang);
    assert.ok(kalimat.length > 20);
    for (const teks of kalimat) {
      assert.doesNotMatch(teks, /\bstok/i);
      assert.doesNotMatch(konteks.Bahasa.T(teks), INDONESIA, teks);
    }
  });
}

test('orang yang mencoba harus memilih hari yang diminta, dan hari yang penuh tidak bisa ditekan', () => {
  const tombol = (halaman, teks) => halaman.semuaElemen().find((e) => e.tag === 'button' && !e.hidden && e.textContent.replace('🎂', '').startsWith(teks));
  const beli = (hari) => {
    const halaman = bukaHalaman(join(folder, 'play/orang'));
    const tekan = (...semua) => semua.forEach((teks) => { const b = tombol(halaman, teks); assert.ok(b && !b.disabled, `${teks}: ${halaman.teks().slice(0, 160)}`); b.onclick(); });
    tekan('Uji satu orang', 'Belum pernah', 'Mulai', 'Memilih dan membeli barang', 'Mulai tugas ini', 'Lemon Cake', 'Masukkan keranjang', 'Keranjang', 'Alamat lengkap', 'Bayar');
    assert.match(halaman.teks(), /Pilih harinya dulu/);
    assert.equal(tombol(halaman, 'Jumat, penuh').disabled, true);
    tekan(hari, 'Bayar', 'Mudah');
    for (let i = 0; i < 3; i += 1) tekan('Mulai tugas ini', 'Saya buntu, lewati', 'Mudah');
    tekan('Pesanannya tidak jadi dibeli', 'Saya, harus membayar');
    if (tombol(halaman, 'Sedang habis')) tekan('Sedang habis');
    tekan('Selesai', 'Tidak, saya');
    return halaman.teks();
  };
  assert.match(beli('Sabtu'), /Membeli barang1 dari 1/);
  assert.match(beli('Minggu'), /Membeli barang0 dari 1/);
});

test('jatah dan batas waktu gagal tanpa aturan dan berhasil dengan aturan', (t) => {
  const baru = sementara(t, TOKO);
  jalankan('siapkan.mjs', baru, 'cepat');
  const salinan = mainkan(join(baru, 'play/cepat'), { periksa: () => {} });
  assert.deepEqual(daftarId(salinan).filter((id) => id !== 'jalur'), LIMA);
  writeFileSync(join(baru, 'SPEC.md'), `## Keputusan\n${salinan}\n`);
  const { kode, keluaran } = jalankan('check-play.mjs', baru, 'cepat');
  assert.equal(kode, 0, keluaran);
});

test('sarannya cocok untuk barang yang dibuat setelah dipesan', () => {
  const { kode, keluaran } = jalankan('siapkan.mjs', folder, 'saran');
  assert.equal(kode, 0, keluaran);
  const id = daftarId(keluaran);
  for (const ada of ['pilah-pilih-tanggal', 'pilah-atur-jatah', 'pilah-daftar-buat', 'galeri-atur-jadwal', 'jatah-terakhir', 'tanggal-mepet']) assert.ok(id.includes(ada), ada);
  for (const tidak of ['stok-terakhir', 'catatan-jenis', 'catatan-riwayat']) assert.ok(!id.includes(tidak), tidak);
  assert.match(keluaran, /^- barang-tidak-cocok: ikut saran\. Tidak bisa ditukar/m);
});

test('contoh toko kue diterima, dan halamannya memakai mesin terbaru', (t) => {
  const contoh = jalur('contoh/toko-kue');
  const { kode, keluaran } = jalankan('check-rancangan.mjs', contoh);
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /DITERIMA: jalur cepat jadi/);
  const baca = (folder, nama) => readFileSync(join(folder, 'play', nama), 'utf8');
  const baru = sementara(t, JSON.parse(baca(contoh, 'toko.json')));
  jalankan('siapkan.mjs', baru, 'cepat');
  for (const nama of ['cepat/index.html', 'cepat/model.js', 'bahasa.js']) assert.equal(baca(contoh, nama), baca(baru, nama), nama);
});

test('toko berstok tidak ikut berubah', (t) => {
  const { pesanDulu, ...biasa } = TOKO;
  const baru = sementara(t, biasa);
  assert.ok(pesanDulu);
  const id = daftarId(jalankan('siapkan.mjs', baru, 'saran').keluaran);
  assert.ok(id.includes('stok-terakhir') && id.includes('catatan-jenis'));
  assert.ok(!id.includes('jatah-terakhir') && !id.includes('pilah-pilih-tanggal'));
});

test('kalimat yang diganti di kata.json masih ada di kejadian aslinya', () => {
  const aset = (nama) => readFileSync(jalur(`skills/play-first/assets/kejadian/${nama}`), 'utf8');
  for (const [nama, daftar] of Object.entries(JSON.parse(aset('pesan-dulu/kata.json')))) {
    for (const [lama] of daftar) assert.ok(aset(`${nama}.js`).includes(lama), `${nama}: ${lama}`);
  }
});

test('jatah dan batas yang salah ditolak', (t) => {
  for (const pesanDulu of [{}, null, { maksimalSehari: 0, palingLambat: 1 }, { maksimalSehari: 20, palingLambat: 0 }, { maksimalSehari: '20', palingLambat: 1 }]) {
    const { kode, keluaran } = jalankan('siapkan.mjs', sementara(t, { ...TOKO, pesanDulu }), 'cepat');
    assert.equal(kode, 1);
    assert.match(keluaran, /pesanDulu\./);
  }
});

test('sebelum keputusannya disalin, pengecek sudah tahu jalur cepat yang disiapkan', (t) => {
  const baru = sementara(t, TOKO);
  jalankan('siapkan.mjs', baru, 'cepat');
  const { keluaran } = jalankan('check-rancangan.mjs', baru);
  assert.match(keluaran, /Kejadian yang dimainkan/);
  assert.doesNotMatch(keluaran, /Berikutnya: Kebutuhan/);
});
