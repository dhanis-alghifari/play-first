// Tes untuk uji desain dengan orang: toko yang bisa diklik, pencatatan, putaran perbaikan, dan pengeceknya.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bukaHalaman, simpananBaru } from './bantuan/browser-kecil.mjs';
import { cekOrang } from '../skills/play-first/scripts/orang.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const CONTOH = jalur('contoh/toko-baju-lengkap');
const PLAY = join(CONTOH, 'play');
const MUDAH = 'Minimal 4 dari 5 orang baru berhasil belanja di HP tanpa bertanya';
const INDONESIA = /(^|[^\p{L}])(yang|dan|di|dari|untuk|tidak|belum|sudah|ini|kalau|anda|atau|pembeli|penjual|toko|barang|pesanan|tekan|orang|kali|detik|coba|uji|tugas)(?=[^\p{L}]|$)/iu;

const buka = (simpanan = simpananBaru()) => bukaHalaman(join(PLAY, 'orang'), simpanan);
function tombol(halaman, teks) {
  const semua = halaman.semuaElemen().filter((e) => e.tag === 'button' && !e.hidden && !e.disabled && e.onclick);
  return semua.find((e) => e.textContent === teks) ?? semua.findLast((e) => e.textContent.startsWith(teks));
}
function tekan(halaman, ...semua) {
  for (const teks of semua) {
    const target = tombol(halaman, teks);
    assert.ok(target, `tombol "${teks}" harus bisa ditekan di: ${halaman.teks().slice(0, 160)}`);
    target.onclick();
  }
}
const MEMBELI = ['Kemeja Linen', 'M', 'Masukkan keranjang', 'Keranjang', 'Alamat lengkap', 'Bayar'];
// Satu orang mencoba sampai selesai. beli: langkah yang ditekan saat tugas membeli.
function satuOrang(halaman, { baru = true, beli = MEMBELI, dibantu = false, kesan = 'Memilih dan membeli barang', kata = ['Pesanannya tidak jadi dibeli', 'Saya, harus membayar', 'Sedang habis'] } = {}) {
  tekan(halaman, 'Uji satu orang', baru ? 'Belum pernah' : 'Sudah pernah', 'Mulai', kesan);
  tekan(halaman, 'Mulai tugas ini', ...beli, 'Mudah');
  tekan(halaman, 'Mulai tugas ini', 'Pesanan', 'Saya sudah tahu', 'Sedang dikirim', 'Mudah');
  tekan(halaman, 'Mulai tugas ini', 'Pesanan', 'Batalkan pesanan', 'Ya, batalkan', 'Mudah');
  tekan(halaman, 'Mulai tugas ini', 'Akun', 'Lupa password?', 'Email', 'Kirim tautan', 'Mudah');
  tekan(halaman, ...kata, 'Selesai', dibantu ? 'Ya, saya' : 'Tidak, saya');
}
const salinan = (halaman) => { tekan(halaman, 'Lihat hasil untuk disalin'); return halaman.kotakTeks().at(-1).value; };

test('empat dari lima orang berhasil: target tercapai dan diterima pengecek', () => {
  const halaman = buka();
  for (let i = 0; i < 4; i += 1) satuOrang(halaman);
  assert.match(halaman.teks(), /Belum cukup orang/);
  satuOrang(halaman, { beli: ['Saya buntu, lewati'] });
  assert.match(halaman.teks(), /Target tercapai/);
  const hasil = salinan(halaman);
  assert.match(hasil, /^- uji-desain: putaran 1, 4 dari 5 orang baru berhasil belanja tanpa dibantu, target 4 dari 5\.$/m);
  assert.equal(cekOrang(hasil, MUDAH).keadaan, 'lulus');
});

test('yang dibantu, salah barang, atau salah ukuran tidak dihitung berhasil', () => {
  const halaman = buka();
  satuOrang(halaman, { dibantu: true });
  satuOrang(halaman, { beli: ['Kaos Polos', ...MEMBELI.slice(1)] });
  satuOrang(halaman, { beli: ['Kemeja Linen', 'S', ...MEMBELI.slice(2)] });
  assert.match(salinan(halaman), /putaran 1, 0 dari 3 orang baru/);
});

test('orang yang sudah pernah melihat tokonya tidak dihitung ke target', () => {
  const halaman = buka();
  satuOrang(halaman, { baru: false });
  assert.match(halaman.teks(), /0 dari 5 orang baru/);
  assert.match(salinan(halaman), /^- uji-desain: belum diuji\.$/m);
});

test('toko menolak langkah yang belum lengkap, dan salah tekan dicatat', () => {
  const halaman = buka();
  tekan(halaman, 'Uji satu orang', 'Belum pernah', 'Mulai', 'Tidak tahu', 'Mulai tugas ini', 'Akun', 'Belanja', 'Kemeja Linen', 'Masukkan keranjang');
  assert.match(halaman.teks(), /Pilih ukurannya dulu/);
  tekan(halaman, 'M', 'Masukkan keranjang', 'Keranjang', 'Bayar');
  assert.match(halaman.teks(), /Isi alamat dulu/);
  tekan(halaman, 'Alamat lengkap', 'Bayar', 'Sulit');
  for (let i = 0; i < 3; i += 1) tekan(halaman, 'Mulai tugas ini', 'Saya buntu, lewati', 'Sulit');
  tekan(halaman, 'Tidak tahu', 'Tidak tahu', 'Tidak tahu', 'Selesai', 'Tidak, saya');
  assert.match(halaman.teks(), /Membeli barang1 dari 1.*Paling sering salah tekan: Akun \(1 kali\)/);
  assert.match(halaman.teks(), /Paling sering buntu di: Rak toko/);
});

test('perbaikan benar-benar mengubah toko, dan putaran baru mulai dari nol', () => {
  const halaman = buka();
  for (let i = 0; i < 5; i += 1) satuOrang(halaman, { beli: ['Saya buntu, lewati'] });
  assert.match(halaman.teks(), /Target belum tercapai/);
  assert.equal(cekOrang(salinan(halaman), MUDAH).keadaan, 'salah');
  tekan(halaman, 'Kembali', 'Pilih perbaikan', 'Tombolnya menjadi "Beli sekarang"');
  assert.match(halaman.teks(), /Putaran 2: 0 dari 5 orang baru/);
  for (let i = 0; i < 5; i += 1) satuOrang(halaman, { beli: ['Kemeja Linen', 'M', 'Beli sekarang', 'Alamat lengkap', 'Bayar'] });
  const hasil = salinan(halaman);
  assert.match(hasil, /putaran 2, 5 dari 5/);
  assert.match(hasil, /^- perbaikan-beli-langsung: dipilih pengguna\. /m);
  assert.match(hasil, /\* Putaran 1: 0 dari 5/);
});

test('masalah yang dibiarkan tidak memulai putaran baru', () => {
  const halaman = buka();
  satuOrang(halaman, { beli: ['Saya buntu, lewati'] });
  tekan(halaman, 'Pilih perbaikan', 'Biarkan dulu');
  assert.match(halaman.teks(), /Putaran 1: 1 dari 5/);
});

test('hasil bertahan setelah dimuat ulang, tetapi gugur kalau desainnya berubah', () => {
  const simpanan = simpananBaru();
  satuOrang(buka(simpanan));
  assert.match(buka(simpanan).teks(), /Putaran 1: 1 dari 5/);
  assert.match(bukaHalaman(PLAY, simpanan, 'peta.html').teksSemua(), /1 dari 5 orang baru sudah mencoba/);
  simpanan.setItem(`play-first:${join(PLAY, 'tampilan', 'index.html')}`, JSON.stringify({ 'cara-mencari': { cara: 'dipilih pengguna', pilihan: 'kotak-cari' } }));
  assert.match(buka(simpanan).teks(), /Putaran 2: 0 dari 5.*Putaran baru dimulai/);
});

test('tugas mengikuti kartu wajib, dan targetnya mengikuti nfr-mudah', () => {
  const simpanan = simpananBaru();
  simpanan.setItem(`play-first:${join(PLAY, 'kebutuhan', 'pilah.html')}`, JSON.stringify({
    'pilah-lupa-password': { cara: 'dipilih pengguna', pilihan: 'nanti' }, 'nfr-mudah': { cara: 'dipilih pengguna', pilihan: '3-dari-5' },
  }));
  const halaman = buka(simpanan);
  assert.match(halaman.teks(), /Targetnya 3 dari 5/);
  tekan(halaman, 'Uji satu orang', 'Belum pernah', 'Mulai', 'Tidak tahu');
  assert.match(halaman.teks(), /Tugas 1 dari 3/);
});

test('seluruh alurnya bisa dibaca dalam bahasa Inggris', () => {
  const halaman = buka();
  halaman.id['bahasa-en'].onclick();
  const cek = () => assert.doesNotMatch(halaman.teksSemua().replaceAll('Toko Benang', ''), INDONESIA);
  const langkah = ['Test with one person', 'A person who never', 'Start', 'Select and buy', 'Start this task', 'Account', 'I cannot continue', 'Easy',
    'Start this task', 'Orders', 'I know it now', 'On its way', 'Easy', 'Start this task', 'Orders', 'Cancel the order', 'Yes, cancel it', 'Easy',
    'Start this task', 'Account', 'Sign in', 'Forgot your password?', 'Email', 'Send the link', 'Easy', 'I do not know', 'I do not know', 'I do not know', 'Done', 'No, I was quiet',
    'Select improvements', 'Leave it for now', 'Leave it for now', 'Leave it for now', 'See the result to copy'];
  for (const teks of langkah) { cek(); tekan(halaman, teks); }
  const hasil = halaman.kotakTeks().at(-1).value;
  assert.match(hasil, /^- uji-desain: round 1, 0 of 1 new people/m);
  assert.equal(cekOrang(hasil, MUDAH).keadaan, 'kurang');
});

test('pengecek: belum diuji bukan lulus, dan angka yang janggal ditolak', () => {
  const baris = (isi) => cekOrang(`- uji-desain: ${isi}`, MUDAH);
  const hasil = (lolos, orang, target = 4) => baris(`putaran 1, ${lolos} dari ${orang} orang baru berhasil belanja tanpa dibantu, target ${target} dari 5.`);
  assert.equal(cekOrang(null, MUDAH).keadaan, 'belum');
  assert.equal(baris('belum diuji.').keadaan, 'belum');
  assert.equal(baris('not tested yet.').keadaan, 'belum');
  assert.equal(hasil(4, 4).keadaan, 'kurang');
  assert.equal(hasil(8, 10).keadaan, 'lulus');
  assert.match(hasil(3, 5).masalah[0], /baru 3 dari 5 orang yang berhasil/);
  assert.match(hasil(6, 5).masalah[0], /tidak masuk akal/);
  assert.match(hasil(3, 5, 3).masalah[0], /nfr-mudah di SPEC\.md meminta 4 dari 5/);
  assert.match(baris('sudah bagus').masalah[0], /tidak dikenali/);
  assert.match(cekOrang('- uji-desain: belum diuji.', 'Semua dari 5 orang baru').keadaan, /belum/);
});

function salin(t) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}
const jalankan = (skrip, ...argumen) => {
  const hasil = spawnSync(process.execPath, [jalur(`skills/play-first/scripts/${skrip}`), ...argumen], { encoding: 'utf8', timeout: 60_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
};

test('laporan rancangan menyebut uji desain apa adanya', (t) => {
  assert.match(jalankan('check-rancangan.mjs', CONTOH).keluaran, /BELUM DIUJI Uji desain dengan orang/);
  const folder = salin(t);
  cpSync(CONTOH, folder, { recursive: true });
  writeFileSync(join(folder, 'rancangan', 'uji-orang.md'), '- uji-desain: putaran 1, 2 dari 5 orang baru berhasil belanja tanpa dibantu, target 4 dari 5.\n');
  const { kode, keluaran } = jalankan('check-rancangan.mjs', folder);
  assert.equal(kode, 1);
  assert.match(keluaran, /DITOLAK Uji desain dengan orang: putaran 1/);
});

test('uji-orang meminta tahap kebutuhan, lalu tidak menimpa isinya', (t) => {
  const folder = salin(t);
  mkdirSync(join(folder, 'play'));
  cpSync(join(PLAY, 'toko.json'), join(folder, 'play', 'toko.json'));
  assert.match(jalankan('siapkan.mjs', folder, 'uji-orang').keluaran, /Siapkan tahap kebutuhan dulu/);
  assert.equal(jalankan('siapkan.mjs', folder, 'kebutuhan').kode, 0);
  assert.equal(jalankan('siapkan.mjs', folder, 'uji-orang').kode, 0);
  const isi = join(folder, 'play', 'orang', 'orang.js');
  writeFileSync(isi, 'globalThis.PlayOrang = null;');
  assert.equal(jalankan('siapkan.mjs', folder, 'uji-orang').kode, 0);
  assert.equal(bukaHalaman(join(folder, 'play', 'orang')).id.merek.textContent, 'Halaman uji desain belum bisa dibuka');
});
