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

export class Salah extends Error { constructor(pesan, kode = 1) { super(pesan); this.kode = kode; } }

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

// Aplikasi apa saja, bukan hanya toko. Kalau play/aplikasi.json tidak ada, tokonya yang dipakai.
export const JENIS_APLIKASI = ['toko', 'jadwal', 'kerja', 'perkenalan', 'kelas', 'lain'];
export const KEJADIAN_UMUM = [
  'aman-milik-orang', 'aman-peran', 'aman-angka-layar', 'aman-tebak-password', 'aman-password-bocor', 'aman-isian-kode', 'aman-kabar-bayar-palsu', 'aman-tanpa-jejak', 'aman-gagal-diam',
  'data-rebutan', 'data-dobel', 'data-induk-dihapus', 'cepat-cari', 'cepat-berulang', 'cepat-halaman', 'cepat-laporan',
];
const KATA_APLIKASI = ['benda', 'satu', 'ambil', 'induk', 'namaInduk', 'isian', 'rahasia', 'aksiPengelola', 'angka', 'angkaAsli', 'angkaPalsu'];
const CIRI_APLIKASI = ['akun', 'pengelola', 'uang', 'rebutan'];
// Yang harus diisi untuk setiap pola. Jalannya kejadian ada di assets/kejadian/pola.js.
export const POLA_KHAS = {
  rebutan: ['tombol'], berulang: ['tombol'], batas: ['tombol'], urutan: ['tombol', 'syarat'],
  'tanpa-jejak': ['tombol', 'dari', 'menjadi'], 'salah-orang': ['rahasia'], 'gagal-diam': ['tombol'],
};
const CONTOH_APLIKASI = {
  nama: 'Servis Sejuk', warna: '#17663f', jenis: 'jadwal', ciri: { akun: true, pengelola: true, uang: false, rebutan: true },
  khas: [{
    pola: 'urutan', id: 'khas-selesai-tanpa-foto', judul: 'Ditandai selesai tanpa foto', cerita: 'Teknisi menekan selesai saat masih di jalan.',
    hal: 'Servis di rumah Ani', orang: ['Budi'], tombol: 'Tandai selesai', syarat: 'Foto hasil servis',
    aturan: 'Pekerjaan baru bisa selesai setelah fotonya ada.', akibat: 'Pelanggan mengeluh, dan tidak ada bukti pekerjaannya.',
  }],
};
const teksAman = (x, paling) => typeof x === 'string' && x.trim() !== '' && x.length <= paling && !/[<>&]/.test(x);
const jenisData = (x) => typeof x === 'object' && x !== null && !Array.isArray(x);

function cekKhas(x, nomor) {
  if (!jenisData(x)) return [`khas[${nomor}] harus berisi satu cerita`];
  const nama = typeof x.id === 'string' && x.id ? x.id : `khas[${nomor}]`;
  const salah = [];
  if (!/^khas-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x.id ?? '')) salah.push(`${nama}: id harus diawali "khas-", huruf kecil, dan memakai tanda hubung`);
  if (!Object.hasOwn(POLA_KHAS, x.pola)) return [...salah, `${nama}: pola harus salah satu dari: ${Object.keys(POLA_KHAS).join(', ')}`];
  for (const [bagian, paling] of [['judul', 70], ['cerita', 180], ['aturan', 160], ['akibat', 180], ['hal', 40]]) {
    if (!teksAman(x[bagian], paling)) salah.push(`${nama}: ${bagian} harus diisi, paling panjang ${paling} huruf`);
  }
  for (const bagian of POLA_KHAS[x.pola]) if (!teksAman(x[bagian], 40)) salah.push(`${nama}: ${bagian} harus diisi, paling panjang 40 huruf`);
  if (x.satuan !== undefined && !teksAman(x.satuan, 20)) salah.push(`${nama}: satuan paling panjang 20 huruf`);
  if (x.ditolak !== undefined && !teksAman(x.ditolak, 120)) salah.push(`${nama}: ditolak paling panjang 120 huruf`);
  if (x.gambar !== undefined && !teksAman(x.gambar, 12)) salah.push(`${nama}: gambar harus satu emoji`);
  const perlu = ['rebutan', 'tanpa-jejak', 'salah-orang'].includes(x.pola) ? 2 : 1;
  if (x.orang !== undefined && (!Array.isArray(x.orang) || x.orang.length < perlu || x.orang.length > 3 || !x.orang.every((o) => teksAman(o, 20)) || new Set(x.orang).size !== x.orang.length)) {
    salah.push(`${nama}: orang harus berisi ${perlu} sampai 3 nama yang berbeda`);
  }
  if (x.pola === 'tanpa-jejak' && x.dari === x.menjadi) salah.push(`${nama}: dari dan menjadi harus berbeda`);
  if (x.pola === 'batas') {
    if (![x.batas, x.sudah, x.minta].every((n) => Number.isInteger(n) && n >= 0)) salah.push(`${nama}: batas, sudah, dan minta harus angka bulat`);
    else if (x.sudah > x.batas || x.sudah + x.minta <= x.batas) salah.push(`${nama}: sudah harus masih di dalam batas, dan sudah + minta harus melewatinya`);
  }
  if (x.pilihan !== undefined) {
    const rapi = Array.isArray(x.pilihan) && x.pilihan.length >= 2 && x.pilihan.length <= 3
      && x.pilihan.every((p) => /^[a-z0-9-]+$/.test(p?.id ?? '') && teksAman(p.judul, 70) && teksAman(p.akibat, 180))
      && new Set(x.pilihan.map((p) => p.id)).size === x.pilihan.length && x.pilihan.filter((p) => p.saran === true).length === 1;
    if (!rapi) salah.push(`${nama}: pilihan harus 2 atau 3, masing-masing punya id, judul, dan akibat, dan tepat satu bertanda "saran": true`);
    if (!teksAman(x.pertanyaan, 120)) salah.push(`${nama}: pertanyaan harus diisi kalau ada pilihan`);
  }
  return salah;
}

export const punyaToko = (folder) => existsSync(join(folder, 'play', 'toko.json'));
export function bacaAplikasi(folder) {
  const lokasi = join(folder, 'play', 'aplikasi.json');
  if (!existsSync(lokasi)) {
    if (!punyaToko(folder)) {
      throw new Salah(`play/aplikasi.json belum ada. Tulis dulu sesuai cerita pengguna, dengan bentuk seperti ini:\n${JSON.stringify(CONTOH_APLIKASI, null, 2)}\njenis: ${JENIS_APLIKASI.join(', ')}\npola: ${Object.keys(POLA_KHAS).join(', ')}`);
    }
    const toko = bacaToko(folder);
    return { nama: toko.nama, warna: toko.warna, bahasa: toko.bahasa, jenis: 'toko', ciri: { uang: true }, kata: { satu: toko.produk.nama, namaInduk: toko.produkLain[0].nama } };
  }
  let isi;
  try {
    isi = JSON.parse(readFileSync(lokasi, 'utf8'));
  } catch (error) {
    throw new Salah(`play/aplikasi.json tidak bisa dibaca: ${error.message}`);
  }
  const salah = [];
  if (typeof isi?.nama !== 'string' || !isi.nama.trim()) salah.push('nama aplikasi harus diisi');
  if (!/^#[0-9a-f]{6}$/i.test(isi?.warna ?? '')) salah.push('warna harus seperti "#17663f"');
  else if (kontrasDenganPutih(isi.warna) < 4.5) salah.push(`warna ${isi.warna} terlalu terang untuk tulisan putih, pilih yang lebih gelap`);
  if (!JENIS_APLIKASI.includes(isi?.jenis)) salah.push(`jenis harus salah satu dari: ${JENIS_APLIKASI.join(', ')}`);
  if (isi?.bahasa !== undefined && !['id', 'en'].includes(isi.bahasa)) salah.push('bahasa harus "id" atau "en"');
  for (const [nama, kata] of Object.entries(isi?.kata ?? {})) {
    if (!KATA_APLIKASI.includes(nama)) salah.push(`kata.${nama} tidak dikenal. Yang ada: ${KATA_APLIKASI.join(', ')}`);
    else if (!teksAman(kata, 40)) salah.push(`kata.${nama} harus tulisan pendek, paling panjang 40 huruf`);
  }
  if (isi?.kata?.angkaAsli !== undefined && isi.kata.angkaAsli === isi.kata.angkaPalsu) salah.push('kata.angkaAsli dan kata.angkaPalsu harus berbeda');
  if ((isi?.kata?.angkaAsli === undefined) !== (isi?.kata?.angkaPalsu === undefined)) salah.push('kata.angkaAsli dan kata.angkaPalsu harus diisi dua-duanya');
  for (const [nama, nilai] of Object.entries(isi?.ciri ?? {})) {
    if (!CIRI_APLIKASI.includes(nama)) salah.push(`ciri.${nama} tidak dikenal. Yang ada: ${CIRI_APLIKASI.join(', ')}`);
    else if (typeof nilai !== 'boolean') salah.push(`ciri.${nama} harus true atau false`);
  }
  if (isi?.utama !== undefined && (!Array.isArray(isi.utama) || !isi.utama.every((id) => KEJADIAN_UMUM.includes(id)))) salah.push(`utama harus berisi ID dari: ${KEJADIAN_UMUM.join(', ')}`);
  if (isi?.khas !== undefined) {
    if (!Array.isArray(isi.khas) || isi.khas.length > 3) salah.push('khas harus berupa daftar, paling banyak tiga cerita');
    else {
      isi.khas.forEach((x, i) => salah.push(...cekKhas(x, i)));
      if (new Set(isi.khas.map((x) => x?.id)).size !== isi.khas.length) salah.push('id di khas tidak boleh kembar');
    }
  }
  if (salah.length) throw new Salah(`play/aplikasi.json perlu diperbaiki:\n- ${salah.join('\n- ')}`);
  return { ...isi, warna: isi.warna.toLowerCase() };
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
  if (tahap.umum) return buatModelAplikasi(toko, tahap, saring);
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
export function buatModelCepat(toko, umum) {
  if (umum) return buatModelAplikasi(toko, { id: 'cepat', nama: 'Jalur "Cepat jadi"' }, '');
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

// Permainan untuk aplikasi apa saja: data (database), aman (backend), dan cepat (jalur "Cepat jadi" dari keduanya).
// Dipakai pengecek juga, untuk melihat apakah halamannya masih sesuai dengan aplikasi.json.
export const isiAplikasi = (aplikasi) => JSON.stringify(aplikasi, null, 2).replaceAll('\n', '\n  ');
const ISI_UMUM = { data: ['data'], aman: ['pola', 'aman'], cepat: ['pola', 'aplikasi'] };
function buatModelAplikasi(aplikasi, tahap, saring) {
  const ruang = (nama) => `(function () {\n${aset(`${nama}.js`)}\n  return globalThis.PlayModel;\n  })()`;
  const [akhir, ...awal] = [...ISI_UMUM[tahap.id]].reverse();
  const bagian = [aset('alat-umum.js'), ...awal.map((nama) => aset(`${nama}.js`))];
  if (tahap.id === 'cepat') bagian.push(`  var DATA = ${ruang('data')};\n  var AMAN = ${ruang('aman')};\n`);
  return `// ${tahap.nama} untuk ${JSON.stringify(aplikasi.nama)}. Dibuat oleh siapkan.mjs dari play/aplikasi.json.
// Jangan mengganti ID yang sudah pernah diputuskan pengguna.
(function () {
  'use strict';
  var APLIKASI = ${isiAplikasi(aplikasi)};

${[...bagian, aset(`${akhir}.js`)].join('\n')}${saring}${tahap.peta ? "\n  globalThis.PlayModel.peta = '../peta.html';" : ''}
})();
`;
}
