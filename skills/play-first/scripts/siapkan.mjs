// Menyiapkan halaman permainan untuk satu atau beberapa tahap.
// Pakai: node siapkan.mjs <folder proyek> <tahap|uji|uji-orang|semua|aturan-ai> [--hanya id,id]
//
// Isi toko dibaca dari <folder proyek>/play/toko.json. Untuk setiap tahap ditulis
// index.html (mesin, selalu diperbarui) dan model.js (isi toko, tidak pernah ditimpa).
// Tahap yang punya bagian kedua juga mendapat halamannya: pilah (kebutuhan) atau desain (tampilan dan design system).
// uji membuat play/uji/ dari SPEC.md dan rancangan/uji.md, ditulis ulang setiap kali.
// uji-orang membuat play/orang/, yaitu toko yang bisa diklik untuk dicoba orang lain.
// --hanya memilih sebagian kejadian. Menjalankannya lagi hanya bisa menambah kejadian.
// play/peta.html (daftar semua tahap) dan play/bahasa.js (Indonesia dan Inggris) ditulis ulang setiap kali.
// Kode keluar 0 = siap, 1 = ada yang harus diperbaiki.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { kontrasDenganPutih } from './kontras.mjs';
import { TAHAP, folderTahap } from './tahap.mjs';
import { JENIS, bacaKasus, cekKasus, daftarKebutuhan, kodeKebutuhan } from './uji.mjs';

const ASET = fileURLToPath(new URL('../assets/', import.meta.url));

const CONTOH_TOKO = {
  nama: 'Toko Benang',
  warna: '#27408b',
  produk: { nama: 'Kemeja Linen', varian: 'ukuran M', harga: 150000, gambar: 'baju' },
  produkLain: [
    { nama: 'Kaos Polos', harga: 75000, gambar: 'baju' },
    { nama: 'Kemeja Flanel', harga: 185000, gambar: 'baju' },
  ],
};

class Salah extends Error {}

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

function bacaToko(folder) {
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
  if (salah.length) throw new Salah(`play/toko.json perlu diperbaiki:\n- ${salah.join('\n- ')}`);
  return { ...toko, warna: toko.warna.toLowerCase() };
}

// model.js adalah skrip biasa. Isinya dijalankan di ruang terpisah hanya untuk membaca ID.
function bacaModel(lokasi) {
  const konteks = vm.createContext({});
  vm.runInContext(readFileSync(lokasi, 'utf8'), konteks, { filename: lokasi });
  return konteks.PlayModel ?? konteks.PlayPilihan ?? konteks.PlayPilah ?? konteks.PlayDesain;
}
function daftarId(model) {
  // Isi galeri bergantung pada kartu yang dipilih pengguna, jadi yang dihitung hanya selesai atau belum.
  if (model.papan === 'galeri') return ['galeri-selesai'];
  return (model.kejadian ?? model.pertanyaan ?? [...model.kartu, ...model.ukuran]).map((x) => x.id);
}

function buatModel(toko, tahap, { hanya, isi = tahap.id, nama = tahap.mesin === 'index.html' ? 'PlayModel' : 'PlayPilihan' } = {}) {
  const aset = (nama) => readFileSync(join(ASET, 'kejadian', nama), 'utf8');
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
${aset(`${isi}.js`)}${saring}
  globalThis.${nama}.peta = '${peta}';
})();
`;
}

// model.js yang sudah ada tidak ditulis ulang. Yang boleh berubah hanya daftar HANYA,
// dan hanya bertambah, supaya keputusan yang sudah dibuat tidak hilang.
const BARIS_HANYA = /\n {2}var HANYA = (\[.*\]);\n {2}PlayModel\.kejadian = .*\n/;
function tambahKejadian(model, tahap, hanya) {
  const nama = `${folderTahap(tahap.id)}/model.js`;
  const isi = readFileSync(model, 'utf8');
  const lama = JSON.parse(isi.match(BARIS_HANYA)?.[1] ?? 'null');
  if (!lama) return `${nama} sudah ada, isinya tidak diubah`;
  const hilang = hanya ? lama.filter((id) => !hanya.includes(id)) : [];
  if (hilang.length) throw new Salah(`Kejadian yang sudah ada tidak bisa dikurangi. Sertakan juga: ${hilang.join(', ')}`);
  const baru = hanya ? isi.replace(/(\n {2}var HANYA = )\[.*\];/, (_, awal) => `${awal}${JSON.stringify(hanya)};`) : isi.replace(BARIS_HANYA, '');
  writeFileSync(model, baru);
  const jumlah = daftarId(bacaModel(model)).length;
  if (hanya && jumlah !== new Set(hanya).size) {
    writeFileSync(model, isi);
    throw new Salah(`Ada ID yang tidak dikenal di: ${hanya.join(', ')}`);
  }
  return `${nama} sekarang berisi ${jumlah} kejadian`;
}

function siapkanTahap(folder, toko, tahap, hanya) {
  const tujuan = join(folder, folderTahap(tahap.id));
  const model = join(tujuan, 'model.js');
  mkdirSync(tujuan, { recursive: true });
  copyFileSync(join(ASET, tahap.mesin), join(tujuan, 'index.html'));
  if (tahap.lanjutan) {
    copyFileSync(join(ASET, `${tahap.lanjutan}.html`), join(tujuan, `${tahap.lanjutan}.html`));
    const isi = join(tujuan, `${tahap.lanjutan}.js`);
    if (!existsSync(isi)) writeFileSync(isi, buatModel(toko, tahap, { isi: tahap.isiLanjutan ?? tahap.lanjutan, nama: tahap.lanjutan === 'pilah' ? 'PlayPilah' : 'PlayDesain' }));
  }
  if (hanya && tahap.mesin !== 'index.html') throw new Salah(`--hanya tidak berlaku untuk tahap ${tahap.id}`);
  if (existsSync(model)) return tambahKejadian(model, tahap, hanya);
  if (hanya) {
    const konteks = vm.createContext({});
    vm.runInContext(buatModel(toko, tahap), konteks);
    const ada = daftarId(konteks.PlayModel);
    const asing = hanya.filter((id) => !ada.includes(id));
    if (asing.length) throw new Salah(`ID tidak dikenal: ${asing.join(', ')}. Yang ada: ${ada.join(', ')}`);
  }
  writeFileSync(model, buatModel(toko, tahap, { hanya }));
  return `${folderTahap(tahap.id)}/index.html siap dimainkan (${daftarId(bacaModel(model)).length} ${tahap.mesin === 'index.html' ? 'kejadian' : 'pilihan'})`;
}

// Halaman uji. Kebutuhan yang kasusnya belum lengkap tetap ditampilkan, supaya terlihat mana yang kurang.
// rancangan/uji.en.md boleh ada: isinya kebutuhan dan kasus yang sama dalam bahasa Inggris.
function siapkanUji(folder, toko) {
  const baca = (nama) => (existsSync(join(folder, nama)) ? readFileSync(join(folder, nama), 'utf8') : null);
  const nomor = (id) => (id.startsWith('NFR') ? 1000 : 0) + Number(id.split('-')[1]);
  const kebutuhan = daftarKebutuhan(baca('SPEC.md')).sort((a, b) => nomor(a.id) - nomor(b.id));
  if (!kebutuhan.length) throw new Salah('SPEC.md belum berisi kebutuhan, contohnya "- FR-1: Pembeli bisa ..."');
  const teks = baca('rancangan/uji.md');
  if (teks === null) throw new Salah('rancangan/uji.md belum ada. Tulis dulu tiga kasus untuk setiap kebutuhan sesuai references/uji.md');
  const kasus = bacaKasus(teks);
  const masalah = cekKasus(kebutuhan, kasus);
  const rusak = masalah.filter((m) => !/belum punya kasus/.test(m));
  if (rusak.length) throw new Salah(`rancangan/uji.md perlu diperbaiki:\n- ${rusak.join('\n- ')}`);
  const inggris = baca('rancangan/uji.en.md');
  const kebutuhanEn = new Map(daftarKebutuhan(inggris).map((k) => [k.id, k.teks]));
  const kasusEn = new Map(bacaKasus(inggris).map((k) => [`${k.id}:${k.jenis}`, k]));
  const bersih = ({ keadaan, aksi, harus, jangan }) => ({ keadaan, aksi, harus, jangan });
  const data = {
    toko: { nama: toko.nama, warna: toko.warna },
    peta: '../peta.html',
    kebutuhan: kebutuhan.map(({ id, teks: isi }) => {
      const punya = kasus.filter((k) => k.id === id);
      return {
        id, teks: isi, en: kebutuhanEn.get(id), kode: kodeKebutuhan(punya),
        kasus: JENIS.map((jenis) => punya.find((k) => k.jenis === jenis)).filter(Boolean).map((k) => {
          const en = kasusEn.get(`${id}:${k.jenis}`);
          return { jenis: k.jenis, kode: k.kode, ...bersih(k), en: en && bersih(en) };
        }),
      };
    }),
  };
  const tujuan = join(folder, 'play', 'uji');
  mkdirSync(tujuan, { recursive: true });
  copyFileSync(join(ASET, 'uji.html'), join(tujuan, 'index.html'));
  writeFileSync(join(tujuan, 'uji.js'), `// Dibuat siapkan.mjs dari SPEC.md dan rancangan/uji.md. Jangan diedit di sini.\nglobalThis.PlayUji = ${JSON.stringify(data, null, 1)};\n`);
  const kurang = masalah.length ? `. Masih kurang: ${masalah.join('; ')}` : '';
  return `play/uji/index.html siap dimainkan (${kasus.length} kasus untuk ${kebutuhan.length} kebutuhan)${kurang}`;
}
// Yang dibutuhkan peta untuk menghitung kasus yang sudah dimainkan.
function ujiUntukPeta(folder) {
  const lokasi = join(folder, 'play', 'uji', 'uji.js');
  if (!existsSync(lokasi)) return null;
  const konteks = vm.createContext({});
  vm.runInContext(readFileSync(lokasi, 'utf8'), konteks, { filename: lokasi });
  const { kebutuhan } = konteks.PlayUji;
  return { target: kebutuhan.length * JENIS.length, kasus: kebutuhan.flatMap((k) => k.kasus.map((x) => [`${k.id}:${x.jenis}`, x.kode])) };
}

// Toko yang bisa diklik. Tugasnya dari kartu kebutuhan, jadi halaman itu harus sudah ada.
function siapkanOrang(folder, toko) {
  const pilah = join(folder, 'play', 'kebutuhan', 'pilah.js');
  if (!existsSync(pilah)) throw new Salah('Siapkan tahap kebutuhan dulu. Tugas untuk orang yang mencoba diambil dari kartunya');
  if (!bacaModel(pilah).kartu.some((k) => k.id === 'pilah-pesan-bayar')) throw new Salah('Kartu kebutuhannya bukan kartu toko barang. Pakai cara tanpa halaman di references/uji-orang.md');
  const tujuan = join(folder, 'play', 'orang');
  mkdirSync(tujuan, { recursive: true });
  copyFileSync(join(ASET, 'orang.html'), join(tujuan, 'index.html'));
  const isi = join(tujuan, 'orang.js');
  if (!existsSync(isi)) writeFileSync(isi, buatModel(toko, { id: 'orang', nama: 'Uji desain dengan orang' }, { nama: 'PlayOrang' }));
  return 'play/orang/index.html siap dicoba orang lain';
}

function tulisPeta(folder, toko) {
  const daftar = TAHAP.map((t) => {
    const model = join(folder, folderTahap(t.id), 'model.js');
    const ada = existsSync(model);
    const lanjutan = t.lanjutan ? join(folder, folderTahap(t.id), `${t.lanjutan}.js`) : null;
    return {
      nama: t.nama, main: t.main, belajar: t.belajar, tambahan: t.tambahan === true,
      alamat: t.id === 'database' ? 'index.html' : `${t.id}/index.html`,
      kejadian: t.mesin === 'index.html',
      id: ada ? daftarId(bacaModel(model)) : null,
      lanjutan: ada && lanjutan && existsSync(lanjutan) ? { alamat: `${t.id}/${t.lanjutan}.html`, id: daftarId(bacaModel(lanjutan)) } : null,
    };
  });
  const data = JSON.stringify({ toko: { nama: toko.nama, warna: toko.warna }, tahap: daftar, uji: ujiUntukPeta(folder), orang: existsSync(join(folder, 'play', 'orang', 'orang.js')) }).replaceAll('<', '\\u003c');
  const halaman = readFileSync(join(ASET, 'peta.html'), 'utf8').replace('/*DATA*/null', () => data);
  writeFileSync(join(folder, 'play', 'peta.html'), halaman);
  const bahasa = readFileSync(join(ASET, 'bahasa.js'), 'utf8');
  writeFileSync(join(folder, 'play', 'bahasa.js'), bahasa.replace("var AWAL = 'id';", `var AWAL = '${toko.bahasa ?? 'id'}';`));
}

// Aturan AI dan pengaman untuk proyek pengguna. File yang sudah ada tidak pernah ditimpa.
const PROYEK = [
  ['CLAUDE.md', 'CLAUDE.md'],
  ['AGENTS.md', 'AGENTS.md'],
  ['settings.json', '.claude/settings.json'],
  ['gitignore', '.gitignore'],
  ['env.example', '.env.example'],
];
function siapkanAturan(folder) {
  return PROYEK.map(([asal, tujuan]) => {
    const lokasi = join(folder, tujuan);
    if (existsSync(lokasi)) return `${tujuan} sudah ada, tidak ditimpa. Gabungkan sendiri dengan ${join(ASET, 'proyek', asal)}`;
    mkdirSync(dirname(lokasi), { recursive: true });
    copyFileSync(join(ASET, 'proyek', asal), lokasi);
    return `${tujuan} dibuat`;
  });
}

function utama([folder, tujuan, ...sisa]) {
  const pilihan = ['semua', 'uji', 'uji-orang', 'aturan-ai', ...TAHAP.map((t) => t.id)];
  if (!folder || !pilihan.includes(tujuan)) {
    throw new Salah(`Pakai: node siapkan.mjs <folder proyek> <tahap> [--hanya id,id]\nTahap: ${pilihan.join(', ')}`);
  }
  if (sisa.length && sisa[0] !== '--hanya') throw new Salah(`Pilihan tidak dikenal: ${sisa[0]}`);
  const hanya = sisa[1]?.split(',').filter(Boolean);
  if (sisa.length && !hanya?.length) throw new Salah('--hanya harus diikuti ID kejadian, dipisah koma');
  if (tujuan === 'aturan-ai') return siapkanAturan(folder);
  const toko = bacaToko(folder);
  if (tujuan === 'uji' || tujuan === 'uji-orang') {
    if (hanya) throw new Salah(`--hanya tidak berlaku untuk ${tujuan}`);
    const laporan = tujuan === 'uji' ? siapkanUji(folder, toko) : siapkanOrang(folder, toko);
    tulisPeta(folder, toko);
    return [laporan, 'play/peta.html diperbarui'];
  }
  const tahap = TAHAP.filter((t) => tujuan === 'semua' || t.id === tujuan);
  if (hanya && tahap.length > 1) throw new Salah('--hanya dipakai untuk satu tahap');
  const laporan = tahap.map((t) => siapkanTahap(folder, toko, t, hanya));
  if (tujuan === 'semua') laporan.push(siapkanOrang(folder, toko));
  if (tujuan === 'semua' && existsSync(join(folder, 'rancangan', 'uji.md'))) laporan.push(siapkanUji(folder, toko));
  tulisPeta(folder, toko);
  return [...laporan, 'play/peta.html diperbarui'];
}

try {
  console.log(utama(process.argv.slice(2)).join('\n'));
} catch (error) {
  if (!(error instanceof Salah)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
