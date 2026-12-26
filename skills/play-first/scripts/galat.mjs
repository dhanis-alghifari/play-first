// Menutup skrip dengan pesan yang bisa dipahami pemula: apa yang terjadi, lalu satu hal yang harus dilakukan.
// Rincian teknisnya tetap ada di baris terakhir, untuk AI atau untuk laporan masalah.

import { existsSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Salah } from './model.mjs';

const MINIMAL = [22, 20];
const LAPOR = 'https://github.com/dhanis-alghifari/play-first/issues';

export function nodeLama(versi = process.versions.node) {
  const [utama, kecil] = versi.split('.').map(Number);
  return utama < MINIMAL[0] || (utama === MINIMAL[0] && kecil < MINIMAL[1])
    ? `Node.js di komputer ini versi ${versi}, terlalu lama untuk play-first.\nPasang versi LTS terbaru dari https://nodejs.org, tutup terminalnya, lalu coba lagi.` : null;
}

const SEBAB = {
  ENOENT: (g) => [`File atau folder ini tidak ditemukan: ${g.path ?? 'tidak disebut namanya'}.`, 'Pastikan Claude Code dibuka di folder proyekmu, lalu coba lagi.'],
  EACCES: (g) => [`Komputer tidak mengizinkan play-first membuka ${g.path ?? 'sebuah file'}.`, 'Pindahkan proyeknya ke folder milikmu sendiri, misalnya Documents, lalu coba lagi.'],
  ENOSPC: () => ['Penyimpanan komputer ini penuh, jadi filenya tidak bisa disimpan.', 'Kosongkan sedikit ruang, lalu coba lagi.'],
  ENOTDIR: (g) => [`${g.path ?? 'Alamat itu'} ternyata file, bukan folder.`, 'Sebutkan folder proyeknya, lalu coba lagi.'],
};
SEBAB.EPERM = SEBAB.EACCES;
SEBAB.EROFS = SEBAB.EACCES;

export function jelaskanGalat(galat) {
  if (galat instanceof Salah) return galat.message;
  const [terjadi, lakukan] = SEBAB[galat?.code]?.(galat) ?? ['Skrip play-first berhenti karena hal yang belum dikenalnya.', `Coba sekali lagi. Kalau tetap terjadi, laporkan di ${LAPOR} dengan baris di bawah ini.`];
  const tempat = /\n\s+at .*?([\w-]+\.mjs:\d+)/.exec(galat?.stack ?? '')?.[1];
  return `${terjadi}\n${lakukan}\nRincian teknis: ${galat?.message ?? galat}${tempat ? ` (${tempat})` : ''}`;
}

// Skill sering dipasang lewat tautan folder, jadi alamat aslinya yang dibandingkan.
export const dijalankanLangsung = (alamat) => Boolean(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(alamat);

// Dipakai semua skrip yang dijalankan langsung. kerja mengembalikan { kode, laporan }.
export function jalankan(kerja) {
  const lama = nodeLama();
  if (lama) {
    console.error(lama);
    process.exitCode = 1;
    return;
  }
  try {
    const folder = process.argv[2];
    if (folder && !folder.startsWith('-') && !existsSync(folder)) throw new Salah(`Folder proyek ini tidak ada: ${folder}.\nPeriksa ejaannya, atau buka Claude Code di folder proyekmu.`);
    const { kode, laporan } = kerja(process.argv.slice(2));
    console.log(laporan.join('\n'));
    process.exitCode = kode;
  } catch (galat) {
    console.error(jelaskanGalat(galat));
    process.exitCode = galat instanceof Salah ? galat.kode : 1;
  }
}
