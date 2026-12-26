// Pengecek kejadian play-first.
// Pakai: node check-play.mjs <folder proyek> [tahap]
// Tanpa tahap yang diperiksa adalah play/model.js. Dengan tahap, misalnya backend,
// yang diperiksa adalah play/backend/model.js.
//
// Setiap kejadian di model.js dijalankan dua kali: tanpa aturan harus gagal,
// dengan aturan harus berhasil, untuk semua pilihannya. Keputusannya harus tercatat
// di SPEC.md. Kalau ada belanjaNormal, belanja itu harus berhasil.
// Kode keluar 0 = DITERIMA, 1 = DITOLAK.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { folderTahap } from './tahap.mjs';
import { jelaskanGalat } from './galat.mjs';

// model.js adalah skrip biasa (bukan modul), jadi dijalankan seperti di browser.
function muatKejadian(folder, tahap) {
  const lokasi = join(folder, folderTahap(tahap), 'model.js');
  vm.runInThisContext(readFileSync(lokasi, 'utf8'), { filename: lokasi });
  const daftar = globalThis.PlayModel?.kejadian;
  if (!Array.isArray(daftar)) {
    throw new Error('globalThis.PlayModel.kejadian harus berupa daftar');
  }
  return { daftar, belanjaNormal: globalThis.PlayModel.belanjaNormal };
}

function bacaSpec(folder) {
  try {
    return readFileSync(join(folder, 'SPEC.md'), 'utf8');
  } catch (error) {
    // Tanpa SPEC.md, berarti belum ada keputusan yang tercatat.
    if (error.code === 'ENOENT') return '';
    throw error;
  }
}

// Baris keputusan: "- <id>: dipilih pengguna", "ikut saran", atau "aturan wajib".
// ID dicocokkan utuh, supaya "stok" tidak dianggap tercatat lewat "stok-promo".
function idTercatat(spec) {
  const pola = /^[-*]\s+([^\s:]+):\s*(?:dipilih pengguna|ikut saran|aturan wajib|chosen by the user|recommendation used|mandatory rule)(?!\w)/gim;
  return new Set([...spec.matchAll(pola)].map((cocok) => cocok[1]));
}

// Layar dan catatan dipanggil di setiap langkah supaya error-nya ketahuan di sini,
// bukan saat pengguna sedang bermain.
function cobaTampilan(kejadian, kondisi) {
  for (const orang of new Set(kejadian.aksi.map((aksi) => aksi.oleh))) {
    kejadian.layar?.(structuredClone(kondisi), orang);
  }
  kejadian.catatan?.(structuredClone(kondisi));
}

// Kondisi dan aksi disalin supaya putaran pertama tidak memengaruhi putaran kedua.
function mainkan(kejadian, aturanAktif, pilihan) {
  const kondisi = structuredClone(kejadian.awal);
  cobaTampilan(kejadian, kondisi);
  for (const aksi of structuredClone(kejadian.aksi)) {
    kejadian.jalankan(kondisi, aksi, aturanAktif, pilihan);
    cobaTampilan(kejadian, kondisi);
  }
  const hasil = kejadian.hasilWajib(kondisi);
  if (typeof hasil !== 'boolean') {
    throw new Error('hasilWajib harus mengembalikan true atau false');
  }
  return hasil;
}

function periksaKejadian(kejadian, tercatat) {
  const masalah = [];
  // Error bukan bukti bahwa aturan diperlukan, jadi alasannya dibedakan.
  try {
    if (mainkan(kejadian, false)) {
      masalah.push('sudah berhasil tanpa aturan, jadi tidak membuktikan apa-apa');
    }
    const pilihan = kejadian.pilihan?.length ? kejadian.pilihan.map((p) => p.id) : [undefined];
    for (const id of pilihan) {
      if (!mainkan(kejadian, true, id)) {
        masalah.push(`masih gagal dengan aturan${id ? ` (pilihan ${id})` : ''}`);
      }
    }
  } catch (error) {
    masalah.push(`error saat dijalankan: ${error?.message ?? error}`);
  }
  if (!tercatat.has(kejadian.id)) masalah.push('keputusan tidak tercatat di SPEC.md');
  return masalah;
}

function periksaBelanja(belanja) {
  try {
    return mainkan(belanja, false) ? [] : ['DITOLAK: belanja normal belum berhasil'];
  } catch (error) {
    return [`DITOLAK: belanja normal error saat dijalankan: ${error?.message ?? error}`];
  }
}

function periksa(folder, tahap) {
  const { daftar, belanjaNormal } = muatKejadian(folder, tahap);
  if (daftar.length === 0) return ['DITOLAK: tidak ada kejadian'];

  const tercatat = idTercatat(bacaSpec(folder));
  const sudahAda = new Set();
  const penolakan = belanjaNormal ? periksaBelanja(belanjaNormal) : [];
  daftar.forEach((kejadian, urutan) => {
    const id = kejadian?.id;
    if (typeof id !== 'string' || !/^[^\s:]+$/.test(id)) {
      penolakan.push(`DITOLAK: kejadian ke-${urutan + 1} tidak punya ID yang benar (tanpa spasi atau titik dua)`);
      return;
    }
    const masalah = periksaKejadian(kejadian, tercatat);
    if (sudahAda.has(id)) masalah.push('ID dipakai lebih dari sekali');
    sudahAda.add(id);
    penolakan.push(...masalah.map((alasan) => `DITOLAK ${id}: ${alasan}`));
  });
  return penolakan.length > 0 ? penolakan : [`DITERIMA: ${daftar.length} kejadian`];
}

let laporan;
const [folder, tahap = 'database'] = process.argv.slice(2);
if (!folder) {
  laporan = ['DITOLAK: folder proyek belum disebut. Pakai: node check-play.mjs <folder proyek> [tahap]'];
} else {
  try {
    laporan = periksa(folder, tahap);
  } catch (error) {
    laporan = [`DITOLAK: proyek tidak bisa diperiksa. ${jelaskanGalat(error)}`];
  }
}
console.log(laporan.join('\n'));
process.exitCode = laporan[0].startsWith('DITERIMA') ? 0 : 1;
