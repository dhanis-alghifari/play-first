// Tes melanjutkan proyek: satu langkah berikutnya, bukti sebelum siap, dan pesan error yang mudah dipahami.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { jelaskanGalat, nodeLama } from '../skills/play-first/scripts/galat.mjs';
import { bacaLangkah, belumTerbukti, cekLangkah } from '../skills/play-first/scripts/lanjut.mjs';
import { Salah } from '../skills/play-first/scripts/model.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const LANGKAH = 'rancangan/langkah.md';
const KEPALA = '| Langkah | Kebutuhan | Cara mencoba | Keadaan | Kata pengguna |\n|---|---|---|---|---|\n';
const SPEC = '- FR-1: Melihat jam\n- FR-2: Memesan jam\n- NFR-1: Cepat\n';
const baris = (nama, fr, keadaan = 'belum', kata = '-') => `| ${nama} | ${fr} | Tekan ${nama} | ${keadaan} | ${kata} |\n`;
function skrip(nama, ...isi) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [jalur(`skills/play-first/scripts/${nama}`), ...isi], { encoding: 'utf8' });
  return { kode: status, keluaran: `${stdout}${stderr}` };
}
const lanjut = (folder, ...isi) => skrip('lanjut.mjs', folder, ...isi);
const untukPengguna = (teks) => teks.split('--- hanya untuk Claude')[0];
function kosong(t) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}
function membangun(t, langkah) {
  const folder = kosong(t);
  mkdirSync(join(folder, 'rancangan'));
  writeFileSync(join(folder, 'SPEC.md'), SPEC);
  writeFileSync(join(folder, LANGKAH), `# Langkah\n\n${KEPALA}${langkah}\nCatatan di bawah tabel.\n`);
  return folder;
}
const hasil = (folder, status) => writeFileSync(join(folder, 'rancangan/hasil-uji.md'), Object.entries(status).flatMap(([k, s]) => ['positif', 'negatif', 'batas'].map((j) => `| ${k} ${j} | Harus begini | ${s} |`)).join('\n'));

test('setiap keadaan proyek punya tepat satu langkah berikutnya', (t) => {
  const folder = kosong(t);
  const satu = (pola) => {
    const { kode, keluaran } = lanjut(folder);
    assert.equal(kode, 0, keluaran);
    assert.equal(untukPengguna(keluaran).match(/Berikutnya:/g).length, 1, keluaran);
    assert.match(untukPengguna(keluaran), pola);
    assert.doesNotMatch(untukPengguna(keluaran), /DITOLAK|\.mjs|references\//, 'istilah untuk Claude tidak boleh terlihat pengguna');
  };
  satu(/Belum ada rancangan.*\n\nBerikutnya: ceritakan aplikasi/);
  cpSync(jalur('contoh/jadwal-servis'), folder, { recursive: true });
  const spec = readFileSync(join(folder, 'SPEC.md'), 'utf8');
  rmSync(join(folder, 'SPEC.md'));
  satu(/Servis Sejuk\n.*menunggu keputusanmu[\s\S]*buka play\/cepat\/index\.html/);
  writeFileSync(join(folder, 'SPEC.md'), spec);
  satu(/Rancangannya selesai\. Aplikasinya belum mulai[\s\S]*bilang "bangun"/);
  rmSync(join(folder, 'rancangan/backend.md'));
  satu(/Rancangannya sedang dilengkapi/);
});
test('satu langkah dibuat, terbukti, dicoba, baru lanjut', (t) => {
  const folder = membangun(t, baris('Melihat jam', '-') + baris('Memesan', 'FR-1, FR-2'));
  assert.match(lanjut(folder).keluaran, /Sudah jadi: 0 dari 2[\s\S]*· Melihat jam\n· Memesan\n\nBerikutnya: "Melihat jam"\. Bilang "lanjut"/);
  assert.match(lanjut(folder, 'catat', '2', 'dikerjakan').keluaran, /Selesaikan "Melihat jam" dulu/);
  assert.match(lanjut(folder, 'catat', '1', 'siap').keluaran, /belum dikerjakan/);
  assert.equal(lanjut(folder, 'catat', '1', 'dikerjakan').kode, 0);
  assert.match(lanjut(folder, 'catat', '1', 'selesai', 'bagus').keluaran, /harus siap dan dicoba pengguna dulu/);
  assert.match(lanjut(folder, 'catat', '1', 'siap').keluaran, /▶ Melihat jam \(siap kamu coba\)[\s\S]*Berikutnya: Tekan Melihat jam\. Lalu ceritakan/);
  assert.match(lanjut(folder, 'catat', '1', 'selesai').keluaran, /kata pengguna/);
  assert.match(lanjut(folder, 'catat', '1', 'selesai', 'sudah | jamnya kelihatan').keluaran, /Sudah jadi: 1 dari 2[\s\S]*✓ Melihat jam/);
  const teks = readFileSync(join(folder, LANGKAH), 'utf8');
  assert.match(teks, /\| Melihat jam \| - \| Tekan Melihat jam \| selesai \| sudah \/ jamnya kelihatan \|\n\| Memesan \|/);
  assert.match(teks, /Catatan di bawah tabel\.\n$/);

  lanjut(folder, 'catat', '2', 'dikerjakan');
  assert.match(lanjut(folder, 'catat', '2', 'siap').keluaran, /Yang belum LULUS:\n- FR-1 positif BELUM DIUJI/);
  hasil(folder, { 'FR-1': 'LULUS', 'FR-2': 'BARU SEBAGIAN' });
  assert.match(lanjut(folder, 'catat', '2', 'siap').keluaran, /FR-2 positif BARU SEBAGIAN/);
  hasil(folder, { 'FR-1': 'LULUS', 'FR-2': 'LULUS' });
  assert.equal(lanjut(folder, 'catat', '2', 'siap').kode, 0);
  assert.match(lanjut(folder, 'catat', '2', 'dikerjakan').keluaran, /sedang dibuat/, 'yang terasa aneh bisa dikerjakan lagi');
  lanjut(folder, 'catat', '2', 'siap');
  assert.match(lanjut(folder, 'catat', '2', 'selesai', 'bisa').keluaran, /Semua yang direncanakan sudah jadi/);
});
test('langkah lama yang rusak didahulukan', (t) => {
  const folder = membangun(t, baris('Melihat', 'FR-1', 'selesai', 'oke') + baris('Memesan', 'FR-2'));
  hasil(folder, { 'FR-1': 'GAGAL' });
  const { kode, keluaran } = lanjut(folder);
  assert.equal(kode, 1);
  assert.match(untukPengguna(keluaran), /! Melihat \(perlu diperbaiki\)[\s\S]*Berikutnya: Claude memperbaiki dulu "Melihat"/);
});
test('daftar langkah harus kecil, lengkap, dan jujur', () => {
  const cek = (isi, spec = SPEC) => cekLangkah(bacaLangkah(KEPALA + isi), spec).join('\n');
  assert.equal(cek(baris('A', 'FR-1') + baris('B', 'FR-2, NFR-1')), '');
  assert.match(cek(baris('A', 'FR-1')), /belum masuk langkah mana pun: FR-2/);
  assert.match(cek(baris('A', 'FR-1, FR-2') + baris('B', 'FR-2')), /FR-2 ada di dua langkah/);
  assert.match(cek(baris('A', 'FR-1, FR-2, FR-9')), /tidak ada di SPEC\.md: FR-9/);
  assert.match(cek(baris('A', 'FR-1, FR-2, FR-3, FR-4')), /terlalu besar/);
  assert.match(cek(baris('A', 'FR-1, FR-2', 'selesai')), /belum ada kata pengguna/);
  assert.match(cek(baris('A', 'FR-1', 'siap') + baris('B', 'FR-2', 'dikerjakan')), /hanya satu langkah yang boleh terbuka/);
  assert.match(cek(''), /belum berisi tabel/);
  assert.deepEqual(belumTerbukti({ kebutuhan: ['FR-1'] }, readFileSync(jalur('contoh/toko-kue/rancangan/hasil-uji.md'), 'utf8')), []);
});
test('pesan error menyebut apa yang terjadi dan apa yang harus dilakukan', () => {
  const galat = (isi) => jelaskanGalat(Object.assign(new Error('mentah'), isi)).split('\n');
  assert.match(galat({ code: 'ENOENT', path: '/x' })[0], /tidak ditemukan: \/x/);
  assert.match(galat({ code: 'EPERM', path: '/x' })[1], /Pindahkan proyeknya/);
  assert.match(galat({ code: 'ENOSPC' })[1], /Kosongkan/);
  assert.match(galat({})[1], /Coba sekali lagi.*laporkan/);
  for (const code of ['ENOENT', 'EACCES', 'ENOSPC', undefined]) assert.match(galat({ code }).at(-1), /^Rincian teknis: mentah/, 'rinciannya paling bawah');
  assert.equal(jelaskanGalat(new Salah('sudah jelas')), 'sudah jelas');
  assert.match(nodeLama('18.19.0'), /terlalu lama[\s\S]*nodejs\.org/);
  assert.match(nodeLama('22.19.0'), /terlalu lama/);
  assert.equal(nodeLama('22.20.0'), null);
  assert.equal(nodeLama('24.0.0'), null);
});
test('setiap skrip yang dijalankan langsung menjawab folder yang salah tanpa jejak teknis', () => {
  for (const nama of ['siapkan.mjs', 'gaya.mjs', 'figma.mjs', 'query.mjs', 'susunan.mjs', 'lanjut.mjs', 'hasil-uji.mjs']) {
    const { kode, keluaran } = skrip(nama, '/tidak/ada', 'cek');
    assert.equal(kode, 1, nama);
    assert.match(keluaran, /Folder proyek ini tidak ada: \/tidak\/ada/, nama);
    assert.doesNotMatch(keluaran, /\n\s+at /, nama);
  }
  for (const nama of ['check-play.mjs', 'check-rancangan.mjs']) {
    const { kode, keluaran } = skrip(nama, '/tidak/ada', 'x');
    assert.equal(kode, 1, nama);
    assert.doesNotMatch(keluaran, /\n\s+at /, nama);
  }
});
test('skrip tetap berjalan kalau skill dipasang lewat tautan folder', (t) => {
  const tautan = join(kosong(t), 'skill');
  symlinkSync(jalur('skills/play-first'), tautan);
  for (const nama of ['siapkan.mjs', 'gaya.mjs', 'figma.mjs', 'query.mjs', 'susunan.mjs', 'lanjut.mjs', 'hasil-uji.mjs']) {
    const { stdout, stderr } = spawnSync(process.execPath, [join(tautan, 'scripts', nama)], { encoding: 'utf8' });
    assert.match(`${stdout}${stderr}`, /Pakai: node/, `${nama} diam saja`);
  }
});
test('aturan langkah dan pesan sama di semua proyek', () => {
  const bagian = (nama, judul) => readFileSync(jalur(`${nama}/CLAUDE.md`), 'utf8').split(/^## /m).find((b) => b.startsWith(judul));
  for (const judul of ['Satu langkah setiap kali', 'Pesan yang mudah dipahami']) {
    const asli = bagian('skills/play-first/assets/proyek', judul);
    assert.ok(asli, judul);
    for (const c of ['toko-baju-lengkap', 'toko-kue', 'jadwal-servis']) assert.equal(bagian(`contoh/${c}`, judul), asli, `${c}: ${judul}`);
  }
  assert.ok(existsSync(jalur('skills/play-first/references/langkah.md')));
});
