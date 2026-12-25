// Menyiapkan halaman permainan untuk satu atau beberapa tahap.
// Pakai: node siapkan.mjs <folder proyek> <cepat|saran|tahap|gaya|data|aman|uji|uji-orang|semua|aturan-ai> [--hanya id,id]
//
// Isi toko dibaca dari <folder proyek>/play/toko.json. Untuk setiap tahap ditulis
// index.html (mesin, selalu diperbarui) dan model.js (isi toko, tidak pernah ditimpa).
// Tahap yang punya bagian kedua juga mendapat halamannya: pilah (kebutuhan) desain (tampilan dan design system), atau rancang (database dan backend).
// cepat membuat play/cepat/, satu halaman berisi lima kejadian untuk jalur "Cepat jadi".
// Aplikasi yang bukan toko: tanpa toko.json, cepat, saran, dan uji memakai play/aplikasi.json. Isi play/cepat/ ditulis ulang setiap kali.
// saran menulis di layar semua keputusan yang belum ada di SPEC.md, diisi dengan saran. Tidak mengubah file.
// uji membuat play/uji/ dari SPEC.md dan rancangan/uji.md, ditulis ulang setiap kali.
// uji-orang membuat play/orang/, yaitu toko yang bisa diklik untuk dicoba orang lain.
// gaya membuat play/gaya/, permainan design system untuk aplikasi apa saja. Tidak membutuhkan toko.json.
// data membuat play/data/, permainan database dan query cepat untuk aplikasi apa saja. Isinya dari play/aplikasi.json, atau dari toko.json.
// aman membuat play/aman/, permainan backend dan keamanan untuk aplikasi apa saja, dengan isi yang sama.
// --hanya memilih sebagian kejadian. Menjalankannya lagi hanya bisa menambah kejadian.
// play/peta.html (daftar semua tahap) dan play/bahasa.js (Indonesia dan Inggris) ditulis ulang setiap kali.
// Kode keluar 0 = siap, 1 = ada yang harus diperbaiki.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import { ASET, Salah, bacaAplikasi, bacaModel, bacaToko, buatModel, buatModelCepat, daftarId, punyaToko } from './model.mjs';
import { saranBelumDicatat } from './saran.mjs';
import { NAMA_LANJUTAN, TAHAP, folderTahap } from './tahap.mjs';
import { JENIS, bacaKasus, cekKasus, daftarKebutuhan, kodeKebutuhan } from './uji.mjs';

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
    if (!existsSync(isi)) writeFileSync(isi, buatModel(toko, tahap, { isi: tahap.isiLanjutan ?? tahap.lanjutan, nama: NAMA_LANJUTAN[tahap.lanjutan] }));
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
  return `${folderTahap(tahap.id)}/index.html siap dimainkan (${daftarId(bacaModel(model)).length} ${tahap.mesin === 'pilihan.html' ? 'pilihan' : 'kejadian'})`;
}

function siapkanCepat(folder, toko, umum) {
  if (umum && !toko.khas?.length) {
    throw new Salah('play/aplikasi.json belum punya "khas". Tulis satu sampai tiga kejadian dari cerita pengguna, karena itu yang membuat rancangannya cocok dengan aplikasinya. Polanya ada di references/jalur-aplikasi.md');
  }
  const tujuan = join(folder, 'play', 'cepat');
  const model = join(tujuan, 'model.js');
  mkdirSync(tujuan, { recursive: true });
  copyFileSync(join(ASET, 'index.html'), join(tujuan, 'index.html'));
  if (umum || !existsSync(model)) writeFileSync(model, buatModelCepat(toko, umum));
  return `play/cepat/index.html siap dimainkan (${daftarId(bacaModel(model)).length} kejadian)`;
}

// Halaman uji. Kebutuhan yang kasusnya belum lengkap tetap ditampilkan, supaya terlihat mana yang kurang.
// rancangan/uji.en.md boleh ada: isinya kebutuhan dan kasus yang sama dalam bahasa Inggris.
function siapkanUji(folder, toko, umum) {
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
    ...(umum ? { umum } : { peta: '../peta.html' }),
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
      lanjutan: ada && lanjutan && existsSync(lanjutan) ? { alamat: `${t.id === 'database' ? '' : `${t.id}/`}${t.lanjutan}.html`, id: daftarId(bacaModel(lanjutan)) } : null,
    };
  });
  const cepat = join(folder, 'play', 'cepat', 'model.js');
  const data = JSON.stringify({ toko: { nama: toko.nama, warna: toko.warna }, cepat: existsSync(cepat) ? daftarId(bacaModel(cepat)) : null, tahap: daftar, uji: ujiUntukPeta(folder), orang: existsSync(join(folder, 'play', 'orang', 'orang.js')) }).replaceAll('<', '\\u003c');
  const halaman = readFileSync(join(ASET, 'peta.html'), 'utf8').replace('/*DATA*/null', () => data);
  writeFileSync(join(folder, 'play', 'peta.html'), halaman);
  tulisBahasa(folder, toko.bahasa);
}
function tulisBahasa(folder, awal = 'id') {
  const bahasa = readFileSync(join(ASET, 'bahasa.js'), 'utf8');
  writeFileSync(join(folder, 'play', 'bahasa.js'), bahasa.replace("var AWAL = 'id';", `var AWAL = '${awal}';`));
}
// Design system berguna untuk aplikasi apa saja, jadi halaman ini tidak bertanya soal toko.
function siapkanGaya(folder) {
  const tujuan = join(folder, 'play', 'gaya');
  mkdirSync(tujuan, { recursive: true });
  copyFileSync(join(ASET, 'gaya.html'), join(tujuan, 'index.html'));
  tulisBahasa(folder, punyaToko(folder) ? bacaToko(folder).bahasa : existsSync(join(folder, 'play', 'aplikasi.json')) ? bacaAplikasi(folder).bahasa : undefined);
  return ['play/gaya/index.html siap dimainkan'];
}
// Database dan backend untuk aplikasi apa saja. Bukan salah satu tahap toko, jadi tidak dihitung di peta.
const UMUM = { data: 'Database', aman: 'Backend' };
function siapkanUmum(folder, id, hanya) {
  const aplikasi = bacaAplikasi(folder);
  const peta = punyaToko(folder);
  const laporan = siapkanTahap(folder, aplikasi, { id, nama: UMUM[id], mesin: 'index.html', umum: true, peta }, hanya);
  if (peta) tulisPeta(folder, bacaToko(folder));
  else tulisBahasa(folder, aplikasi.bahasa);
  return [laporan];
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

// Aplikasi yang bukan toko punya jalan utama yang sama: cepat, saran, lalu uji. Sepuluh tahapnya bercerita tentang toko.
function siapkanAplikasi(folder, tujuan, hanya) {
  const aplikasi = bacaAplikasi(folder);
  if (hanya) throw new Salah(`--hanya tidak berlaku untuk ${tujuan}`);
  if (tujuan === 'saran') return saranBelumDicatat(folder, aplikasi, true);
  const halaman = { cepat: siapkanCepat, uji: siapkanUji }[tujuan];
  if (!halaman) throw new Salah(`"${tujuan}" bercerita tentang toko. Untuk aplikasi ini pakai: cepat, saran, uji, gaya, data, atau aman`);
  const laporan = halaman(folder, aplikasi, true);
  tulisBahasa(folder, aplikasi.bahasa);
  return [laporan];
}

function utama([folder, tujuan, ...sisa]) {
  const pilihan = ['cepat', 'saran', 'semua', 'uji', 'uji-orang', 'aturan-ai', 'gaya', ...Object.keys(UMUM), ...TAHAP.map((t) => t.id)];
  if (!folder || !pilihan.includes(tujuan)) {
    throw new Salah(`Pakai: node siapkan.mjs <folder proyek> <tahap> [--hanya id,id]\nTahap: ${pilihan.join(', ')}`);
  }
  if (sisa.length && sisa[0] !== '--hanya') throw new Salah(`Pilihan tidak dikenal: ${sisa[0]}`);
  const hanya = sisa[1]?.split(',').filter(Boolean);
  if (sisa.length && !hanya?.length) throw new Salah('--hanya harus diikuti ID kejadian, dipisah koma');
  if (tujuan === 'aturan-ai') return siapkanAturan(folder);
  if (tujuan === 'gaya') {
    if (hanya) throw new Salah('--hanya tidak berlaku untuk gaya');
    return siapkanGaya(folder);
  }
  if (UMUM[tujuan]) return siapkanUmum(folder, tujuan, hanya);
  if (!punyaToko(folder) && existsSync(join(folder, 'play', 'aplikasi.json'))) return siapkanAplikasi(folder, tujuan, hanya);
  const toko = bacaToko(folder);
  const halaman = { cepat: siapkanCepat, uji: siapkanUji, 'uji-orang': siapkanOrang }[tujuan];
  if (hanya && (halaman || tujuan === 'saran')) throw new Salah(`--hanya tidak berlaku untuk ${tujuan}`);
  if (tujuan === 'saran') return saranBelumDicatat(folder, toko);
  if (halaman) {
    const laporan = halaman(folder, toko);
    tulisPeta(folder, toko);
    return [laporan, 'play/peta.html diperbarui'];
  }
  const tahap = TAHAP.filter((t) => tujuan === 'semua' || t.id === tujuan);
  if (hanya && tahap.length > 1) throw new Salah('--hanya dipakai untuk satu tahap');
  const laporan = tahap.map((t) => siapkanTahap(folder, toko, t, hanya));
  if (tujuan === 'semua') laporan.push(siapkanCepat(folder, toko), siapkanOrang(folder, toko));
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
