// Tes untuk bagian 2 tahap kebutuhan: memilah kartu, memberi ukuran, dan menyambung dari bagian 1.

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
  nama: 'Sweet Corner', warna: '#8a2f2b',
  produk: { nama: 'Lemon Cake', varian: 'large', harga: 120000, gambar: '🎂' },
  produkLain: [{ nama: 'Butter Cookies', harga: 65000, gambar: '🍪' }, { nama: 'Soft Bread', harga: 30000, gambar: '🍞' }],
};
const INDONESIA = /(^|[^\p{L}])(yang|dan|di|dari|untuk|tidak|belum|sudah|ini|kalau|anda|pembeli|penjual|toko|barang|pesanan|stok|tekan|kartu|kebutuhan|detik|orang|hari)(?=[^\p{L}]|$)/iu;

let folder;
let M;
const siapkan = () => spawnSync(process.execPath, [SIAPKAN, folder, 'kebutuhan'], { encoding: 'utf8', timeout: 30_000 });
before(() => {
  folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  mkdirSync(join(folder, 'play'));
  writeFileSync(join(folder, 'play', 'toko.json'), JSON.stringify(TOKO));
  const hasil = siapkan();
  assert.equal(hasil.status, 0, hasil.stderr);
  const konteks = vm.createContext({});
  vm.runInContext(readFileSync(join(folder, 'play', 'kebutuhan', 'pilah.js'), 'utf8'), konteks);
  M = konteks.PlayPilah;
});
after(() => rmSync(folder, { recursive: true, force: true }));

const buka = (simpanan = simpananBaru()) => bukaHalaman(join(folder, 'play', 'kebutuhan'), simpanan, 'pilah.html');
const punya = (halaman, kelas) => halaman.semuaElemen().filter((e) => e.punya(kelas));
const tombol = (halaman, teks) => halaman.semuaElemen().find((e) => e.tag === 'button' && e.textContent.startsWith(teks));
function tekan(halaman, teks) {
  const target = tombol(halaman, teks);
  assert.ok(target && !target.disabled, `tombol "${teks}" harus bisa ditekan di: ${halaman.teks().slice(0, 120)}`);
  target.onclick();
}
const jawabanBenar = () => M.celah.map((c) => c.opsi.find((o) => o.benar).judul);
function sampaiPilah(halaman) {
  for (const jawaban of jawabanBenar()) { tekan(halaman, jawaban); tekan(halaman, 'Lanjut'); }
}
// Dari halaman kartu sampai ringkasan. Ukurannya ikut saran.
function dariKartuSampaiSelesai(halaman) {
  tekan(halaman, 'Kartunya sudah cocok');
  for (const teks of ['Buka Toko A', 'Buka Toko B', 'Capek menunggu', 'Apa namanya?', 'Mulai lima hari buruk']) tekan(halaman, teks);
  for (const u of M.ukuran) { tekan(halaman, u.tombol); tekan(halaman, u.wajib ? 'Pasang aturan ini' : 'Belum tahu, ikut saran saja'); }
  for (const b of M.kalimat.bagian) tekan(halaman, b.opsi.find((o) => !o.kabur).teks);
  tekan(halaman, 'Lanjut');
  for (const t of M.tebak) { tekan(halaman, t.jawaban === 'FR' ? 'Fungsional' : 'Nonfungsional'); assert.match(halaman.teks(), /Betul/); tekan(halaman, 'Lanjut'); }
  tekan(halaman, 'Ini kebutuhan saya');
  return halaman.kotakTeks().at(-1).value;
}

test('ikut saran Claude: semua kartu dan ukuran tercatat, dan tidak diakui sebagai pilihan pengguna', () => {
  const halaman = buka();
  sampaiPilah(halaman);
  tekan(halaman, 'Pakai saran Claude');
  const salinan = dariKartuSampaiSelesai(halaman);
  for (const { id } of [...M.kartu, ...M.ukuran]) assert.match(salinan, new RegExp(`^- ${id}: (ikut saran|aturan wajib)\\. `, 'm'));
  assert.doesNotMatch(salinan, /dipilih pengguna/);
});

test('pilah sendiri: harus lengkap, dan saran baru terlihat setelah pengguna memilih', () => {
  const halaman = buka();
  sampaiPilah(halaman);
  tekan(halaman, 'Saya pilah sendiri');
  assert.doesNotMatch(halaman.teks(), /Saran: /);
  assert.equal(halaman.id.lanjut.disabled, true);
  const jumlah = M.kartu.filter((k) => !k.pokok).length;
  for (let i = 0; i < jumlah; i += 1) punya(halaman, 'taruh')[i].semua()[1].onclick();
  assert.match(halaman.teks(), /Saran: /);
  const salinan = dariKartuSampaiSelesai(halaman);
  assert.match(salinan, /^- pilah-lupa-password: dipilih pengguna\. Nanti\. /m);
  assert.match(salinan, /^- pilah-pesan-bayar: aturan wajib\. Wajib sekarang\. /m);
});

test('berpindah cara tidak menghapus kartu yang sudah dipilah pengguna', () => {
  const halaman = buka();
  sampaiPilah(halaman);
  tekan(halaman, 'Saya pilah sendiri');
  punya(halaman, 'taruh')[0].semua()[2].onclick();
  tekan(halaman, 'Isi sisanya dengan saran Claude');
  tekan(halaman, 'Saya mau pilah sendiri');
  assert.equal(halaman.id.lanjut.disabled, true);
  tekan(halaman, 'Isi sisanya dengan saran Claude');
  assert.match(dariKartuSampaiSelesai(halaman), /^- pilah-status-pesanan: dipilih pengguna\. Tidak perlu\. /m);
});

test('jembatan ke desain hanya berisi halaman dari kartu wajib', () => {
  const halaman = buka();
  sampaiPilah(halaman);
  tekan(halaman, 'Pakai saran Claude');
  dariKartuSampaiSelesai(halaman);
  halaman.id.kembali.onclick();
  assert.match(halaman.teks(), /Pesanan saya/);
  assert.doesNotMatch(halaman.teks(), /Atur diskon|Pendaftaran penjual/);
});

test('jawaban yang salah dijelaskan dan boleh dicoba lagi', () => {
  const halaman = buka();
  const salah = M.celah[0].opsi.find((o) => !o.benar);
  tekan(halaman, salah.judul);
  assert.ok(halaman.teks().includes(salah.kenapa));
  tekan(halaman, jawabanBenar()[0]);
  assert.match(halaman.teks(), /Ketemu satu kebutuhan/);
});

test('kalimat kabur belum bisa dilanjutkan', () => {
  const simpanan = simpananBaru();
  const halaman = buka(simpanan);
  sampaiPilah(halaman);
  tekan(halaman, 'Pakai saran Claude');
  dariKartuSampaiSelesai(halaman);
  while (!halaman.teks().startsWith('Latihan')) halaman.id.kembali.onclick();
  for (const b of M.kalimat.bagian) tekan(halaman, (b.opsi.find((o) => o.kabur) ?? b.opsi[0]).teks);
  assert.match(halaman.teks(), /Belum bisa dicek/);
  assert.equal(halaman.id.lanjut.disabled, true);
});

test('pilihan dan letaknya tetap ada setelah halaman dimuat ulang', () => {
  const simpanan = simpananBaru();
  const halaman = buka(simpanan);
  sampaiPilah(halaman);
  tekan(halaman, 'Pakai saran Claude');
  punya(halaman, 'taruh')[0].semua()[1].onclick();
  const lagi = buka(simpanan);
  assert.match(lagi.teks(), /Pindahkan yang tidak cocok/);
  assert.match(dariKartuSampaiSelesai(lagi), /^- pilah-status-pesanan: dipilih pengguna\. Nanti\. /m);
  assert.match(buka(simpanan).teks(), /Ini kebutuhan toko Anda/);
});

test('bagian 1 menyambung ke bagian 2, dan semua keputusan tersalin sekali saja', () => {
  const simpanan = simpananBaru();
  const satu = bukaHalaman(join(folder, 'play', 'kebutuhan'), simpanan);
  const keputusanSatu = mainSampaiSelesai(satu, 0);
  const peta = () => bukaHalaman(join(folder, 'play'), simpanan, 'peta.html').teksSemua();
  assert.match(peta(), /Lanjut bagian 2/);
  const dua = buka(simpanan);
  sampaiPilah(dua);
  tekan(dua, 'Pakai saran Claude');
  assert.ok(dariKartuSampaiSelesai(dua).startsWith(keputusanSatu));
  assert.match(peta(), /1 dari \d+ tahap selesai/);
});

test('bagian 2 seluruhnya bisa dibaca dalam bahasa Inggris', () => {
  const simpanan = simpananBaru();
  const halaman = buka(simpanan);
  const { semuaElemen } = halaman;
  const periksa = () => {
    halaman.id['bahasa-en'].onclick();
    for (const e of semuaElemen()) {
      for (const isi of e.anak) if (typeof isi === 'string') assert.doesNotMatch(isi, INDONESIA, `Belum diterjemahkan: ${isi}`);
    }
    const salinan = halaman.kotakTeks().at(-1)?.value ?? '';
    halaman.id['bahasa-id'].onclick();
    return salinan;
  };
  // Sebelum setiap tombol dicari, halamannya dibaca dulu dalam bahasa Inggris.
  halaman.semuaElemen = () => { periksa(); return semuaElemen(); };
  for (const c of M.celah) {
    for (const o of c.opsi.filter((x) => !x.benar)) tekan(halaman, o.judul);
    tekan(halaman, c.opsi.find((o) => o.benar).judul);
    tekan(halaman, 'Lanjut');
  }
  tekan(halaman, 'Pakai saran Claude');
  dariKartuSampaiSelesai(halaman);
  assert.match(periksa(), /My requirements for Sweet Corner/);
});

test('pilah.js yang sudah disesuaikan tidak ditimpa', () => {
  const lokasi = join(folder, 'play', 'kebutuhan', 'pilah.js');
  const isi = `${readFileSync(lokasi, 'utf8')}\n// kartu saya sendiri\n`;
  writeFileSync(lokasi, isi);
  assert.equal(siapkan().status, 0);
  assert.equal(readFileSync(lokasi, 'utf8'), isi);
});
