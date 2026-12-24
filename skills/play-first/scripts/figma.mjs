// Jembatan antara rancangan/tokens.json dan Figma. Tidak memakai internet dan tidak pernah mengubah tokens.json.
// Pakai: node figma.mjs <folder proyek> kirim
//        node figma.mjs <folder proyek> banding <file ekspor dari Figma atau FigCraft>
//
// kirim   = memeriksa tokens.json, lalu menulis rancangan/figma/variabel.json untuk impor bawaan Figma.
// banding = memperlihatkan apa yang berubah di Figma, supaya pengguna memutuskan mana yang dibawa pulang.
// Kode keluar 0 = siap atau sama, 1 = ada yang salah, 2 = ada perbedaan.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { bandingkan, cekBentukToken, daftarToken, untukFigma } from './token.mjs';

class Salah extends Error {}
function bacaJson(lokasi, nama) {
  if (!existsSync(lokasi)) throw new Salah(`${nama} belum ada`);
  try {
    return JSON.parse(readFileSync(lokasi, 'utf8'));
  } catch (error) {
    throw new Salah(`${nama} tidak bisa dibaca: ${error.message}`);
  }
}

function utama([folder, perintah, berkas]) {
  if (!folder || !['kirim', 'banding'].includes(perintah) || (perintah === 'banding' && !berkas)) {
    throw new Salah('Pakai: node figma.mjs <folder proyek> kirim\n       node figma.mjs <folder proyek> banding <file ekspor>');
  }
  const token = bacaJson(join(folder, 'rancangan', 'tokens.json'), 'rancangan/tokens.json');
  const masalah = cekBentukToken(token);
  if (masalah.length) throw new Salah(`Perbaiki dulu:\n- ${masalah.join('\n- ')}`);
  if (perintah === 'kirim') {
    mkdirSync(join(folder, 'rancangan', 'figma'), { recursive: true });
    writeFileSync(join(folder, 'rancangan', 'figma', 'variabel.json'), `${JSON.stringify(untukFigma(token), null, 2)}\n`);
    return { kode: 0, laporan: [`rancangan/figma/variabel.json siap diimpor ke Figma (${daftarToken(token).length} nilai).`, 'Untuk FigCraft, pakai rancangan/tokens.json langsung.'] };
  }
  const ekspor = bacaJson(berkas, berkas);
  if (!daftarToken(ekspor).length) throw new Salah(`${berkas} tidak berisi nilai desain. Pastikan formatnya DTCG JSON`);
  const { berubah, hilang, baru } = bandingkan(token, ekspor);
  const laporan = [
    ...berubah.map((x) => `BERUBAH ${x.nama}: ${x.dari} di rancangan, ${x.menjadi} di Figma`),
    ...hilang.map((x) => `HILANG ${x}: ada di rancangan, tidak ada di Figma`),
    ...baru.map((x) => `BARU ${x}: hanya ada di Figma`),
  ];
  if (!laporan.length) return { kode: 0, laporan: ['SAMA: Figma dan rancangan/tokens.json cocok'] };
  return { kode: 2, laporan: [...laporan, `BEDA: ${laporan.length} hal. tokens.json belum diubah`] };
}

try {
  const { kode, laporan } = utama(process.argv.slice(2));
  console.log(laporan.join('\n'));
  process.exitCode = kode;
} catch (error) {
  if (!(error instanceof Salah)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
