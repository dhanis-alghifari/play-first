// Tes design system untuk aplikasi apa saja: permainannya, berkas awalnya, dan aturan untuk AI.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bukaHalaman, simpananBaru } from './bantuan/browser-kecil.mjs';
import { tokenAwal } from '../skills/play-first/scripts/gaya-awal.mjs';
import { cekBentukToken, cekKontras, pasanganKontras } from '../skills/play-first/scripts/token.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const baca = (...bagian) => readFileSync(join(...bagian), 'utf8');
const jalankan = (skrip, ...argumen) => {
  const hasil = spawnSync(process.execPath, [jalur(`skills/play-first/scripts/${skrip}.mjs`), ...argumen], { encoding: 'utf8', timeout: 30_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
};
const SERVIS = jalur('contoh/jadwal-servis');
const INDONESIA = /(^|[^\p{L}])(yang|dan|di|dari|untuk|tidak|belum|sudah|ini|kalau|anda|atau|tekan|halaman|layar|masuk|warna|tombol|pilih|dulu|semua|lebih|bisa)(?=[^\p{L}]|$)/iu;

function folderBaru(t, spec) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  if (spec !== undefined) writeFileSync(join(folder, 'SPEC.md'), spec);
  return folder;
}
const spec = (warna = '#17663f', lain = '- huruf: ikut saran. Bersih.\n- sudut: ikut saran. Lembut.\n- jarak: ikut saran. Lega.') => `# Uji\n\n## Keputusan\n- gaya-aplikasi: dipilih pengguna. Booking dan jadwal, namanya Servis Sejuk.\n- warna-utama: dipilih pengguna. Hijau daun (${warna}).\n${lain}\n`;

const buka = (simpanan = simpananBaru(), folder = SERVIS) => bukaHalaman(join(folder, 'play/gaya'), simpanan);
const salinan = (halaman) => halaman.kotakTeks().map((k) => k.value).find((v) => /^- warna-utama: /m.test(v));
function mainkan(halaman, pilih = 0, setiap = () => {}) {
  for (let langkah = 0; langkah < 60; langkah += 1) {
    setiap();
    if (salinan(halaman)) return salinan(halaman);
    // Kartu jenis aplikasi tidak punya tombol "ikut saran".
    halaman.maju(pilih === 'saran' && !halaman.semuaElemen().some((e) => e.punya('sela')) ? 0 : pilih);
  }
  throw new Error('Permainan tidak pernah selesai');
}

for (let jenis = 0; jenis < 6; jenis += 1) {
  test(`jenis aplikasi ke-${jenis + 1}: selesai dalam dua bahasa, dan hasilnya langsung menjadi design system`, (t) => {
    for (const bahasa of ['id', 'en']) {
      const halaman = buka();
      halaman.id[`bahasa-${bahasa}`].onclick();
      const nama = halaman.semuaElemen().find((e) => e.id === 'nama');
      nama.value = 'Cool Service';
      nama.oninput();
      halaman.maju(jenis);
      const hasil = mainkan(halaman, 1, () => { if (bahasa === 'en') assert.doesNotMatch(halaman.teksSemua(), INDONESIA); });
      const folder = folderBaru(t, `# Uji\n\n## Keputusan\n${hasil}\n`);
      const { kode, keluaran } = jalankan('gaya', folder, 'mulai');
      assert.equal(kode, 0, keluaran);
      const token = JSON.parse(baca(folder, 'rancangan/tokens.json'));
      assert.equal(token.color.utama.$value, '#17663f');
      assert.equal(token.font.utama.$value, 'Georgia');
      assert.equal(token.radius.tombol.$value, '12px');
      assert.equal(token.spacing.sedang.$value, '12px');
      assert.match(baca(folder, 'rancangan/design-system.md'), /^Seragam Cool Service \(/m);
    }
  });
}

test('satu permintaan ganti warna meninggalkan tiga layar, dan dengan design system semuanya ikut', () => {
  const halaman = buka();
  const hitung = (kelas) => halaman.semuaElemen().filter((e) => e.tag === 'figcaption' && e.punya(kelas)).length;
  halaman.maju(1);
  halaman.maju();
  assert.deepEqual([hitung('ikut'), hitung('tertinggal')], [1, 3]);
  halaman.maju();
  assert.deepEqual([hitung('ikut'), hitung('tertinggal')], [4, 0]);
  // Kembali mundur satu percobaan, bukan langsung ke halaman sebelumnya.
  halaman.id.kembali.onclick();
  assert.deepEqual([hitung('ikut'), hitung('tertinggal')], [1, 3]);
});

test('warna yang terlalu terang tidak bisa dipilih, juga dari warna sendiri', () => {
  const halaman = buka();
  halaman.maju(0); halaman.maju(); halaman.maju(); halaman.maju();
  assert.match(halaman.teks(), /Apa warna utamanya/);
  const kuning = halaman.semuaElemen().find((e) => e.punya('pilih') && /Kuning cerah/.test(e.textContent));
  assert.equal(kuning.disabled, true);
  const sendiri = halaman.semuaElemen().find((e) => e.id === 'warna-sendiri');
  const pakai = () => halaman.semuaElemen().find((e) => e.tag === 'button' && e.textContent === 'Pakai warna ini');
  sendiri.value = '#ffee88'; sendiri.oninput();
  assert.equal(pakai().disabled, true);
  sendiri.value = '#0B5394'; sendiri.oninput();
  pakai().onclick();
  assert.match(mainkan(halaman), /^- warna-utama: dipilih pengguna\. Warna sendiri \(#0b5394\)\.$/m);
});

test('kebiasaan yang keliru memperlihatkan akibatnya, dan belum bisa lanjut sebelum memilih yang tepat', () => {
  const halaman = buka();
  while (!/Anda butuh tombol Simpan/.test(halaman.teks())) halaman.maju(0);
  halaman.maju(0);
  assert.match(halaman.teks(), /Ini akibatnya.*yang satu tertinggal/);
  assert.equal(halaman.id.lanjut.hidden, true);
  halaman.maju(0);
  assert.match(halaman.teks(), /Tepat/);
  assert.equal(halaman.id.lanjut.hidden, false);
});

test('yang diserahkan ditandai ikut saran, dan halamannya bisa dilanjutkan setelah ditutup', () => {
  const simpanan = simpananBaru();
  const pertama = buka(simpanan);
  while (!/Hurufnya mau/.test(pertama.teks())) pertama.maju(/Mau membuat apa/.test(pertama.teks()) ? 0 : pertama.semuaElemen().some((e) => e.punya('sela')) ? 'saran' : 0);
  const kedua = buka(simpanan);
  assert.match(kedua.teks(), /Hurufnya mau/);
  const hasil = mainkan(kedua, 'saran');
  assert.match(hasil, /^- warna-utama: ikut saran\. Biru tua \(#27408b\)\.$/m);
  assert.doesNotMatch(hasil, /^- (?!gaya-aplikasi).*dipilih pengguna/m);
});

test('permainan bisa disiapkan di folder kosong, tanpa toko.json', (t) => {
  const folder = folderBaru(t);
  const { kode, keluaran } = jalankan('siapkan', folder, 'gaya');
  assert.equal(kode, 0, keluaran);
  assert.match(mainkan(buka(simpananBaru(), folder)), /gaya-kebiasaan: aturan wajib/);
});

test('mulai: warna apa pun yang cukup gelap menghasilkan kontras yang cukup di semua pasangan', () => {
  for (const warna of ['#27408b', '#17663f', '#8a2f2b', '#5b3a8c', '#1f2937', '#000000', '#767676', '#0070c9', '#b34700', '#cc0066']) {
    const { token, masalah } = tokenAwal(spec(warna));
    assert.equal(masalah, undefined, warna);
    assert.deepEqual([...cekBentukToken(token), ...cekKontras(token)], [], warna);
    assert.ok(pasanganKontras(token).length >= 17);
    assert.notEqual(token.color['utama-ditekan'].$value, warna, 'tombol harus berubah saat ditekan');
  }
});

test('mulai: warna terlalu terang atau belum dipilih ditolak dengan jalan keluarnya', (t) => {
  const terang = jalankan('gaya', folderBaru(t, spec('#f2c230')), 'mulai');
  assert.equal(terang.kode, 1);
  const usul = /cukup gelap: (#[0-9a-f]{6})/.exec(terang.keluaran)[1];
  assert.equal(tokenAwal(spec(usul)).masalah, undefined);
  for (const isi of ['# Uji\n', undefined]) {
    const folder = folderBaru(t, isi);
    const { kode, keluaran } = jalankan('gaya', folder, 'mulai');
    assert.equal(kode, 1);
    assert.match(keluaran, /belum berisi keputusan warna-utama/);
    assert.equal(existsSync(join(folder, 'rancangan')), false);
  }
});

test('mulai dan lembar tidak menimpa yang sudah disesuaikan pengguna', (t) => {
  const folder = folderBaru(t, spec());
  const tampilan = join(folder, 'tampilan');
  jalankan('gaya', folder, 'mulai');
  jalankan('gaya', folder, 'lembar', tampilan);
  for (const nama of ['rancangan/design-system.md', 'tampilan/komponen.css', 'tampilan/komponen.html']) writeFileSync(join(folder, nama), 'punya saya');
  const token = baca(folder, 'rancangan/tokens.json').replace('"#17663f"', '"#27408b"');
  writeFileSync(join(folder, 'rancangan/tokens.json'), token);
  assert.match(jalankan('gaya', folder, 'mulai').keluaran, /sudah ada, tidak diubah/);
  assert.equal(jalankan('gaya', folder, 'lembar', tampilan).kode, 0);
  for (const nama of ['rancangan/design-system.md', 'tampilan/komponen.css', 'tampilan/komponen.html']) assert.equal(baca(folder, nama), 'punya saya');
  assert.equal(baca(folder, 'rancangan/tokens.json'), token);
  assert.match(baca(tampilan, 'token.css'), /--warna-utama: #27408b/);
});

// Lembar contoh dan tabel Komponen harus bercerita hal yang sama.
function samaDenganTabel(folder) {
  const tabel = baca(folder, 'rancangan/design-system.md').split('\n').filter((b) => /^\| (?!Komponen|-)/.test(b)).map((b) => b.split('|').map((x) => x.trim())).map((k) => [k[1], k[3].split(', ')]);
  const lembar = baca(folder, 'tampilan/komponen.html').split('data-komponen="').slice(1).map((b) => [b.slice(0, b.indexOf('"')), [...b.matchAll(/data-keadaan="([^"]+)"/g)].map((x) => x[1])]);
  assert.deepEqual(lembar, tabel);
  return tabel.length;
}
test('lembar awal: tiga belas komponen, semua keadaannya ada, dan lolos pemeriksaan', (t) => {
  for (const lain of ['- huruf: ikut saran. Klasik.\n- sudut: ikut saran. Tegas.\n- jarak: ikut saran. Rapat.', '- huruf: chosen by the user. Friendly.\n- sudut: chosen by the user. Round.\n- jarak: recommendation used. More space.']) {
    const folder = folderBaru(t, spec('#5b3a8c', lain));
    jalankan('gaya', folder, 'mulai');
    jalankan('gaya', folder, 'lembar', join(folder, 'tampilan'));
    assert.equal(samaDenganTabel(folder), 13);
    const { kode, keluaran } = jalankan('gaya', folder, 'cek', join(folder, 'tampilan'));
    assert.equal(kode, 0, keluaran);
  }
});

test('hitung: memperlihatkan warna dan ukuran yang dipakai, tanpa mengubah file', (t) => {
  const folder = folderBaru(t);
  mkdirSync(join(folder, 'web'));
  const css = '/* #123456 */\n.a { color: #2F6FED; font-size: 14px; border-radius: 6px; }\n.b { background: #3070ee; font-size: 15px; }\n.c { color: #333; }\n';
  writeFileSync(join(folder, 'web/a.css'), css);
  writeFileSync(join(folder, 'web/a.jsx'), 'const x = <b className="bg-blue-500 p-4" style={{ color: "#333333" }} />;');
  const { kode, keluaran } = jalankan('gaya', folder, 'hitung', join(folder, 'web'));
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /Warna berbeda: 4, dan 2 di antaranya hampir sama/);
  assert.match(keluaran, /#333333 \(2 kali\)/);
  assert.match(keluaran, /Ukuran huruf berbeda: 2/);
  assert.match(keluaran, /Sudut berbeda: 1/);
  assert.equal(baca(folder, 'web/a.css'), css);
});

test('Tailwind: nama design system menjadi kelas, dan kelas bawaan ditolak', (t) => {
  const folder = folderBaru(t, spec());
  const web = join(folder, 'web');
  jalankan('gaya', folder, 'mulai');
  assert.equal(jalankan('gaya', folder, 'tulis', join(web, 'token.css'), '--tailwind').kode, 0);
  const css = baca(web, 'token.css');
  for (const baris of ['@theme {', '--color-*: initial;', '--color-utama: #17663f;', '--text-isi: 1rem;', '--spacing-sedang: 16px;', '--radius-tombol: 12px;', '--font-utama: system-ui']) assert.ok(css.includes(baris), baris);
  writeFileSync(join(web, 'a.jsx'), 'export default () => <button className="bg-utama text-tulisan-di-utama rounded-tombol px-besar max-w-md w-full">Simpan</button>;\n');
  assert.equal(jalankan('gaya', folder, 'cek', web).kode, 0);
  for (const kelas of ['bg-blue-500', 'hover:text-white', 'border-t-slate-200', 'text-[17px]', 'p-[13px]', 'rounded-[9px]']) {
    writeFileSync(join(web, 'b.jsx'), `export default () => <b className="font-bold ${kelas}">x</b>;\n`);
    const { kode, keluaran } = jalankan('gaya', folder, 'cek', web);
    assert.equal(kode, 1, kelas);
    assert.ok(keluaran.includes(kelas.split(':').at(-1)), keluaran);
  }
  rmSync(join(web, 'b.jsx'));
  // Ditulis ulang tanpa pilihannya tetap Tailwind, supaya kelasnya tidak tiba-tiba hilang.
  jalankan('gaya', folder, 'tulis', join(web, 'token.css'));
  assert.equal(baca(web, 'token.css'), css);
});

test('contoh servis: berkasnya terbaru, tabelnya sama dengan lembarnya, dan halamannya hanya memakai design system', (t) => {
  assert.equal(samaDenganTabel(SERVIS), 14);
  const { kode, keluaran } = jalankan('gaya', SERVIS, 'cek', join(SERVIS, 'tampilan'));
  assert.equal(kode, 0, keluaran);
  assert.deepEqual(JSON.parse(baca(SERVIS, 'rancangan/tokens.json')), tokenAwal(baca(SERVIS, 'SPEC.md')).token);
  const salin = folderBaru(t);
  cpSync(SERVIS, salin, { recursive: true });
  jalankan('siapkan', salin, 'gaya');
  for (const nama of ['play/gaya/index.html', 'play/bahasa.js']) assert.equal(baca(salin, nama), baca(SERVIS, nama), nama);
});

test('aturan untuk AI sama di semua proyek, dan perintah di panduan benar-benar ada', () => {
  const aturan = baca(jalur('skills/play-first/assets/proyek/tampilan.md'));
  for (const nama of ['skills/play-first/assets/proyek', 'contoh/toko-baju-lengkap', 'contoh/toko-kue', 'contoh/jadwal-servis']) assert.ok(baca(jalur(nama), 'CLAUDE.md').includes(aturan), nama);
  const panduan = baca(jalur('skills/play-first/references/design-system-umum.md'));
  const pakai = jalankan('gaya').keluaran;
  for (const [, perintah] of panduan.matchAll(/gaya\.mjs <folder proyek> (\w+)/g)) assert.ok(pakai.includes(`<folder proyek> ${perintah}`), perintah);
});
