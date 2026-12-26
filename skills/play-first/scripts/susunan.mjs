// Susunan kode untuk aplikasi apa saja: memilih bentuknya, menuliskannya, lalu menjaga batasnya.
// Pakai: node susunan.mjs <folder proyek> kenali
//        node susunan.mjs <folder proyek> mulai --fitur pesanan,jadwal [--kode backend] [--bahasa ...] [--kerangka ...] [--ukuran kecil|sedang|besar] [--ekor .xx]
//        node susunan.mjs <folder proyek> cek
//
// kenali menyebut bahasa proyek dan panduan mana yang perlu dibaca. Tidak mengubah file.
// mulai menulis rancangan/struktur-kode.md. File yang sudah ada tidak ditimpa.
// cek membandingkan kode dengan struktur-kode.md. Yang dibaca hanya teks kodenya, kodenya tidak dijalankan.
// Bahasa tanpa lembar sendiri tetap bisa, tetapi arah panggilannya tidak bisa diperiksa dan disebut BELUM DIUJI.
// Kode keluar 0 = LULUS, 1 = GAGAL atau perintahnya salah, 2 = belum ada kode atau belum semuanya bisa diperiksa.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { dijalankanLangsung, jalankan } from './galat.mjs';
import { Salah, bacaAplikasi, punyaToko } from './model.mjs';
import { BAHASA, BAHASA_LAIN, ISI, bacaTsconfig, infoBahasa, namaBaku, pembaca, pisahkan } from './susunan-bahasa.mjs';
import { kosong, tabel } from './uji.mjs';

const BERKAS = 'rancangan/struktur-kode.md';
const PERAN = ['mulai', 'pintu', 'halaman', 'muka', 'aturan', 'data', 'model', 'fitur', 'umum'];
const UKURAN = ['kecil', 'sedang', 'besar'];
const LEWATI = /^(?:\..*|node_modules|vendor|target|dist|build|out|coverage|__pycache__|venv|tests?|uji|tes|storage)$/;
const PENGATURAN = /(?:^|\/)[\w.-]+\.config\.[cm]?[jt]s$|\.d\.ts$/;
// Pengecualian menyebut satu jenis saja, supaya izin untuk JavaScript lama tidak ikut meloloskan arah yang salah.
const JENIS_SALAH = ['javascript', 'tipe', 'tempat', 'arah', 'database', 'web'];
const BARIS_PANJANG = 300;
const BARIS_KEMBAR = 8;
const KEMBAR_DISEBUT = 5;

const baca = (lokasi) => (existsSync(lokasi) ? readFileSync(lokasi, 'utf8') : null);
const tanpaTanda = (sel) => (sel ?? '').replaceAll('`', '').trim();

// ---------- Rancangan ----------
// `{fitur}` berarti satu nama, `*` berarti apa saja di dalam satu nama, dan garis miring di akhir berarti seluruh isi folder.
function keRegex(tempat) {
  let sudah = false;
  const isi = tempat.replace(/^\.\//, '').replace(/[.+^$()|[\]\\]/g, '\\$&').replace(/\{fitur\}|\*/g, (x) => {
    if (x === '*') return '[^/]*';
    if (sudah) return '[^/]*';
    sudah = true;
    return '(?<fitur>[^/]+?)';
  });
  return new RegExp(`^${isi}${tempat.endsWith('/') ? '' : '$'}`);
}
export function bacaSusunan(teks) {
  // Peta folder juga punya baris yang diawali "aturan", jadi tabel Aturan dibaca dari bagiannya sendiri.
  const satuTempat = (teks ?? '').split(/^##\s+/m).find((b) => /^satu tempat/i.test(b));
  const baris = (nama) => new RegExp(`^[-*]\\s+${nama}:\\s*(\\S+)`, 'mi').exec(teks ?? '')?.[1].toLowerCase();
  return {
    bahasa: baris('bahasa'), ekor: baris('ekor'), kerangka: baris('kerangka'), ukuran: baris('ukuran'),
    kode: new RegExp('^[-*]\\s+kode:\\s*`?([^`\\s]+)', 'mi').exec(teks ?? '')?.[1] ?? '.',
    peta: tabel(teks, 'Peran').map(([peran, tempat]) => ({ peran: tanpaTanda(peran).toLowerCase(), tempat: tanpaTanda(tempat) })),
    aturan: tabel(satuTempat, 'Aturan').map(([aturan, tempat]) => ({ aturan, tempat: tanpaTanda(tempat) })),
    pengecualian: tabel(teks, 'Tempat').map(([tempat, jenis, alasan]) => ({ tempat: tanpaTanda(tempat), jenis: tanpaTanda(jenis).toLowerCase(), alasan })),
  };
}
// Dipakai juga oleh check-rancangan.mjs. khas adalah ID kejadian dari cerita pengguna.
export function cekSusunan(teks, khas = []) {
  if (teks === null) return [`${BERKAS} belum ada. Buat dengan susunan.mjs <folder proyek> mulai`];
  const { bahasa, ekor, ukuran, peta, aturan, pengecualian } = bacaSusunan(teks);
  const masalah = [];
  if (bahasa === 'javascript') masalah.push('bahasanya JavaScript. Tulis "- bahasa: typescript", karena kode baru selalu TypeScript');
  else if (!bahasa) masalah.push('baris "- bahasa: ..." belum ada');
  else if (!infoBahasa(bahasa, ekor)) masalah.push(`ekor file untuk ${bahasa} belum diketahui. Tambahkan baris "- ekor: .xx"`);
  if (!UKURAN.includes(ukuran)) masalah.push(`baris "- ukuran: ..." harus ${UKURAN.join(', ')}`);
  if (peta.length < 3) masalah.push('tabel "Peran" di Peta folder perlu minimal 3 baris');
  for (const { peran, tempat } of peta) {
    if (!PERAN.includes(peran)) masalah.push(`peran "${peran}" tidak dikenal. Pilih: ${PERAN.join(', ')}`);
    if (kosong(tempat) || tempat === '(isi)') masalah.push(`peran "${peran}" belum punya tempat`);
  }
  if (!peta.some((p) => ['fitur', 'aturan', 'muka', 'model'].includes(p.peran))) masalah.push('Peta folder belum punya tempat untuk aturan usaha (fitur atau aturan)');
  if (aturan.length < 3) masalah.push('tabel "Aturan" di "## Satu tempat untuk satu aturan" perlu minimal 3 baris');
  for (const { aturan: nama, tempat } of aturan) if (kosong(tempat) || /\(isi\)/.test(tempat)) masalah.push(`aturan "${nama}" belum punya tempat`);
  const tertulis = aturan.map((a) => a.aturan).join('\n');
  for (const id of khas) if (!tertulis.includes(`\`${id}\``)) masalah.push(`\`${id}\` belum ada di tabel Aturan, jadi aturan dari cerita pengguna belum punya tempat di kode`);
  for (const { tempat, jenis, alasan } of pengecualian) {
    if (!JENIS_SALAH.includes(jenis)) masalah.push(`pengecualian "${tempat}" harus menyebut satu jenis: ${JENIS_SALAH.join(', ')}`);
    if (kosong(alasan)) masalah.push(`pengecualian "${tempat}" belum punya alasan`);
  }
  return masalah.map((m) => `${BERKAS}: ${m}`);
}

// ---------- Mengenali dan memulai ----------
// Yang dihitung file kodenya, karena banyak bahasa tidak punya berkas penanda yang namanya tetap.
function kenaliLain(folder, ada) {
  const jumlah = (bahasa, kode = '.') => daftarKode(join(folder, kode), infoBahasa(bahasa)).length;
  const [bahasa, banyak] = BAHASA_LAIN.map((b) => [b, jumlah(b)]).sort((a, b) => b[1] - a[1])[0];
  return banyak > (ada ? jumlah(ada.bahasa, ada.kode) : 0) ? { bahasa, kode: '.', kerangka: null, penanda: `${banyak} file ${infoBahasa(bahasa).akhir}` } : ada;
}
const kenali = (folder) => kenaliLain(folder, kenaliPenanda(folder));
function kenaliPenanda(folder) {
  // Folder backend didahulukan, karena akar proyek sering hanya berisi alat bantu.
  const tempat = [...['backend', 'server', 'api'].filter((n) => existsSync(join(folder, n))), '.', ...readdirSync(folder, { withFileTypes: true }).filter((i) => i.isDirectory() && !LEWATI.test(i.name)).map((i) => i.name)];
  // Laravel dan Django sering punya package.json juga untuk tampilannya, jadi TypeScript diperiksa terakhir.
  const urutan = [...Object.keys(BAHASA).filter((b) => b !== 'typescript'), 'typescript'];
  for (const t of tempat) {
    for (const bahasa of urutan) {
      const penanda = BAHASA[bahasa].penanda.filter((p) => existsSync(join(folder, t, p)));
      if (!penanda.length) continue;
      const isi = penanda.map((p) => `${p}\n${readFileSync(join(folder, t, p), 'utf8')}`).join('\n');
      return { bahasa, kode: t, kerangka: BAHASA[bahasa].kenali(isi), penanda: posix.join(t, penanda[0]) };
    }
  }
  return null;
}
const panduan = (bahasa) => `references/${infoBahasa(bahasa, '-').panduan}`;
function laporKenal(folder) {
  const ada = kenali(folder);
  if (!ada) return `Belum ada kode. Sarannya TypeScript, kecuali pengguna atau timnya sudah memakai bahasa lain.\nBaca: ${panduan('typescript')}`;
  const { kode, bahasa } = ada;
  const lama = bahasa === 'typescript' ? daftarKode(join(folder, kode), BAHASA[bahasa]).filter((j) => /\.[cm]?jsx?$/.test(j) && !PENGATURAN.test(j)).length : 0;
  return [`Bahasa: ${infoBahasa(bahasa).nama} (dari ${ada.penanda}), kerangka: ${ada.kerangka ?? 'belum dikenali, lihat sendiri di daftar paketnya'}, folder kode: ${kode}`, `Baca: ${panduan(bahasa)}`,
    'Ikuti susunan yang sudah ada. Tulis folder yang sebenarnya di Peta folder, jangan memindahkan file tanpa diminta.',
    ...(lama ? [`${lama} file masih JavaScript. Kode baru ditulis dengan TypeScript, dan yang lama hanya diubah kalau pengguna setuju.`] : [])].join('\n');
}

// Peran yang dibutuhkan setiap ukuran. Tempatnya diisi dari dokumentasi resmi bahasanya, jadi skrip tidak menebak.
const petaKosong = (ukuran) => ['mulai', 'pintu', ...(ukuran === 'kecil' ? ['fitur'] : ['muka', 'aturan']), 'data', 'umum'].map((peran) => ({ peran, tempat: '(isi)', isi: ISI[peran] }));

const BESAR_MULAI = 9;
function pilihUkuran(jumlah, uang) {
  if (jumlah >= BESAR_MULAI) return ['besar', `ada ${jumlah} fitur`];
  if (jumlah > 3) return ['sedang', `ada ${jumlah} fitur`];
  if (uang) return ['sedang', 'aplikasinya menerima uang'];
  return ['kecil', `hanya ada ${jumlah} fitur dan tidak ada uang`];
}
const PINDAH = {
  kecil: 'Naik ke sedang kalau fiturnya lebih dari 3, aplikasinya mulai menerima uang, atau satu file fitur lewat 300 baris.',
  sedang: `Naik ke besar kalau fiturnya ${BESAR_MULAI} atau lebih, atau ada lebih dari satu tim.`,
  besar: 'Tetap satu aplikasi. Baru dipecah menjadi beberapa layanan kalau ada bagian yang terbukti perlu server sendiri.',
};
const ARAH = {
  kecil: ['pintu → fitur → data', '- Pintu tidak memanggil database langsung.\n- Satu file fitur berisi aturan dan query-nya. Belum perlu lapisan lain.'],
  sedang: ['pintu → aturan → data', '- Pintu tidak memanggil database langsung.\n- Aturan tidak tahu soal web dan tidak berisi query.\n- Fitur lain hanya boleh memakai yang dibuka lewat `muka`.'],
};
function mulai(folder, pilihan) {
  const lokasi = join(folder, BERKAS);
  if (existsSync(lokasi)) throw new Salah(`${BERKAS} sudah ada, tidak ditimpa. Ubah isinya langsung`);
  const fitur = [...new Set((pilihan.fitur ?? '').split(',').map((f) => f.trim()).filter(Boolean))];
  if (!fitur.length) throw new Salah('Sebutkan fiturnya dari PLAN.md, misalnya --fitur akun,jadwal,laporan');
  const aneh = fitur.filter((f) => !/^[a-z][a-z0-9_-]*$/.test(f));
  if (aneh.length) throw new Salah(`Nama fitur memakai huruf kecil tanpa spasi: ${aneh.join(', ')}`);
  const ada = kenali(folder);
  const bahasa = namaBaku(pilihan.bahasa?.toLowerCase()) ?? ada?.bahasa ?? 'typescript';
  const b = infoBahasa(bahasa, pilihan.ekor);
  if (!b) throw new Salah(`Ekor file untuk ${bahasa} belum diketahui. Kalau namanya sudah benar, tambahkan --ekor, misalnya --ekor .xx`);
  const cocok = ada?.bahasa === bahasa;
  const kerangka = pilihan.kerangka?.toLowerCase().replace(/\s+/g, '-') ?? (cocok ? ada.kerangka ?? (b.lain ? null : 'belum-dikenali') : b.kerangka?.[0]);
  if (!kerangka) throw new Salah(`Pilih kerangka ${b.nama} dari dokumentasi resminya, lalu sebutkan dengan --kerangka. Caranya di references/${b.panduan}`);
  const adaPeta = Boolean(b.peta?.[kerangka]);
  const aplikasi = !punyaToko(folder) && existsSync(join(folder, 'play', 'aplikasi.json')) ? bacaAplikasi(folder) : null;
  const uang = aplikasi ? aplikasi.ciri?.uang === true : punyaToko(folder);
  const [saran, alasan] = pilihUkuran(fitur.length, uang);
  const ukuran = pilihan.ukuran ?? saran;
  if (!UKURAN.includes(ukuran)) throw new Salah(`Ukuran: ${UKURAN.join(', ')}`);
  const [arah, penjelasan] = ARAH[ukuran === 'kecil' ? 'kecil' : 'sedang'];
  const kode = pilihan.kode ?? (cocok ? ada.kode : '.');
  const satuBaris = (teks) => teks.replace(/\s+/g, ' ').replaceAll('|', '/').replace(/\.$/, '');
  const aturan = aplikasi?.khas?.length
    ? aplikasi.khas.map((k) => `${satuBaris(k.aturan)} (\`${k.id}\`)`)
    : punyaToko(folder) ? ['Harga dan total', 'Perubahan status pesanan'] : ['Perubahan status'];
  mkdirSync(join(folder, 'rancangan'), { recursive: true });
  writeFileSync(lokasi, `# Struktur kode

- bahasa: ${bahasa}
${b.lain ? `- ekor: ${b.akhir}\n` : ''}- kerangka: ${kerangka}
- ukuran: ${ukuran}
- kode: ${kode}

Ukurannya ${ukuran} karena ${pilihan.ukuran && pilihan.ukuran !== saran ? 'dipilih pengguna' : alasan}. ${PINDAH[ukuran]}

## Peta folder

Fiturnya: ${fitur.join(', ')}. \`{fitur}\` diganti nama fiturnya. Baris yang lebih atas didahulukan.

| Peran | Tempat | Isinya |
|---|---|---|
${(b.lain ? petaKosong(ukuran) : b.peta[kerangka in b.peta ? kerangka : b.kerangka[0]][ukuran]).map((p) => `| ${p.peran} | ${p.tempat === '(isi)' ? p.tempat : `\`${p.tempat}\``} | ${p.isi} |`).join('\n')}

Folder baru dibuat saat ada isinya, bukan disiapkan dari sekarang.

## Satu tempat untuk satu aturan

| Aturan | Tempatnya |
|---|---|
${[...aturan, 'Siapa boleh apa', 'Jam dan tanggal sekarang'].map((a) => `| ${a} | (isi) |`).join('\n')}

## Arah panggilan

${arah}

${penjelasan}

## Tes

1. **Tes aturan**: cepat, tanpa web.
2. **Tes kejadian**: setiap kejadian yang dimainkan dan setiap kasus di \`uji.md\`, dengan database sungguhan.
3. **Tes hak akses**: setiap pintu dipanggil oleh orang yang tidak berhak.
`);
  return [`${BERKAS} dibuat: ${b.nama}, ${kerangka}, ukuran ${ukuran} karena ${alasan}`, `Baca: ${panduan(bahasa)}`,
    'Berikutnya: ganti setiap "(isi)" dengan tempatnya.', ...(adaPeta ? [] : [b.lain ? `Peta foldernya belum diisi. Ambil dari dokumentasi resmi ${kerangka}` : `Peta foldernya memakai bentuk ${b.kerangka[0]}, karena ${kerangka === 'belum-dikenali' ? 'kerangkanya belum dikenali. Tulis nama yang sebenarnya, lalu cocokkan' : `${kerangka} belum punya peta sendiri. Cocokkan`} dengan dokumentasi resminya`]), ...(ada ? ['Sudah ada kode di proyek ini. Cocokkan Peta folder dengan folder yang sebenarnya.'] : [])].join('\n');
}

// ---------- Memeriksa kode ----------
// play/ dan rancangan/ milik play-first, bukan bagian dari aplikasinya.
function daftarKode(akar, { ekor, tes, lain }) {
  const hasil = [];
  (function telusuri(dalam) {
    for (const isi of readdirSync(join(akar, dalam), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const jalan = posix.join(dalam, isi.name);
      if (isi.isDirectory()) { if (!LEWATI.test(isi.name) && !(lain && /^(?:bin|obj|_build|deps)$/.test(isi.name)) && !/^(?:play|rancangan)$/.test(jalan)) telusuri(jalan); } else if (ekor.test(isi.name) && !tes.test(jalan)) hasil.push(jalan);
    }
  }('.'));
  return hasil;
}

const QUERY = /^\s*(?:(?:SELECT|WITH)\s[\s\S]*\sFROM\s|INSERT\s+INTO\s|UPDATE\s+\S+\s+SET\s|DELETE\s+FROM\s|(?:select|with)\s[\s\S]*\sfrom\s+\S+(?:\s+(?:where|order|join|left|group|limit|for)\b|\s*;?\s*$)|insert\s+into\s|update\s+\S+\s+set\s|delete\s+from\s)/;
const TANPA_DATABASE = new Set(['pintu', 'halaman', 'muka', 'aturan']);
const TANPA_WEB = new Set(['muka', 'aturan', 'fitur', 'data', 'model']);

// Satu-satunya tempat arah panggilan diputuskan, untuk semua bahasa.
export function salahArah(dari, ke) {
  if (dari.peran === 'mulai') return null;
  if (ke.peran === 'mulai') return 'berkas yang menyalakan aplikasi tidak dipanggil dari dalam';
  if (dari.peran === 'umum') return ke.peran === 'umum' ? null : 'bagian umum tidak boleh bergantung pada fitur atau database';
  if (ke.peran === 'pintu' && dari.peran !== 'pintu') return 'arahnya terbalik, pintu yang memanggil aturan';
  if (ke.peran === 'halaman' && dari.peran !== 'halaman') return 'arahnya terbalik, halaman yang memanggil bagian lain';
  if (['pintu', 'halaman'].includes(dari.peran) && ke.peran === 'data') return `${dari.peran} tidak boleh langsung ke database, lewat aturan dulu`;
  if (dari.peran === 'halaman' && ke.peran === 'model') return 'halaman tidak boleh langsung ke database, lewat aturan dulu';
  const milikSendiri = ke.fitur === dari.fitur;
  if (['aturan', 'data'].includes(ke.peran) && !milikSendiri && !(ke.fitur === null && ['data', 'fitur'].includes(dari.peran))) {
    return ke.fitur === null ? 'aturan tidak memegang sambungan database, lewat bagian data dulu' : `isi dalam fitur ${ke.fitur} tidak boleh diambil langsung, lewat muka-nya`;
  }
  return null;
}

// Baris yang sama persis di dua tempat. Baris pendek dan bagian import tidak dihitung.
function kembar(berkas) {
  const pertama = new Map();
  const hasil = new Map();
  for (const { jalan, kode } of berkas) {
    const isi = kode.split('\n').map((teks, i) => ({ teks: teks.trim(), nomor: i + 1 }))
      .filter(({ teks }) => teks.length > 3 && !/^(?:import|from|use|package|export \{|\} from)\b/.test(teks));
    for (let i = 0; i + BARIS_KEMBAR <= isi.length; i += 1) {
      const kunci = isi.slice(i, i + BARIS_KEMBAR).map((x) => x.teks).join('\n');
      const lain = pertama.get(kunci);
      if (!lain) pertama.set(kunci, { jalan, nomor: isi[i].nomor });
      else if (lain.jalan !== jalan && !hasil.has(`${lain.jalan} ${jalan}`)) hasil.set(`${lain.jalan} ${jalan}`, `${lain.jalan}:${lain.nomor} dan ${jalan}:${isi[i].nomor}`);
    }
  }
  const semua = [...hasil.values()].map((k) => `${k}: isinya sama. Kalau aturannya satu, tulis di satu tempat`);
  return semua.length > KEMBAR_DISEBUT ? [...semua.slice(0, KEMBAR_DISEBUT), `${semua.length - KEMBAR_DISEBUT} pasangan file lain juga punya isi yang sama`] : semua;
}

function cekTypescript(akar) {
  const pilihan = bacaTsconfig(akar);
  if (!pilihan) return ['tsconfig.json belum ada atau tidak bisa dibaca'];
  return pilihan.compilerOptions?.strict === true ? [] : ['tsconfig.json harus berisi "strict": true, supaya TypeScript benar-benar memeriksa'];
}

function cek(folder) {
  const teks = baca(join(folder, BERKAS));
  const rancangan = cekSusunan(teks).filter((m) => !/aturan ".*" belum punya tempat/.test(m));
  if (rancangan.length) throw new Salah(`GAGAL\n- ${rancangan.join('\n- ')}`);
  const { bahasa, ekor, kode, peta, aturan, pengecualian } = bacaSusunan(teks);
  const info = infoBahasa(bahasa, ekor);
  const akar = join(folder, kode);
  const semua = existsSync(akar) ? daftarKode(akar, info) : [];
  if (!semua.length) return { kode: 2, laporan: [`BELUM DIUJI: belum ada kode ${info.nama} di folder "${kode}"`] };

  const pola = peta.map((p) => ({ ...p, regex: keRegex(p.tempat) }));
  // JavaScript lama diperiksa seperti TypeScript yang akan menggantikannya.
  const tempati = (jalan) => {
    const kelak = bahasa === 'typescript' ? jalan.replace(/\.([cm]?)js(x?)$/, '.$1ts$2') : jalan;
    for (const p of pola) {
      const cocok = p.regex.exec(jalan) ?? p.regex.exec(kelak);
      if (cocok) return { peran: p.peran, fitur: cocok.groups?.fitur ?? null };
    }
    return null;
  };
  const izin = pengecualian.map((p) => ({ ...p, regex: keRegex(p.tempat) }));
  const gagal = [];
  const boleh = new Map();
  const salah = (jalan, jenis, pesan) => {
    const i = izin.find((x) => x.jenis === jenis && x.regex.test(jalan));
    if (i) boleh.set(i, (boleh.get(i) ?? 0) + 1);
    else gagal.push(`${jalan}: ${pesan}`);
  };

  const bacaImpor = info.lain ? () => ({ luar: [], dalam: [] }) : pembaca(bahasa, akar, semua);
  const berkas = semua.filter((j) => !PENGATURAN.test(j)).map((jalan) => ({ jalan, ...pisahkan(readFileSync(join(akar, jalan), 'utf8'), info.lain ? (info.pagar ? 'pagar' : 'umum') : bahasa) })).filter((b) => b.kode.trim());
  const dipakai = new Set();
  for (const b of berkas) {
    const { jalan, petik, tanpaPetik } = b;
    if (bahasa === 'typescript') {
      if (/\.[cm]?jsx?$/.test(jalan)) salah(jalan, 'javascript', 'masih JavaScript, tulis dengan TypeScript');
      else if (/(?::|\bas|<|,|\|)\s*any\b(?!\s*[:(=])/.test(tanpaPetik)) salah(jalan, 'tipe', 'memakai "any", jadi TypeScript berhenti memeriksa di sana. Tulis bentuk datanya, atau "unknown" lalu periksa');
      if (/@ts-(?:ignore|nocheck)\b/.test(readFileSync(join(akar, jalan), 'utf8'))) salah(jalan, 'tipe', 'mematikan pemeriksaan TypeScript');
    }
    const dari = tempati(jalan);
    const { luar, dalam } = bacaImpor(b);
    dalam.forEach((d) => dipakai.add(d));
    b.dari = dari;
    if (!dari) {
      salah(jalan, 'tempat', 'tidak punya tempat di Peta folder. Pindahkan, atau tambahkan tempatnya beserta perannya');
      continue;
    }
    for (const d of new Set(dalam)) {
      const ke = d === jalan ? null : tempati(d);
      const pesan = ke && salahArah(dari, ke);
      if (pesan) salah(jalan, 'arah', `memanggil ${d}. ${pesan[0].toUpperCase()}${pesan.slice(1)}`);
    }
    const paketData = luar.find((n) => info.database.test(n));
    const paketWeb = luar.find((n) => info.web.test(n));
    if (TANPA_DATABASE.has(dari.peran) && paketData) salah(jalan, 'database', `peran ${dari.peran} memakai ${paketData}. Urusan database hanya di bagian data`);
    else if (TANPA_DATABASE.has(dari.peran) && petik.some((p) => QUERY.test(p))) salah(jalan, 'database', `peran ${dari.peran} berisi query. Pindahkan ke bagian data`);
    if (TANPA_WEB.has(dari.peran) && paketWeb) salah(jalan, 'web', `peran ${dari.peran} memakai ${paketWeb}. Urusan web hanya di bagian pintu`);
  }
  if (berkas.some((b) => /\.[cm]?tsx?$/.test(b.jalan))) gagal.push(...cekTypescript(akar));

  // Tanda-tanda, bukan bukti. Hanya orang yang bisa memutuskan apakah dua potong yang mirip memang aturan yang sama.
  const lihat = [
    ...berkas.map((b) => [b.jalan, b.kode.split('\n').filter((x) => x.trim()).length]).filter(([, n]) => n > BARIS_PANJANG).map(([j, n]) => `${j}: ${n} baris. Apakah masih mengurus satu hal?`),
    ...kembar(berkas.filter((b) => !/(?:^|\/)migrat\w*\//i.test(b.jalan))),
    ...(['typescript', 'python'].includes(bahasa) ? berkas.filter((b) => ['fitur', 'aturan', 'data', 'umum'].includes(b.dari?.peran) && !dipakai.has(b.jalan)).map((b) => `${b.jalan}: tidak dipakai file lain. Kalau belum dibutuhkan, hapus`) : []),
  ];
  const belumAda = aturan.filter(({ tempat }) => /\(isi\)/.test(tempat) || !existsSync(join(akar, tempat))).map(({ aturan: nama, tempat }) => `${nama}: ${tempat}`);
  const belumPenuh = `BELUM DIUJI arah panggilan antarfitur: skrip ini belum bisa membaca import ${info.nama}. ${info.alat ? `Pasang ${info.alat} setelah pengguna setuju` : 'Cari alat penjaga batas yang resmi'}, atau periksa sendiri satu per satu dan sebutkan hasilnya`;
  return {
    kode: gagal.length ? 1 : info.lain ? 2 : 0,
    laporan: [
      ...gagal.map((g) => `GAGAL ${g}`),
      ...izin.map((i) => (boleh.has(i) ? `BOLEH ${i.tempat} (${i.jenis}): ${boleh.get(i)} hal, ${i.alasan}` : `PERLU DILIHAT pengecualian ${i.tempat} (${i.jenis}) tidak dipakai lagi. Hapus barisnya`)),
      ...lihat.map((l) => `PERLU DILIHAT ${l}`),
      ...belumAda.map((b) => `BELUM ADA tempat aturan ${b}`),
      ...(info.lain ? [belumPenuh] : []),
      gagal.length ? `GAGAL: ${gagal.length} hal dari ${berkas.length} file` : info.lain ? `BARU SEBAGIAN: tempat ${berkas.length} file cocok, dan tidak ada query yang salah tempat` : `LULUS: ${berkas.length} file mengikuti ${BERKAS}`,
    ],
  };
}

function utama([folder, perintah, ...sisa]) {
  const pakai = new Salah('Pakai: node susunan.mjs <folder proyek> kenali\n       node susunan.mjs <folder proyek> mulai --fitur a,b [--kode folder] [--bahasa ...] [--kerangka ...] [--ukuran ...] [--ekor .xx]\n       node susunan.mjs <folder proyek> cek');
  if (!folder || !existsSync(folder) || !['kenali', 'mulai', 'cek'].includes(perintah)) throw pakai;
  if (perintah !== 'mulai' && sisa.length) throw pakai;
  if (perintah === 'kenali') return { kode: 0, laporan: [laporKenal(folder)] };
  if (perintah === 'cek') return cek(folder);
  const pilihan = {};
  for (let i = 0; i < sisa.length; i += 2) {
    const nama = /^--(fitur|kode|bahasa|kerangka|ukuran|ekor)$/.exec(sisa[i])?.[1];
    if (!nama || !sisa[i + 1]) throw pakai;
    pilihan[nama] = sisa[i + 1];
  }
  return { kode: 0, laporan: [mulai(folder, pilihan)] };
}

if (dijalankanLangsung(import.meta.url)) {
  jalankan(utama);
}
