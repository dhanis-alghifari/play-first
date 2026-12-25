// Tes permainan database untuk aplikasi apa saja, dan aturan query untuk AI.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JENIS_APLIKASI } from '../skills/play-first/scripts/model.mjs';
import { bukaHalaman, mainSampaiSelesai, simpananBaru } from './bantuan/browser-kecil.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const baca = (relatif) => readFileSync(jalur(relatif), 'utf8');
const KEJADIAN = ['data-rebutan', 'data-dobel', 'data-induk-dihapus', 'cepat-cari', 'cepat-berulang', 'cepat-halaman', 'cepat-laporan'];
const INDONESIA = /(^|[^\p{L}])(yang|dan|di|ke|dari|untuk|tidak|belum|sudah|ini|itu|dengan|pada|kalau|supaya|saat|lagi|anda|toko|barang|pesanan|jadwal|tugas|jawaban|catatan|isian|baris|bayar|tekan|satu|dua|semua|kejadian|keputusan|pilihan|kelas|hari|atur|milik|riwayat|hapus|buka|simpan|tampil|waktu|laporan|dibaca)(?=[^\p{L}]|$)/iu;
const DASAR = { nama: 'Ruang Bersama', warna: '#17663f', jenis: 'kerja' };

function skrip(nama, ...argumen) {
  const hasil = spawnSync(process.execPath, [jalur(`skills/play-first/scripts/${nama}`), ...argumen], { encoding: 'utf8', timeout: 30_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
}
function proyek(t, isi, file = 'aplikasi.json') {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  mkdirSync(join(folder, 'play'));
  if (isi) writeFileSync(join(folder, 'play', file), JSON.stringify(isi));
  return folder;
}
const buka = (folder, bahasa = 'id') => {
  const simpanan = simpananBaru();
  simpanan.setItem('play-first:bahasa', bahasa);
  return bukaHalaman(join(folder, 'play', 'data'), simpanan);
};
const daftarId = (salinan) => Array.from(salinan.matchAll(/^- ([a-z0-9-]+): /gm), (m) => m[1]);

for (const jenis of JENIS_APLIKASI) {
  test(`${jenis}: dimainkan sampai selesai dalam dua bahasa, dan keputusannya diterima pengecek`, (t) => {
    const folder = proyek(t, { ...DASAR, jenis });
    const siap = skrip('siapkan.mjs', folder, 'data');
    assert.equal(siap.kode, 0, siap.keluaran);
    for (const pilih of ['saran', 0, 1]) {
      const salinan = mainSampaiSelesai(buka(folder), pilih);
      assert.deepEqual(daftarId(salinan), KEJADIAN);
      writeFileSync(join(folder, 'SPEC.md'), `## Keputusan\n${salinan}\n`);
      const cek = skrip('check-play.mjs', folder, 'data');
      assert.equal(cek.kode, 0, cek.keluaran);

      const inggris = buka(folder, 'en');
      const maju = inggris.maju;
      const periksa = () => {
        for (const e of inggris.semuaElemen()) for (const x of e.anak) if (typeof x === 'string') assert.doesNotMatch(x, INDONESIA, `Belum diterjemahkan: ${x}`);
      };
      inggris.maju = (p) => { periksa(); maju(p); };
      assert.deepEqual(daftarId(mainSampaiSelesai(inggris, pilih)), KEJADIAN);
      periksa();
    }
  });
}
test('ceritanya memakai kata dari aplikasi pengguna, bukan kata toko', (t) => {
  const folder = proyek(t, { ...DASAR, kata: { satu: 'Lapangan basket', ambil: 'Pesan lapangan' } });
  skrip('siapkan.mjs', folder, 'data');
  const halaman = buka(folder);
  let semua = '';
  const maju = halaman.maju;
  halaman.maju = (p) => { semua += halaman.teksSemua(); maju(p); };
  mainSampaiSelesai(halaman, 0);
  assert.match(semua, /Lapangan basket/);
  assert.match(semua, /Pesan lapangan/);
  assert.match(halaman.teksSemua(), /Ini keputusan untuk aplikasi Anda/);
  assert.doesNotMatch(semua.replaceAll('papan nama toko yang tutup', ''), /\btoko\b|pembeli|penjual/i);
});
test('toko yang sudah punya toko.json tidak perlu menulis aplikasi.json', (t) => {
  const folder = proyek(t, {
    nama: 'Toko Benang', warna: '#27408b', produk: { nama: 'Kemeja Linen', harga: 150000, gambar: 'baju' },
    produkLain: [{ nama: 'Kaos Polos', harga: 75000, gambar: 'baju' }, { nama: 'Kemeja Flanel', harga: 185000, gambar: 'baju' }],
  }, 'toko.json');
  assert.equal(skrip('siapkan.mjs', folder, 'data').kode, 0);
  assert.match(readFileSync(join(folder, 'play/data/model.js'), 'utf8'), /Kemeja Linen/);
  assert.ok(existsSync(join(folder, 'play/peta.html')));
});
test('--hanya memilih kejadian, dan menambahnya tidak menghapus yang lama', (t) => {
  const folder = proyek(t, DASAR);
  assert.match(skrip('siapkan.mjs', folder, 'data', '--hanya', 'cepat-cari').keluaran, /1 kejadian/);
  assert.match(skrip('siapkan.mjs', folder, 'data').keluaran, /7 kejadian/);
  assert.equal(skrip('siapkan.mjs', proyek(t, DASAR), 'data', '--hanya', 'tidak-ada').kode, 1);
});
test('aplikasi.json yang kurang atau keliru ditolak dengan penjelasan', (t) => {
  assert.match(skrip('siapkan.mjs', proyek(t), 'data').keluaran, /aplikasi\.json belum ada/);
  const salah = { nama: '', warna: '#ffff00', jenis: 'pabrik', kata: { satu: '<b>x</b>', entah: 'x' } };
  const { kode, keluaran } = skrip('siapkan.mjs', proyek(t, salah), 'data');
  assert.equal(kode, 1);
  for (const pola of [/nama aplikasi harus diisi/, /terlalu terang/, /jenis harus salah satu/, /kata\.satu harus tulisan pendek/, /kata\.entah tidak dikenal/]) assert.match(keluaran, pola);
});
test('aturan query di proyek pengguna sama dengan di ketiga contoh', () => {
  const aturan = baca('skills/play-first/assets/proyek/query.md');
  for (const nama of ['skills/play-first/assets/proyek', 'contoh/toko-baju-lengkap', 'contoh/toko-kue', 'contoh/jadwal-servis']) assert.ok(baca(`${nama}/CLAUDE.md`).includes(aturan), nama);
});
test('contoh jadwal servis memakai kejadian yang terbaru dan keputusannya lengkap', (t) => {
  const { kode, keluaran } = skrip('check-play.mjs', jalur('contoh/jadwal-servis'), 'data');
  assert.equal(kode, 0, keluaran);
  const folder = proyek(t, JSON.parse(baca('contoh/jadwal-servis/play/aplikasi.json')));
  skrip('siapkan.mjs', folder, 'data');
  for (const nama of ['index.html', 'model.js']) assert.equal(baca(`contoh/jadwal-servis/play/data/${nama}`), readFileSync(join(folder, 'play/data', nama), 'utf8'), nama);
});
