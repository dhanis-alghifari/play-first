// Tes untuk bagian 2 tahap tampilan (galeri halaman) dan design system (keadaan komponen).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bukaHalaman, mainSampaiSelesai, simpananBaru } from './bantuan/browser-kecil.mjs';

const PLAY = fileURLToPath(new URL('../contoh/toko-baju-lengkap/play', import.meta.url));
const INDONESIA = /(^|[^\p{L}])(yang|dan|di|dari|untuk|tidak|belum|sudah|ini|kalau|anda|atau|pembeli|penjual|toko|barang|pesanan|stok|tekan|halaman|keadaan|memuat|gagal|kosong)(?=[^\p{L}]|$)/iu;
const HALAMAN = ['rak-toko', 'keranjang-dan-bayar', 'pesanan-saya', 'daftar-dan-masuk', 'atur-barang', 'semua-pesanan', 'email-nota'].map((x) => `galeri-${x}`);
const KEADAAN = ['tombol', 'habis', 'salah', 'kosong', 'memuat', 'gagal', 'status'].map((x) => `keadaan-${x}`);

const buka = (tahap, simpanan = simpananBaru()) => bukaHalaman(join(PLAY, tahap), simpanan, 'desain.html');
const id = (salinan) => [...salinan.matchAll(/^- ([\w-]+): /gm)].map((x) => x[1]);
const tombol = (halaman, teks) => halaman.semuaElemen().find((e) => e.tag === 'button' && !e.hidden && e.onclick && e.textContent.startsWith(teks));
function tekan(halaman, teks) {
  const target = tombol(halaman, teks);
  assert.ok(target && !target.disabled, `tombol "${teks}" harus bisa ditekan di: ${halaman.teks().slice(0, 120)}`);
  target.onclick();
}
// Ringkasan sudah tampil kalau kotak salinannya ada. Kotak catatan "mau diubah" muncul sebelum itu, jadi dibedakan dari isinya.
const salinan = (halaman) => halaman.kotakTeks().map((k) => k.value).find((v) => /^- (galeri|keadaan)-/m.test(v));
function mainkan(halaman, { pilih = 0, setiap = () => {} } = {}) {
  for (let langkah = 0; langkah < 200; langkah += 1) {
    setiap(langkah);
    if (salinan(halaman)) return salinan(halaman);
    halaman.maju(pilih);
  }
  throw new Error('Bagian 2 tidak pernah selesai');
}

test('galeri: semua halaman dari kartu wajib dinilai dan masuk salinan', () => {
  const hasil = mainkan(buka('tampilan'));
  assert.deepEqual(id(hasil), HALAMAN);
  assert.match(hasil, /^- galeri-rak-toko: dipilih pengguna\. Rak toko: sudah cocok\.$/m);
});

test('galeri: kartu "Nanti" tidak membuat halaman, dan pilihan pengguna mengalahkan saran', () => {
  const simpanan = simpananBaru();
  assert.match(buka('tampilan', simpanan).teks(), /Kebutuhannya belum selesai dipilah/);
  assert.doesNotMatch(buka('tampilan', simpanan).teks(), /Favorit/);
  simpanan.setItem(`play-first:${join(PLAY, 'kebutuhan', 'pilah.html')}`, JSON.stringify({
    'pilah-favorit': { cara: 'dipilih pengguna', pilihan: 'wajib' },
    'pilah-kirim-pesanan': { cara: 'dipilih pengguna', pilihan: 'nanti' },
  }));
  const teks = buka('tampilan', simpanan).teks();
  assert.match(teks, /Favorit/);
  assert.doesNotMatch(teks, /Semua pesanan/);
});

test('galeri: menilai baru bisa setelah semua keadaan dilihat', () => {
  const halaman = buka('tampilan');
  tekan(halaman, 'Lihat satu per satu');
  for (const keadaan of ['Kosong', 'Memuat', 'Gagal']) {
    assert.equal(tombol(halaman, 'Sudah cocok'), undefined);
    tekan(halaman, keadaan);
  }
  tekan(halaman, 'Sudah cocok');
  assert.match(halaman.teks(), /Halaman 2 dari 7/);
});

test('galeri: "mau diubah" harus diisi, lalu tercatat dengan kata pengguna', () => {
  const halaman = buka('tampilan');
  tekan(halaman, 'Lihat satu per satu');
  for (const keadaan of ['Kosong', 'Memuat', 'Gagal']) tekan(halaman, keadaan);
  tekan(halaman, 'Ada yang mau diubah');
  assert.equal(halaman.id.lanjut.disabled, true);
  const [kotak] = halaman.kotakTeks();
  kotak.value = 'fotonya lebih kecil';
  kotak.oninput();
  assert.equal(halaman.id.lanjut.disabled, false);
  halaman.id.lanjut.onclick();
  assert.match(mainkan(halaman), /^- galeri-rak-toko: dipilih pengguna\. Rak toko: ubah, fotonya lebih kecil\.?$/m);
});

test('galeri: letak yang membingungkan dicatat tanpa menyalahkan pengguna', () => {
  let bingung = '';
  const halaman = buka('tampilan');
  const hasil = mainkan(halaman, { setiap: () => { if (/Letaknya di halaman lain/.test(halaman.teks())) bingung = halaman.teks(); } });
  assert.match(bingung, /bukan kesalahan Anda/);
  assert.match(hasil, /Saya mencarinya di halaman lain:\n\* .+ \(sekarang di .+\)/);
});

test('keadaan: ikut saran dan pilihan sendiri dicatat berbeda', () => {
  const saran = mainkan(buka('design-system'), { pilih: 'saran' });
  assert.deepEqual(id(saran), KEADAAN);
  assert.doesNotMatch(saran, /dipilih pengguna/);
  const sendiri = mainkan(buka('design-system'), { pilih: 1 });
  assert.deepEqual(id(sendiri), KEADAAN);
  assert.doesNotMatch(sendiri, /ikut saran/);
  assert.notEqual(saran.replaceAll('ikut saran', ''), sendiri.replaceAll('dipilih pengguna', ''));
});

for (const [tahap, wajib, pilih] of [['tampilan', HALAMAN, 0], ['design-system', KEADAAN, 'saran']]) {
  test(`${tahap}: bisa dibaca seluruhnya dalam bahasa Inggris`, () => {
    const halaman = buka(tahap);
    halaman.id['bahasa-en'].onclick();
    const hasil = mainkan(halaman, { setiap: () => assert.doesNotMatch(halaman.teksSemua().replaceAll('Toko Benang', ''), INDONESIA) });
    assert.deepEqual(id(hasil), wajib);
    assert.match(hasil, /chosen by the user/);
  });

  test(`${tahap}: bagian 1 ikut tersalin, peta mencatat, dan muat ulang tidak menghapus`, () => {
    const simpanan = simpananBaru();
    const satu = bukaHalaman(join(PLAY, tahap), simpanan);
    const awal = id(mainSampaiSelesai(satu, 'saran'));
    const peta = () => bukaHalaman(PLAY, simpanan, 'peta.html').teksSemua();
    const sebelum = peta();
    const halaman = buka(tahap, simpanan);
    for (let i = 0; i < 6; i += 1) halaman.maju(pilih);
    const lagi = buka(tahap, simpanan);
    assert.notEqual(lagi.teks(), buka(tahap).teks());
    const hasil = mainkan(lagi, { pilih });
    assert.deepEqual(id(hasil), [...awal, ...wajib]);
    assert.notEqual(peta(), sebelum);
  });
}
