// Menyambungkan rancangan/tokens.json ke aplikasi jadi, lalu menjaga supaya keduanya tidak berpisah.
// Pakai: node gaya.mjs <folder proyek> tulis <file css>
//        node gaya.mjs <folder proyek> cek <folder tampilan>
//
// tulis = membuat file CSS berisi semua nilai design system sebagai variabel. File itu tidak diubah dengan tangan.
// cek   = menolak file yang ketinggalan, warna dan ukuran di luar design system, nama yang salah ketik, dan warna yang sulit dibaca.
// Yang dibaca adalah kodenya. Rupa akhirnya tetap harus dilihat di browser.
// Kode keluar 0 = cocok, 1 = ada yang perlu diperbaiki.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { cekBentukToken, cekKontras, daftarToken, pasanganKontras } from './token.mjs';

class Salah extends Error {}
const TANDA = 'Dibuat dari rancangan/tokens.json oleh gaya.mjs';
const GRUP = { color: 'warna', font: 'huruf', spacing: 'jarak', radius: 'sudut' };

function bacaToken(folder) {
  const lokasi = join(folder, 'rancangan', 'tokens.json');
  if (!existsSync(lokasi)) throw new Salah('rancangan/tokens.json belum ada');
  try { return JSON.parse(readFileSync(lokasi, 'utf8')); } catch (error) { throw new Salah(`rancangan/tokens.json tidak bisa dibaca: ${error.message}`); }
}

// ---------- Menulis variabel ----------
const ambil = (token, nama) => nama.split('.').reduce((t, n) => t?.[n], token);
const namaCss = (nama) => { const [grup, ...sisa] = nama.split('.'); return `--${[GRUP[grup] ?? grup, ...sisa].join('-')}`; };
const kutip = (huruf) => (/^[a-z-]+$/i.test(huruf) ? huruf : `"${huruf.replaceAll('"', '')}"`);
function nilaiCss(token, { nama, jenis, nilai }) {
  const rujukan = typeof nilai === 'string' && /^\{(.+)\}$/.exec(nilai);
  if (rujukan) return `var(${namaCss(rujukan[1])})`;
  if (jenis === 'fontFamily') return [nilai, ...(ambil(token, nama).$extensions?.['play-first.cadangan'] ?? [])].map(kutip).join(', ');
  // Ukuran huruf memakai rem, supaya ikut membesar kalau pemilik HP memilih huruf besar.
  if (jenis === 'dimension' && nama.startsWith('font.')) return `${parseFloat(nilai) / 16}rem`;
  return typeof nilai === 'string' && nilai.startsWith('#') ? nilai.toLowerCase() : String(nilai);
}
function tulisCss(token) {
  const daftar = daftarToken(token);
  const baris = daftar.map((t) => `  ${namaCss(t.nama)}: ${nilaiCss(token, t)};${t.keterangan ? ` /* ${t.keterangan.replaceAll('*/', '')} */` : ''}`);
  return `/* ${TANDA}. Jangan diubah di sini. Ubah tokens.json, lalu jalankan gaya.mjs tulis. */\n:root {\n${baris.join('\n')}\n}\n`;
}

// ---------- Memeriksa kode ----------
const LEWATI = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'coverage']);
function* file(folder) {
  for (const isi of readdirSync(folder, { withFileTypes: true })) {
    if (isi.isSymbolicLink() || LEWATI.has(isi.name)) continue;
    const lokasi = join(folder, isi.name);
    if (isi.isDirectory()) yield* file(lokasi);
    else if (/\.(?:s?css|[jt]sx?|m[jt]s|html|vue|svelte)$/.test(isi.name)) yield lokasi;
  }
}
const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
const FUNGSI_WARNA = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([^)]*\)/gi;
const NAMA_WARNA = /(?<![\w-])(?:white|black|red|green|blue|yellow|orange|purple|pink|brown|gr[ae]y|silver|gold|navy|teal|maroon|olive|lime|aqua|cyan|magenta|fuchsia|crimson|tomato|coral|salmon|beige|ivory|(?:dark|light)(?:gr[ae]y|blue|green|red))(?![\w-])/gi;
const PUNYA_WARNA = /color|background|border|outline|shadow|fill|stroke/;
const ANGKA = /(?<![\w.-])-?(\d*\.?\d+)(px|rem|em|pt)\b/g;
const kosongkan = (teks, pola) => teks.replace(pola, (x) => x.replace(/[^\n]/g, ' '));
const piksel = (angka, satuan) => Number(angka) * ({ px: 1, pt: 4 / 3 }[satuan] ?? 16);

// Nilai terdekat disebutkan, supaya yang memperbaiki tidak perlu menebak namanya.
const rgb = (hex) => { const h = hex.length < 6 ? [...hex.slice(1, 4)].map((x) => x + x).join('') : hex.slice(1, 7); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
function saranWarna(daftar, hex) {
  if (!hex.startsWith('#')) return '';
  const [r, g, b] = rgb(hex);
  const jauh = (t) => { const [x, y, z] = rgb(t.nilai); return (r - x) ** 2 + (g - y) ** 2 + (b - z) ** 2; };
  const dekat = daftar.filter((t) => t.jenis === 'color' && /^#[0-9a-f]{6}$/i.test(t.nilai)).sort((x, y) => jauh(x) - jauh(y))[0];
  return dekat ? `. Yang paling dekat: var(${namaCss(dekat.nama)})` : '';
}
function saranUkuran(daftar, grup, px) {
  const dekat = daftar.filter((t) => t.jenis === 'dimension' && t.nama.startsWith(`${grup}.`)).sort((x, y) => Math.abs(parseFloat(x.nilai) - px) - Math.abs(parseFloat(y.nilai) - px))[0];
  return dekat ? `. Yang paling dekat: var(${namaCss(dekat.nama)})` : '';
}

function* cekCss(css, daftar) {
  for (const cocok of css.matchAll(/(?<![\w-])(-{0,2}[a-z][\w-]*)\s*:\s*([^;{}]+)(?=[;}])/gi)) {
    const [semua, sifat, isi] = cocok;
    const di = cocok.index + semua.length - isi.length;
    const nilai = kosongkan(isi, /url\([^)]*\)|"[^"]*"|'[^']*'/g);
    if (PUNYA_WARNA.test(sifat) || sifat.startsWith('--')) {
      for (const pola of [HEX, FUNGSI_WARNA, NAMA_WARNA]) {
        for (const w of kosongkan(nilai, /var\(\s*--[\w-]+/g).matchAll(pola)) yield [di + w.index, `warna ${w[0]} di luar design system${saranWarna(daftar, w[0])}`];
      }
    }
    const ukuran = (grup, sebutan, abaikan = () => false) => [...nilai.matchAll(ANGKA)].map((u) => ({ u, px: piksel(u[1], u[2]) })).filter(({ px }) => px && !abaikan(px))
      .map(({ u, px }) => [di + u.index, `${sebutan} ${u[0]} di luar design system${saranUkuran(daftar, grup, px)}`]);
    if (sifat === 'font-size' || sifat === 'font') yield* ukuran('font', 'ukuran huruf');
    if (/^border-(?:[a-z]+-)*radius$/.test(sifat)) yield* ukuran('radius', 'sudut');
    // Geseran kecil di bawah 8 piksel dibiarkan. Yang dijaga adalah jarak yang terlihat.
    if (/^(?:padding|margin|gap|row-gap|column-gap)(?:-[a-z]+)*$/.test(sifat)) yield* ukuran('spacing', 'jarak', (px) => px < 8);
  }
}
function periksa(folder, tampilan, token) {
  const daftar = daftarToken(token);
  const punya = new Set(daftar.filter((t) => t.jenis === 'color').map((t) => String(t.nilai).toLowerCase()));
  const semua = [...file(tampilan)].map((lokasi) => ({ nama: relative(folder, lokasi), teks: readFileSync(lokasi, 'utf8') }));
  const masalah = [];
  const pengecualian = [];
  const buatan = semua.filter((f) => f.teks.includes(TANDA));
  if (!buatan.length) masalah.push(`Variabel design system belum ada di ${relative(folder, tampilan) || tampilan}. Jalankan gaya.mjs tulis`);
  for (const f of buatan) if (f.teks !== tulisCss(token)) masalah.push(`${f.nama} tidak sama dengan tokens.json. Jalankan gaya.mjs tulis`);
  const dikenal = new Set([...daftar.map((t) => namaCss(t.nama)), ...semua.flatMap((f) => [...f.teks.matchAll(/(--[\w-]+)['"]?\s*[:,]/g)].map((x) => x[1]))]);
  for (const f of semua.filter((x) => !buatan.includes(x))) {
    const baris = f.teks.split('\n');
    const temuan = [];
    const bersih = kosongkan(f.teks, /\/\*[\s\S]*?\*\//g);
    if (/css$/.test(f.nama)) temuan.push(...cekCss(bersih, daftar));
    else {
      const kode = kosongkan(bersih, /(?<=^|\s)\/\/.*$/gm);
      for (const w of kode.matchAll(/(?<=["'`:[\s,])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})(?=["'`;\])\s,])/gi)) {
        // "#fab" bisa juga berarti nama bagian halaman, bukan warna.
        if (/(?:querySelector(?:All)?|closest|matches|locator|\$)\(\s*["'`]$|href=["'`{]*$/.test(kode.slice(Math.max(0, w.index - 30), w.index))) continue;
        // HTML dan file yang tidak bisa membaca variabel, seperti warna bilah browser, boleh menulis nilainya asal sama.
        if (!punya.has(w[0].toLowerCase())) temuan.push([w.index, `warna ${w[0]} di luar design system${saranWarna(daftar, w[0])}`]);
      }
    }
    for (const v of bersih.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) if (!dikenal.has(v[1])) temuan.push([v.index, `${v[1]} tidak ada di design system. Salah ketik?`]);
    for (const [letak, pesan] of temuan.sort((a, b) => a[0] - b[0])) {
      const nomor = f.teks.slice(0, letak).split('\n').length;
      const alasan = /di luar design system:\s*(\S.*?)\s*(?:\*\/|-->|$)/.exec(baris[nomor - 1])?.[1];
      if (alasan) pengecualian.push(`BOLEH ${f.nama}:${nomor} ${alasan}`); else masalah.push(`${f.nama}:${nomor} ${pesan}`);
    }
  }
  return { masalah, pengecualian, jumlah: semua.length - buatan.length };
}

function utama([folder, perintah, tujuan]) {
  if (!folder || !['tulis', 'cek'].includes(perintah) || !tujuan) throw new Salah('Pakai: node gaya.mjs <folder proyek> tulis <file css>\n       node gaya.mjs <folder proyek> cek <folder tampilan>');
  const token = bacaToken(folder);
  const bentuk = [...cekBentukToken(token), ...cekKontras(token)];
  if (perintah === 'tulis') {
    if (bentuk.length) throw new Salah(`Perbaiki dulu:\n- ${bentuk.join('\n- ')}`);
    if (!tujuan.endsWith('.css')) throw new Salah('Nama filenya harus berakhir dengan .css');
    if (existsSync(tujuan) && !readFileSync(tujuan, 'utf8').includes(TANDA)) throw new Salah(`${tujuan} sudah ada dan bukan buatan gaya.mjs. Pilih nama lain, supaya isinya tidak hilang`);
    mkdirSync(dirname(tujuan), { recursive: true });
    writeFileSync(tujuan, tulisCss(token));
    return { kode: 0, laporan: [`${tujuan} berisi ${daftarToken(token).length} nilai design system.`] };
  }
  if (!existsSync(tujuan)) throw new Salah(`${tujuan} belum ada`);
  const { masalah, pengecualian, jumlah } = periksa(folder, tujuan, token);
  const semua = [...bentuk, ...masalah];
  if (semua.length) return { kode: 1, laporan: [...semua.map((m) => `DITOLAK ${m}`), ...pengecualian, `DITOLAK: ${semua.length} hal perlu diperbaiki`] };
  return { kode: 0, laporan: [...pengecualian, `COCOK: ${jumlah} file hanya memakai design system, dan ${pasanganKontras(token).length} pasangan warna mudah dibaca`] };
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
