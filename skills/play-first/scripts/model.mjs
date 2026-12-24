// Membaca toko.json dan menyusun model.js. Dipakai siapkan.mjs, saran.mjs, dan check-rancangan.mjs.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { kontrasDenganPutih } from './kontras.mjs';
import { NAMA_UTAMA } from './tahap.mjs';

export const ASET = fileURLToPath(new URL('../assets/', import.meta.url));
const aset = (nama) => readFileSync(join(ASET, 'kejadian', nama), 'utf8');
// Isi satu permainan. Toko yang membuat barang setelah dipesan mendapat penyesuaian dari kejadian/pesan-dulu/:
// kata.json mengganti kalimat tentang stok, lalu file dengan nama yang sama menambah kejadian atau kartunya.
function isiPermainan(toko, nama) {
  let isi = aset(`${nama}.js`);
  if (!toko.pesanDulu) return isi;
  for (const [lama, baru] of JSON.parse(aset('pesan-dulu/kata.json'))[nama] ?? []) isi = isi.replaceAll(lama, () => baru);
  const tambahan = `pesan-dulu/${nama}.js`;
  return existsSync(join(ASET, 'kejadian', tambahan)) ? isi + aset(tambahan) : isi;
}

const CONTOH_TOKO = {
  nama: 'Toko Benang',
  warna: '#27408b',
  produk: { nama: 'Kemeja Linen', varian: 'ukuran M', harga: 150000, gambar: 'baju' },
  produkLain: [
    { nama: 'Kaos Polos', harga: 75000, gambar: 'baju' },
    { nama: 'Kemeja Flanel', harga: 185000, gambar: 'baju' },
  ],
};

export class Salah extends Error {}

function cekBarang(barang, tempat) {
  const salah = [];
  if (typeof barang?.nama !== 'string' || !barang.nama.trim()) salah.push(`${tempat}.nama harus diisi`);
  if (!Number.isInteger(barang?.harga) || barang.harga < 1000) salah.push(`${tempat}.harga harus angka bulat dalam rupiah, minimal 1000`);
  // Gambar hanya boleh "baju" atau emoji pendek, supaya tidak ada kode yang ikut masuk ke halaman.
  if (typeof barang?.gambar !== 'string' || !barang.gambar || barang.gambar.length > 12 || /[<>&]/.test(barang.gambar)) {
    salah.push(`${tempat}.gambar harus "baju" atau satu emoji`);
  }
  return salah;
}

export function bacaToko(folder) {
  const lokasi = join(folder, 'play', 'toko.json');
  if (!existsSync(lokasi)) {
    throw new Salah(`play/toko.json belum ada. Tulis dulu sesuai cerita pengguna, dengan bentuk seperti ini:\n${JSON.stringify(CONTOH_TOKO, null, 2)}`);
  }
  let toko;
  try {
    toko = JSON.parse(readFileSync(lokasi, 'utf8'));
  } catch (error) {
    throw new Salah(`play/toko.json tidak bisa dibaca: ${error.message}`);
  }
  const salah = [...cekBarang(toko?.produk, 'produk')];
  if (typeof toko?.nama !== 'string' || !toko.nama.trim()) salah.push('nama toko harus diisi');
  if (!/^#[0-9a-f]{6}$/i.test(toko?.warna ?? '')) salah.push('warna harus seperti "#27408b"');
  else if (kontrasDenganPutih(toko.warna) < 4.5) salah.push(`warna ${toko.warna} terlalu terang untuk tulisan putih, pilih yang lebih gelap`);
  if (!Array.isArray(toko?.produkLain) || toko.produkLain.length < 2) salah.push('produkLain harus berisi minimal dua barang');
  else toko.produkLain.forEach((b, i) => salah.push(...cekBarang(b, `produkLain[${i}]`)));
  if (toko?.bahasa !== undefined && !['id', 'en'].includes(toko.bahasa)) salah.push('bahasa harus "id" atau "en"');
  if (toko?.pesanDulu !== undefined) {
    const bulat = (nilai, paling) => Number.isInteger(nilai) && nilai >= 1 && nilai <= paling;
    if (!bulat(toko.pesanDulu?.maksimalSehari, 1000)) salah.push('pesanDulu.maksimalSehari harus angka bulat 1 sampai 1000');
    if (!bulat(toko.pesanDulu?.palingLambat, 60)) salah.push('pesanDulu.palingLambat harus jumlah hari, 1 sampai 60');
  }
  if (salah.length) throw new Salah(`play/toko.json perlu diperbaiki:\n- ${salah.join('\n- ')}`);
  return { ...toko, warna: toko.warna.toLowerCase() };
}

// model.js adalah skrip biasa. Isinya dijalankan di ruang terpisah hanya untuk membaca ID.
export function bacaModel(lokasi) {
  const konteks = vm.createContext({});
  vm.runInContext(readFileSync(lokasi, 'utf8'), konteks, { filename: lokasi });
  return konteks.PlayModel ?? konteks.PlayPilihan ?? konteks.PlayPilah ?? konteks.PlayDesain ?? konteks.PlayRancang;
}
export function daftarId(model) {
  // Isi galeri bergantung pada kartu yang dipilih pengguna, jadi yang dihitung hanya selesai atau belum.
  if (model.papan === 'galeri') return ['galeri-selesai'];
  if (model.langkah) return model.langkah.filter((l) => l.id).map((l) => l.id);
  return (model.kejadian ?? model.pertanyaan ?? [...model.kartu, ...model.ukuran]).map((x) => x.id);
}

export function buatModel(toko, tahap, { hanya, isi = tahap.id, nama = NAMA_UTAMA[tahap.mesin] } = {}) {
  const peta = tahap.id === 'database' ? 'peta.html' : '../peta.html';
  const saring = hanya
    ? `\n  var HANYA = ${JSON.stringify(hanya)};\n  PlayModel.kejadian = PlayModel.kejadian.filter(function (k) { return HANYA.indexOf(k.id) >= 0; });\n`
    : '';
  return `// Tahap ${tahap.nama} untuk ${JSON.stringify(toko.nama)}. Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
// Jangan mengganti ID yang sudah pernah diputuskan pengguna.
(function () {
  'use strict';
  var TOKO = ${JSON.stringify(toko, null, 2).replaceAll('\n', '\n  ')};

${aset('alat.js')}
${isiPermainan(toko, isi)}${saring}
  globalThis.${nama}.peta = '${peta}';${toko.pesanDulu ? `\n  globalThis.${nama}.tanpaStok = true;` : ''}
})();
`;
}

// Jalur "Cepat jadi": lima kejadian dari dua tahap dalam satu halaman. Isi setiap tahap dijalankan
// di ruangnya sendiri supaya nama fungsinya tidak bertabrakan, lalu cepat.js memilih kejadiannya.
export function buatModelCepat(toko) {
  const ruang = (nama) => `(function () {\n${isiPermainan(toko, nama)}\n  return globalThis.PlayModel;\n  })()`;
  return `// Jalur "Cepat jadi" untuk ${JSON.stringify(toko.nama)}. Dibuat oleh siapkan.mjs, boleh disesuaikan dengan cerita toko.
// Jangan mengganti ID yang sudah pernah diputuskan pengguna.
(function () {
  'use strict';
  var TOKO = ${JSON.stringify(toko, null, 2).replaceAll('\n', '\n  ')};

${aset('alat.js')}
  var DATABASE = ${ruang('database')};
  var BACKEND = ${ruang('backend')};
${isiPermainan(toko, 'cepat')}
})();
`;
}
