// Menyambungkan rancangan/tokens.json ke aplikasi jadi, lalu menjaga supaya keduanya tidak berpisah.
// Pakai: node gaya.mjs <folder proyek> hitung <folder tampilan>
//        node gaya.mjs <folder proyek> mulai
//        node gaya.mjs <folder proyek> tulis <file css> [--tailwind]
//        node gaya.mjs <folder proyek> lembar <folder tampilan>
//        node gaya.mjs <folder proyek> cek <folder tampilan>
//
// Berlaku untuk aplikasi apa saja, bukan hanya toko.
// hitung = memperlihatkan berapa warna dan ukuran yang sekarang dipakai. Tidak mengubah apa pun.
// mulai = membuat tokens.json dan design-system.md dari keputusan di SPEC.md. File yang sudah ada tidak ditimpa.
// lembar = menaruh komponen siap pakai dan lembar contohnya di aplikasi HTML biasa. File yang sudah ada tidak ditimpa.
// tulis = membuat file CSS berisi semua nilai design system sebagai variabel. File itu tidak diubah dengan tangan.
// cek   = menolak file yang ketinggalan, warna dan ukuran di luar design system, nama yang salah ketik, dan warna yang sulit dibaca.
// Yang dibaca adalah kodenya. Rupa akhirnya tetap harus dilihat di browser.
// Kode keluar 0 = cocok, 1 = ada yang perlu diperbaiki.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { komponenAwal, tokenAwal } from './gaya-awal.mjs';
import { cekBentukToken, cekKontras, daftarToken, pasanganKontras } from './token.mjs';

class Salah extends Error {}
const TANDA = 'Dibuat dari rancangan/tokens.json oleh gaya.mjs';
const GRUP = { color: 'warna', font: 'huruf', spacing: 'jarak', radius: 'sudut' };
// Tailwind membuat kelas dari awalan namanya: --color-utama menjadi bg-utama, --radius-tombol menjadi rounded-tombol.
const GRUP_TAILWIND = { color: 'color', font: 'text', spacing: 'spacing', radius: 'radius' };

function bacaToken(folder) {
  const lokasi = join(folder, 'rancangan', 'tokens.json');
  if (!existsSync(lokasi)) throw new Salah('rancangan/tokens.json belum ada');
  try { return JSON.parse(readFileSync(lokasi, 'utf8')); } catch (error) { throw new Salah(`rancangan/tokens.json tidak bisa dibaca: ${error.message}`); }
}

// ---------- Menulis variabel ----------
const ambil = (token, nama) => nama.split('.').reduce((t, n) => t?.[n], token);
const namaCss = (nama, tailwind) => {
  const [grup, ...sisa] = nama.split('.');
  const awal = tailwind ? (nama === 'font.utama' ? 'font' : GRUP_TAILWIND[grup]) : GRUP[grup];
  return `--${[awal ?? grup, ...sisa].join('-')}`;
};
const kutip = (huruf) => (/^[a-z-]+$/i.test(huruf) ? huruf : `"${huruf.replaceAll('"', '')}"`);
function nilaiCss(token, { nama, jenis, nilai }, tailwind) {
  const rujukan = typeof nilai === 'string' && /^\{(.+)\}$/.exec(nilai);
  if (rujukan) return `var(${namaCss(rujukan[1], tailwind)})`;
  if (jenis === 'fontFamily') return [nilai, ...(ambil(token, nama).$extensions?.['play-first.cadangan'] ?? [])].map(kutip).join(', ');
  // Ukuran huruf memakai rem, supaya ikut membesar kalau pemilik HP memilih huruf besar.
  if (jenis === 'dimension' && nama.startsWith('font.')) return `${parseFloat(nilai) / 16}rem`;
  return typeof nilai === 'string' && nilai.startsWith('#') ? nilai.toLowerCase() : String(nilai);
}
function tulisCss(token, tailwind = false) {
  const daftar = daftarToken(token);
  const baris = daftar.map((t) => `  ${namaCss(t.nama, tailwind)}: ${nilaiCss(token, t, tailwind)};${t.keterangan ? ` /* ${t.keterangan.replaceAll('*/', '')} */` : ''}`);
  // Warna bawaan Tailwind dimatikan, supaya bg-blue-500 tidak diam-diam menjadi warna kedua.
  if (tailwind) baris.unshift('  --color-*: initial;', '  --default-font-family: var(--font-utama);');
  return `/* ${TANDA}. Jangan diubah di sini. Ubah tokens.json, lalu jalankan gaya.mjs tulis. */\n${tailwind ? '@theme' : ':root'} {\n${baris.join('\n')}\n}\n`;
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
function saranWarna(daftar, hex, tailwind) {
  if (!hex.startsWith('#')) return '';
  const [r, g, b] = rgb(hex);
  const jauh = (t) => { const [x, y, z] = rgb(t.nilai); return (r - x) ** 2 + (g - y) ** 2 + (b - z) ** 2; };
  const dekat = daftar.filter((t) => t.jenis === 'color' && /^#[0-9a-f]{6}$/i.test(t.nilai)).sort((x, y) => jauh(x) - jauh(y))[0];
  return dekat ? `. Yang paling dekat: var(${namaCss(dekat.nama, tailwind)})` : '';
}
function saranUkuran(daftar, grup, px, tailwind) {
  const dekat = daftar.filter((t) => t.jenis === 'dimension' && t.nama.startsWith(`${grup}.`)).sort((x, y) => Math.abs(parseFloat(x.nilai) - px) - Math.abs(parseFloat(y.nilai) - px))[0];
  return dekat ? `. Yang paling dekat: var(${namaCss(dekat.nama, tailwind)})` : '';
}

function* cekCss(css, daftar, tailwind) {
  for (const cocok of css.matchAll(/(?<![\w-])(-{0,2}[a-z][\w-]*)\s*:\s*([^;{}]+)(?=[;}])/gi)) {
    const [semua, sifat, isi] = cocok;
    const di = cocok.index + semua.length - isi.length;
    const nilai = kosongkan(isi, /url\([^)]*\)|"[^"]*"|'[^']*'/g);
    if (PUNYA_WARNA.test(sifat) || sifat.startsWith('--')) {
      for (const pola of [HEX, FUNGSI_WARNA, NAMA_WARNA]) {
        for (const w of kosongkan(nilai, /var\(\s*--[\w-]+/g).matchAll(pola)) yield [di + w.index, `warna ${w[0]} di luar design system${saranWarna(daftar, w[0], tailwind)}`];
      }
    }
    const ukuran = (grup, sebutan, abaikan = () => false) => [...nilai.matchAll(ANGKA)].map((u) => ({ u, px: piksel(u[1], u[2]) })).filter(({ px }) => px && !abaikan(px))
      .map(({ u, px }) => [di + u.index, `${sebutan} ${u[0]} di luar design system${saranUkuran(daftar, grup, px, tailwind)}`]);
    if (sifat === 'font-size' || sifat === 'font') yield* ukuran('font', 'ukuran huruf');
    if (/^border-(?:[a-z]+-)*radius$/.test(sifat)) yield* ukuran('radius', 'sudut');
    // Geseran kecil di bawah 8 piksel dibiarkan. Yang dijaga adalah jarak yang terlihat.
    if (/^(?:padding|margin|gap|row-gap|column-gap)(?:-[a-z]+)*$/.test(sifat)) yield* ukuran('spacing', 'jarak', (px) => px < 8);
  }
}
// Kelas Tailwind yang membawa nilainya sendiri: warna bawaan (bg-blue-500, text-white) dan nilai dalam kurung (p-[13px]).
const WARNA_TAILWIND = /(?<![\w-])(?:bg|text|border(?:-[xytrbl])?|ring|outline|divide|fill|stroke|from|via|to|accent|caret|decoration|shadow|placeholder)-(?:(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|[1-9]00|950)|white|black)(?![\w-])/g;
const KURUNG_TAILWIND = /(?<![\w-])(?:text|rounded(?:-[a-z]{1,2})?|-?[pm][xytrblse]?|gap(?:-[xy])?|space-[xy])-\[(\d*\.?\d+)(px|rem)\]/g;
function* cekTailwind(kode) {
  for (const w of kode.matchAll(WARNA_TAILWIND)) yield [w.index, `${w[0]} memakai warna bawaan Tailwind, bukan design system`];
  for (const w of kode.matchAll(KURUNG_TAILWIND)) if (/^(?:text|rounded)/.test(w[0]) || piksel(w[1], w[2]) >= 8) yield [w.index, `${w[0]} di luar design system. Pakai yang sudah punya nama`];
}

const bacaSemua = (folder, tampilan) => [...file(tampilan)].map((lokasi) => ({ nama: relative(folder, lokasi), teks: readFileSync(lokasi, 'utf8') }));
const WARNA_DI_KODE = /(?<=["'`:[\s,])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})(?=["'`;\])\s,])/gi;
// "#fab" bisa juga berarti nama bagian halaman, bukan warna.
const namaBagian = (kode, letak) => /(?:querySelector(?:All)?|closest|matches|locator|\$)\(\s*["'`]$|href=["'`{]*$/.test(kode.slice(Math.max(0, letak - 30), letak));
const tanpaKomentar = (teks, css) => { const x = kosongkan(teks, /\/\*[\s\S]*?\*\//g); return css ? x : kosongkan(x, /(?<=^|\s)\/\/.*$/gm); };

// Untuk aplikasi yang sudah jadi sebelum punya design system. Hanya memperlihatkan keadaannya.
function hitung(folder, tampilan) {
  const [warna, huruf, sudut] = [new Map(), new Map(), new Map()];
  const tambah = (peta, kunci) => peta.set(kunci, (peta.get(kunci) ?? 0) + 1);
  const panjang = (hex) => (hex.length === 4 ? `#${[...hex.slice(1)].map((x) => x + x).join('')}` : hex.slice(0, 7)).toLowerCase();
  for (const f of bacaSemua(folder, tampilan).filter((x) => !x.teks.includes(TANDA))) {
    const css = /css$/.test(f.nama);
    const kode = tanpaKomentar(f.teks, css);
    if (!css) {
      for (const w of kode.matchAll(WARNA_DI_KODE)) if (!namaBagian(kode, w.index)) tambah(warna, panjang(w[0]));
      for (const w of kode.matchAll(WARNA_TAILWIND)) tambah(warna, w[0].replace(/^.*?-(?=[a-z]+-\d+$|white$|black$)/, ''));
    }
    for (const [, sifat, isi] of kode.matchAll(/(?<![\w-])(-{0,2}[a-z][\w-]*)\s*:\s*([^;{}]+)(?=[;}])/gi)) {
      if (css && (PUNYA_WARNA.test(sifat) || sifat.startsWith('--'))) for (const w of isi.matchAll(HEX)) tambah(warna, panjang(w[0]));
      if (sifat === 'font-size') for (const u of isi.matchAll(ANGKA)) tambah(huruf, `${piksel(u[1], u[2])}px`);
      if (/^border-(?:[a-z]+-)*radius$/.test(sifat)) for (const u of isi.matchAll(ANGKA)) tambah(sudut, `${piksel(u[1], u[2])}px`);
    }
  }
  const hex = [...warna.keys()].filter((w) => w.startsWith('#'));
  // Dua warna yang bedanya hampir tidak terlihat biasanya seharusnya satu warna.
  const mirip = hex.filter((a) => hex.some((b) => a !== b && Math.hypot(...rgb(a).map((x, i) => x - rgb(b)[i])) < 30));
  const terbanyak = (peta) => [...peta].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, x]) => `${n} (${x} kali)`).join(', ') || 'tidak ada';
  return [
    `Warna berbeda: ${warna.size}, dan ${mirip.length} di antaranya hampir sama dengan warna lain`, `  Paling sering: ${terbanyak(warna)}`,
    `Ukuran huruf berbeda: ${huruf.size}`, `  Paling sering: ${terbanyak(huruf)}`,
    `Sudut berbeda: ${sudut.size}`, `  Paling sering: ${terbanyak(sudut)}`,
    'Tidak ada file yang diubah.',
  ];
}

function periksa(folder, tampilan, token) {
  const daftar = daftarToken(token);
  const punya = new Set(daftar.filter((t) => t.jenis === 'color').map((t) => String(t.nilai).toLowerCase()));
  const semua = bacaSemua(folder, tampilan);
  const masalah = [];
  const pengecualian = [];
  const buatan = semua.filter((f) => f.teks.includes(TANDA));
  if (!buatan.length) masalah.push(`Variabel design system belum ada di ${relative(folder, tampilan) || tampilan}. Jalankan gaya.mjs tulis`);
  const tailwind = buatan.some((f) => f.teks.includes('@theme'));
  for (const f of buatan) if (f.teks !== tulisCss(token, f.teks.includes('@theme'))) masalah.push(`${f.nama} tidak sama dengan tokens.json. Jalankan gaya.mjs tulis`);
  const dikenal = new Set([...daftar.map((t) => namaCss(t.nama, tailwind)), ...semua.flatMap((f) => [...f.teks.matchAll(/(--[\w-]+)['"]?\s*[:,]/g)].map((x) => x[1]))]);
  for (const f of semua.filter((x) => !buatan.includes(x))) {
    const baris = f.teks.split('\n');
    const temuan = [];
    const css = /css$/.test(f.nama);
    const bersih = tanpaKomentar(f.teks, css);
    if (css) temuan.push(...cekCss(bersih, daftar, tailwind));
    else {
      for (const w of bersih.matchAll(WARNA_DI_KODE)) {
        // HTML dan file yang tidak bisa membaca variabel, seperti warna bilah browser, boleh menulis nilainya asal sama.
        if (!namaBagian(bersih, w.index) && !punya.has(w[0].toLowerCase())) temuan.push([w.index, `warna ${w[0]} di luar design system${saranWarna(daftar, w[0], tailwind)}`]);
      }
    }
    if (tailwind) temuan.push(...cekTailwind(bersih));
    for (const v of bersih.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) if (!dikenal.has(v[1])) temuan.push([v.index, `${v[1]} tidak ada di design system. Salah ketik?`]);
    for (const [letak, pesan] of temuan.sort((a, b) => a[0] - b[0])) {
      const nomor = f.teks.slice(0, letak).split('\n').length;
      const alasan = /di luar design system:\s*(\S.*?)\s*(?:\*\/|-->|$)/.exec(baris[nomor - 1])?.[1];
      if (alasan) pengecualian.push(`BOLEH ${f.nama}:${nomor} ${alasan}`); else masalah.push(`${f.nama}:${nomor} ${pesan}`);
    }
  }
  return { masalah, pengecualian, jumlah: semua.length - buatan.length };
}

const ASET = fileURLToPath(new URL('../assets/lembar/', import.meta.url));
// Tidak pernah menimpa. Pengguna mungkin sudah menyesuaikan isinya.
function taruh(lokasi, isi) {
  if (existsSync(lokasi)) return `${lokasi} sudah ada, tidak diubah`;
  mkdirSync(dirname(lokasi), { recursive: true });
  writeFileSync(lokasi, isi);
  return `${lokasi} dibuat`;
}
function mulai(folder) {
  const spec = join(folder, 'SPEC.md');
  const { token, masalah, nama, jenis } = tokenAwal(existsSync(spec) ? readFileSync(spec, 'utf8') : '');
  if (masalah) throw new Salah(masalah);
  return [
    taruh(join(folder, 'rancangan', 'tokens.json'), `${JSON.stringify(token, null, 2)}\n`),
    taruh(join(folder, 'rancangan', 'design-system.md'), komponenAwal({ nama, jenis })),
  ];
}
function tulis(tujuan, token, tailwind) {
  if (!tujuan.endsWith('.css')) throw new Salah('Nama filenya harus berakhir dengan .css');
  const lama = existsSync(tujuan) ? readFileSync(tujuan, 'utf8') : null;
  if (lama !== null && !lama.includes(TANDA)) throw new Salah(`${tujuan} sudah ada dan bukan buatan gaya.mjs. Pilih nama lain, supaya isinya tidak hilang`);
  mkdirSync(dirname(tujuan), { recursive: true });
  // Sekali Tailwind, tetap Tailwind, walaupun pilihannya lupa ditulis lagi.
  writeFileSync(tujuan, tulisCss(token, tailwind || Boolean(lama?.includes('@theme'))));
  return `${tujuan} berisi ${daftarToken(token).length} nilai design system.`;
}

function utama([folder, perintah, tujuan, pilihan]) {
  const butuhTujuan = ['hitung', 'tulis', 'lembar', 'cek'].includes(perintah);
  if (!folder || !(perintah === 'mulai' || (butuhTujuan && tujuan)) || (pilihan && !(perintah === 'tulis' && pilihan === '--tailwind'))) {
    throw new Salah(['hitung <folder tampilan>', 'mulai', 'tulis <file css> [--tailwind]', 'lembar <folder tampilan>', 'cek <folder tampilan>'].map((x, i) => `${i ? '      ' : 'Pakai:'} node gaya.mjs <folder proyek> ${x}`).join('\n'));
  }
  if (perintah === 'mulai') return { kode: 0, laporan: mulai(folder) };
  if (['hitung', 'cek'].includes(perintah) && !existsSync(tujuan)) throw new Salah(`${tujuan} belum ada`);
  if (perintah === 'hitung') return { kode: 0, laporan: hitung(folder, tujuan) };
  const token = bacaToken(folder);
  const bentuk = [...cekBentukToken(token), ...cekKontras(token)];
  if (perintah !== 'cek' && bentuk.length) throw new Salah(`Perbaiki dulu:\n- ${bentuk.join('\n- ')}`);
  if (perintah === 'tulis') return { kode: 0, laporan: [tulis(tujuan, token, pilihan === '--tailwind')] };
  if (perintah === 'lembar') {
    return { kode: 0, laporan: [tulis(join(tujuan, 'token.css'), token), ...['komponen.css', 'komponen.html'].map((nama) => taruh(join(tujuan, nama), readFileSync(join(ASET, nama), 'utf8')))] };
  }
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
