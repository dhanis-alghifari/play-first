// Pengecek seluruh rancangan play-first.
// Pakai: node check-rancangan.mjs <folder proyek> [--jalur cepat|lengkap|coba-dulu]
//
// Tanpa --jalur, jalurnya dibaca dari baris "- jalur: ..." di SPEC.md. Kalau tidak ada, dianggap lengkap.
// Memeriksa setiap tahap yang sudah dimulai: permainannya benar, keputusannya tercatat,
// dokumennya lengkap, dan semuanya saling menunjuk (kebutuhan -> halaman, backend, database, tes).
// Setiap kebutuhan juga harus punya kasus uji positif, negatif, dan batas yang sudah dimainkan.
// Di jalur cepat hanya lima kejadian yang dimainkan. Keputusan lain boleh memakai saran, tetapi harus tercatat.
// Aplikasi yang bukan toko (play/aplikasi.json tanpa toko.json) memakai jalur cepat juga, dan kejadian khasnya harus punya tempat di PLAN.md.
// Yang diperiksa adalah rancangan, bukan aplikasi jadinya.
// Kode keluar 0 = DITERIMA, 1 = DITOLAK, 2 = belum semua tahap selesai.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { cekBentukToken, cekKontras, warnaToken } from './token.mjs';
import { MINIMAL_ORANG, cekOrang } from './orang.mjs';
import { bacaAplikasi, bacaToko, daftarId, isiAplikasi, punyaToko } from './model.mjs';
import { belumDicatat, keputusan, wajibSekarang } from './saran.mjs';
import { COBA_DULU, NAMA_UTAMA, TAHAP, folderTahap, idHalaman } from './tahap.mjs';
import { bacaKasus, belumDimainkan, cekKasus, daftarKebutuhan, kosong, tabel } from './uji.mjs';
import { jelaskanRelasi, relasiTanpaIndex } from './relasi.mjs';
import { cekSusunan } from './susunan.mjs';
import { jelaskanGalat } from './galat.mjs';

const CHECK_PLAY = fileURLToPath(new URL('./check-play.mjs', import.meta.url));

const PENGAMAN = [
  'akses-milik-sendiri', 'peran-dicek', 'harga-dari-server', 'login-dibatasi', 'password-di-hash', 'sesi-aman',
  'isian-dicek', 'unggahan-dibatasi', 'kabar-pembayaran-asli', 'rahasia-di-luar-kode', 'data-pribadi-seperlunya',
  'catatan-kejadian', 'cadangan-diuji', 'paket-dicek', 'https-dan-header', 'pesan-error-netral',
];
// Pengaman yang melindungi uang, akun, dan data pembeli tidak boleh ditandai "tidak berlaku".
const PENGAMAN_POKOK = new Set(PENGAMAN.filter((id) => id !== 'unggahan-dibatasi'));

// Aplikasi yang bukan toko boleh melewati pengaman yang memang tidak punya bahan, sesuai cirinya.
function bolehDilewati({ akun = true, pengelola = true, uang = false } = {}) {
  return new Set([
    ...(akun ? [] : ['akses-milik-sendiri', 'login-dibatasi', 'password-di-hash', 'sesi-aman']),
    ...(akun && pengelola ? [] : ['peran-dicek']),
    ...(uang ? [] : ['kabar-pembayaran-asli']),
    ...(akun || uang ? [] : ['harga-dari-server']),
  ]);
}

const RAHASIA = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\bAKIA[0-9A-Z]{16}\b/, /\bgh[pousr]_[A-Za-z0-9]{36,}\b/, /\bgithub_pat_[A-Za-z0-9_]{40,}\b/,
  /\bsk_(?:live|test)_[A-Za-z0-9]{16,}\b/, /\bsk-(?:ant|proj)-[A-Za-z0-9_-]{20,}/, /\b(?:SB-)?Mid-server-[A-Za-z0-9_-]{16,}/, /\bxnd_(?:production|development)_[A-Za-z0-9]{20,}/,
  /\bxox[abprs]-[A-Za-z0-9-]{20,}/, /\bAIza[A-Za-z0-9_-]{35}\b/, /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^:\s/]+:[^@\s]{4,}@/,
];

// ---------- Membaca file ----------
function baca(folder, nama) {
  const lokasi = join(folder, nama);
  return existsSync(lokasi) ? readFileSync(lokasi, 'utf8') : null;
}
function cekTabel(teks, nama, kolomPertama, { baris: minimal, kolom }) {
  if (teks === null) return [`${nama} belum ada`];
  const isi = tabel(teks, kolomPertama);
  if (isi.length < minimal) return [`${nama}: tabel "${kolomPertama}" perlu minimal ${minimal} baris`];
  return isi
    .filter((sel) => sel.length < kolom || sel.slice(0, kolom).some(kosong))
    .map((sel) => `${nama}: baris "${sel[0] || '(tanpa nama)'}" belum lengkap`);
}
// Judul harus ada dan bagian di bawahnya tidak boleh kosong.
function cekBagian(teks, nama, daftar) {
  if (teks === null) return [`${nama} belum ada`];
  const bagian = new Map(teks.split(/^##\s+/m).slice(1).map((b) => {
    const [judul, ...isi] = b.split('\n');
    return [judul.trim().toLowerCase(), isi.join('\n').trim()];
  }));
  return daftar.filter((judul) => !bagian.get(judul.toLowerCase())).map((judul) => `${nama}: bagian "## ${judul}" belum ada atau kosong`);
}

const kebutuhan = (spec) => daftarKebutuhan(spec).map((k) => k.id);

// ---------- Permainan ----------
function cekKejadian(folder, id) {
  const hasil = spawnSync(process.execPath, [CHECK_PLAY, folder, id], { encoding: 'utf8', timeout: 20_000 });
  const baris = `${hasil.stdout}${hasil.stderr}`.trim().split('\n');
  return hasil.status === 0 ? [] : baris.map((b) => b.replace(/^DITOLAK:?\s*/, ''));
}
function cekPermainan(folder, tahap, spec) {
  if (tahap.mesin === 'index.html') return cekKejadian(folder, tahap.id);
  const lokasi = join(folder, folderTahap(tahap.id), 'model.js');
  let id;
  try {
    const konteks = vm.createContext({});
    vm.runInContext(readFileSync(lokasi, 'utf8'), konteks, { filename: lokasi, timeout: 5000 });
    id = daftarId(konteks[NAMA_UTAMA[tahap.mesin]]);
  } catch (error) {
    return [`model.js tidak bisa dibaca: ${error?.message ?? error}`];
  }
  const tercatat = keputusan(spec);
  return id.filter((x) => !tercatat.has(x)).map((x) => `${x}: keputusan tidak tercatat di SPEC.md`);
}

// ---------- Isi setiap tahap ----------
// NFR harus bisa dicek: ada angkanya, atau ada batas yang tegas seperti "setiap", "hanya", dan "tidak".
const TERUKUR = /\d|\b(?:setiap|semua|hanya|selalu|tidak|tanpa|every|each|all|only|always|never|not|no|without)\b/i;
// Isi halaman bagian 2, atau null kalau halamannya belum disiapkan.
function bacaBagianDua(folder, tahap, berkas, nama) {
  const lokasi = join(folder, 'play', tahap, berkas);
  if (!existsSync(lokasi)) return null;
  const konteks = vm.createContext({});
  vm.runInContext(readFileSync(lokasi, 'utf8'), konteks, { filename: lokasi, timeout: 5000 });
  return konteks[nama];
}
// daftarId menerima keputusan yang tercatat dan mengembalikan ID yang wajib ada di SPEC.md.
function cekBagianDua(folder, spec, tahap, berkas, nama, daftarId) {
  try {
    const isi = bacaBagianDua(folder, tahap, berkas, nama);
    if (!isi) return [];
    const tercatat = keputusan(spec);
    const kurang = [...new Set(daftarId(isi, tercatat))].filter((id) => !tercatat.has(id));
    return kurang.length ? [`bagian 2 (${berkas.replace('.js', '.html')}) belum tercatat di SPEC.md: ${kurang.join(', ')}`] : [];
  } catch (error) {
    return [`${berkas} tidak bisa dibaca: ${error?.message ?? error}`];
  }
}
const cekPilah = (folder, spec) => cekBagianDua(folder, spec, 'kebutuhan', 'pilah.js', 'PlayPilah', (isi) => [...isi.kartu, ...isi.ukuran].map((x) => x.id));
const cekKeadaan = (folder, spec) => cekBagianDua(folder, spec, 'design-system', 'desain.js', 'PlayDesain', (isi) => isi.kejadian.map((x) => x.id));
const cekRancang = (folder, spec, tahap) => cekBagianDua(folder, spec, folderTahap(tahap).replace(/^play\/?/, ''), 'rancang.js', 'PlayRancang', (isi) => isi.langkah.filter((l) => l.id).map((l) => l.id));
// Setiap halaman yang berasal dari kartu wajib harus sudah dilihat di galeri.
const cekGaleri = (folder, spec) => cekBagianDua(folder, spec, 'tampilan', 'desain.js', 'PlayDesain', (_, tercatat) => (bacaBagianDua(folder, 'kebutuhan', 'pilah.js', 'PlayPilah')?.kartu ?? [])
  .filter((k) => wajibSekarang(k, tercatat))
  .map((k) => idHalaman(k.halaman)));
function cekKebutuhan({ folder, spec }) {
  if (spec === null) return ['SPEC.md belum ada'];
  const id = kebutuhan(spec);
  const masalah = [];
  if (!id.some((x) => x.startsWith('FR'))) masalah.push('SPEC.md belum punya kebutuhan fungsional, contohnya "- FR-1: Pembeli bisa ..."');
  if (!id.some((x) => x.startsWith('NFR'))) masalah.push('SPEC.md belum punya kebutuhan mutu, contohnya "- NFR-1 Cepat: ..."');
  for (const x of new Set(id.filter((v, i) => id.indexOf(v) !== i))) masalah.push(`${x} dipakai lebih dari sekali di SPEC.md`);
  for (const [, nama, kalimat] of spec.matchAll(/^\s*[-*]\s+\**(NFR-\d+)\b(.*)$/gm)) {
    if (!TERUKUR.test(kalimat)) masalah.push(`${nama} belum punya ukuran yang bisa dicek, contohnya "tampil dalam 3 detik di HP"`);
  }
  return [...masalah, ...cekPilah(folder, spec)];
}

function cekTampilan({ folder, spec }) {
  const nama = 'rancangan/tampilan.md';
  const teks = baca(folder, nama);
  const masalah = [...cekTabel(teks, nama, 'Situs', { baris: 3, kolom: 3 }), ...(teks === null ? [] : cekTabel(teks, nama, 'Halaman', { baris: 3, kolom: 6 }))];
  const tanpaTautan = tabel(teks, 'Situs').filter((sel) => !/https?:\/\/[^\s)]+/.test(sel.join(' ')));
  return [...masalah, ...tanpaTautan.map((sel) => `${nama}: referensi "${sel[0]}" belum punya tautan`), ...cekGaleri(folder, spec)];
}

function cekDesignSystem({ folder, spec }) {
  const masalah = cekTabel(baca(folder, 'rancangan/design-system.md'), 'rancangan/design-system.md', 'Komponen', { baris: 5, kolom: 3 });
  const teks = baca(folder, 'rancangan/tokens.json');
  if (teks === null) return [...masalah, 'rancangan/tokens.json belum ada'];
  let token;
  try { token = JSON.parse(teks); } catch (error) { return [...masalah, `rancangan/tokens.json tidak bisa dibaca: ${error.message}`]; }
  const warna = (nama) => warnaToken(token, nama);
  for (const nama of ['utama', 'tulisan-di-utama', 'tulisan', 'latar']) {
    if (!warna(nama)) masalah.push(`tokens.json: color.${nama} harus ada dan berbentuk "#rrggbb"`);
  }
  for (const grup of ['font', 'spacing', 'radius']) if (!token[grup]) masalah.push(`tokens.json: grup "${grup}" belum ada`);
  const dipilih = keputusan(spec).get('warna-utama')?.match(/#[0-9a-f]{6}/i)?.[0].toLowerCase();
  if (dipilih && warna('utama') && dipilih !== warna('utama')) masalah.push(`tokens.json: color.utama ${warna('utama')} berbeda dari keputusan warna-utama ${dipilih}`);
  return [...masalah, ...cekKontras(token), ...cekBentukToken(token), ...cekKeadaan(folder, spec)];
}

const namaTabelSql = (sql) => new Set([...(sql ?? '').matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:\w+\.)?"?(\w+)"?/gi)].map((c) => c[1].toLowerCase()));
// Catatan yang ditunjuk harus ada, supaya petanya tidak punya garis yang menuntun ke mana-mana.
function cekPetaCatatan(plan, minimal) {
  const baris = tabel(plan, 'Catatan');
  const nama = 'PLAN.md, bagian Desain database';
  if (baris.length < minimal) return [`${nama}: tabel "Catatan | Isinya | Terhubung ke" perlu minimal ${minimal} baris`];
  const ada = new Set(baris.map(([catatan]) => catatan.replace(/[*`]/g, '').toLowerCase()));
  return baris.flatMap(([catatan, , ke]) => {
    if (kosong(ke)) return [`${nama}: ${catatan} belum menyebut terhubung ke catatan mana. Kalau memang berdiri sendiri, tulis "tidak ada"`];
    if (/^(?:tidak ada|none)\b/i.test(ke)) return [];
    return ke.split(',').map((x) => x.replace(/[*`]/g, '').trim()).filter((x) => !ada.has(x.toLowerCase())).map((x) => `${nama}: ${catatan} terhubung ke "${x}", tetapi catatan itu tidak ada`);
  });
}
function cekDatabase({ folder, spec, plan, sql, aplikasi }) {
  const masalah = cekRancang(folder, spec, 'database');
  if (plan === null) masalah.push('PLAN.md belum ada');
  else if (!/^##\s+.*database/im.test(plan)) masalah.push('PLAN.md: bagian Desain database belum ada');
  else masalah.push(...cekPetaCatatan(plan, aplikasi ? 1 : 3));
  if (sql === null) return [...masalah, 'schema.sql belum ada'];
  if (!namaTabelSql(sql).size) masalah.push('schema.sql belum berisi catatan apa pun');
  if (/\b(?:password|sandi|kata_sandi)\s+(?:text|varchar|char)/i.test(sql)) masalah.push('schema.sql: password harus disimpan sebagai hash, misalnya kolom sandi_hash');
  masalah.push(...relasiTanpaIndex(sql).map(jelaskanRelasi));
  return masalah;
}

function pintuBackend(folder) {
  const pola = /\b(GET|POST|PUT|PATCH|DELETE)\s+(\/[^\s`|]*)/;
  return new Set(tabel(baca(folder, 'rancangan/backend.md'), 'Pintu').map((sel) => sel[0].match(pola)?.slice(1).join(' ')).filter(Boolean));
}
function cekBackend({ folder, spec, plan, sql, aplikasi }) {
  const nama = 'rancangan/backend.md';
  const masalah = cekTabel(baca(folder, nama), nama, 'Pintu', { baris: aplikasi ? 3 : 5, kolom: 4 });
  return [...cekRancang(folder, spec, 'backend'), ...masalah, ...cekKeamanan(folder, aplikasi), ...cekPeta({ folder, spec, plan, sql })];
}

// Setiap halaman tahu pintu mana yang diketuk, dan setiap data punya satu tempat.
const TEMPAT_DATA = /^(?:layar|perangkat|backend)\b/i;
function cekFrontend({ folder }) {
  const nama = 'rancangan/frontend.md';
  const teks = baca(folder, nama);
  if (teks === null) return [`${nama} belum ada`];
  const masalah = [...cekTabel(teks, nama, 'Halaman', { baris: 3, kolom: 4 }), ...cekTabel(teks, nama, 'Data', { baris: 3, kolom: 3 })];
  const pintu = pintuBackend(folder);
  const baris = tabel(teks, 'Halaman');
  for (const [halaman, ...sel] of baris) {
    for (const [, cara, alamat] of sel.join(' ').matchAll(/`(GET|POST|PUT|PATCH|DELETE)\s+([^`]+)`/g)) {
      if (!pintu.has(`${cara} ${alamat.trim()}`)) masalah.push(`${nama}: ${halaman} memakai ${cara} ${alamat.trim()}, tetapi pintu itu tidak ada di rancangan/backend.md`);
    }
  }
  const ada = new Set(baris.map(([halaman]) => halaman.toLowerCase()));
  for (const [halaman] of tabel(baca(folder, 'rancangan/tampilan.md'), 'Halaman')) {
    if (!ada.has(halaman.toLowerCase())) masalah.push(`${nama}: halaman "${halaman}" dari rancangan/tampilan.md belum disambungkan`);
  }
  for (const [data, tempat = ''] of tabel(teks, 'Data')) {
    if (!kosong(tempat) && !TEMPAT_DATA.test(tempat)) masalah.push(`${nama}: "${data}" harus disimpan di layar, perangkat, atau backend`);
    if (/^perangkat\b/i.test(tempat) && /password|kata sandi|kartu kredit/i.test(data)) masalah.push(`${nama}: "${data}" tidak boleh disimpan di perangkat pembeli`);
  }
  return masalah;
}

function cekKeamanan(folder, aplikasi) {
  const boleh = aplikasi ? bolehDilewati(aplikasi.ciri) : new Set();
  const nama = 'rancangan/keamanan.md';
  const teks = baca(folder, nama);
  if (teks === null) return [`${nama} belum ada`];
  const isi = new Map(tabel(teks, 'Pengaman').map((sel) => [sel[0].replaceAll('`', ''), sel]));
  const masalah = [];
  for (const id of PENGAMAN) {
    const [, rancangan, uji, status = ''] = isi.get(id) ?? [];
    if (!isi.has(id)) { masalah.push(`${nama}: pengaman ${id} belum ada`); continue; }
    const pengecualian = /^tidak berlaku:\s*(\S.*)$/i.exec(status);
    if (/^tidak berlaku/i.test(status)) {
      if (!pengecualian) masalah.push(`${nama}: ${id} perlu alasan, contohnya "tidak berlaku: pembeli tidak mengunggah foto"`);
      else if (PENGAMAN_POKOK.has(id) && !boleh.has(id)) masalah.push(`${nama}: ${id} wajib, tidak bisa ditandai tidak berlaku`);
      continue;
    }
    if (kosong(rancangan) || kosong(uji)) masalah.push(`${nama}: ${id} belum punya rancangan atau cara uji`);
    if (status === 'GAGAL') masalah.push(`${nama}: ${id} masih GAGAL`);
    else if (!/^(?:dirancang|LULUS|TERHALANG|BELUM DIUJI)$/.test(status)) masalah.push(`${nama}: status ${id} harus dirancang, LULUS, GAGAL, TERHALANG, BELUM DIUJI, atau tidak berlaku`);
  }
  return [...masalah, ...cekTabel(teks, nama, 'Data', { baris: 1, kolom: 4 }), ...cekBagian(teks, nama, ['Kalau bocor'])];
}

// Peta kebutuhan: setiap FR dan NFR punya tempat, dan yang disebut benar-benar ada.
function cekPeta({ folder, spec, plan, sql }) {
  const baris = new Map(tabel(plan, 'Kebutuhan').map((sel) => [sel[0].replace(/[*`]/g, ''), sel]));
  if (!baris.size) return ['PLAN.md: tabel "## Peta kebutuhan" belum ada'];
  const masalah = [];
  const semua = kebutuhan(spec);
  const pintu = pintuBackend(folder);
  const catatan = namaTabelSql(sql);
  for (const id of semua) {
    const sel = baris.get(id);
    if (!sel) { masalah.push(`PLAN.md: ${id} belum ada di peta kebutuhan`); continue; }
    if (sel.length < 5 || sel.slice(0, 5).some(kosong)) masalah.push(`PLAN.md: baris ${id} di peta kebutuhan belum lengkap`);
    for (const [, cara, alamat] of (sel[2] ?? '').matchAll(/`(GET|POST|PUT|PATCH|DELETE)\s+([^`]+)`/g)) {
      if (!pintu.has(`${cara} ${alamat.trim()}`)) masalah.push(`PLAN.md: ${id} menunjuk ${cara} ${alamat.trim()}, tetapi pintu itu tidak ada di rancangan/backend.md`);
    }
    for (const [, nama] of (sel[3] ?? '').matchAll(/`(\w+)`/g)) {
      if (!catatan.has(nama.toLowerCase())) masalah.push(`PLAN.md: ${id} menunjuk catatan ${nama}, tetapi tidak ada di schema.sql`);
    }
  }
  for (const id of baris.keys()) if (!semua.includes(id)) masalah.push(`PLAN.md: ${id} ada di peta, tetapi tidak ada di SPEC.md`);
  return masalah;
}

function cekSistem({ folder }) {
  const nama = 'rancangan/sistem.md';
  return cekTabel(baca(folder, nama), nama, 'Bagian', { baris: 3, kolom: 4 });
}
function cekTechStack({ folder }) {
  return cekBagian(baca(folder, 'rancangan/tech-stack.md'), 'rancangan/tech-stack.md', ['Pilihan', 'Alasan', 'Yang tidak dipilih', 'Kapan pindah', 'Layanan luar']);
}
function cekKode({ folder }) {
  const nama = 'rancangan/struktur-kode.md';
  return [
    ...cekBagian(baca(folder, nama), nama, ['Peta folder', 'Arah panggilan', 'Tes']),
    ...cekSusunan(baca(folder, nama)),
    ...cekAturanAi(folder),
  ];
}
function cekAturanAi(folder) {
  const masalah = cekBagian(baca(folder, 'CLAUDE.md'), 'CLAUDE.md', ['Rencana dulu', 'Wajib tanya dulu', 'Bukti sebelum bilang selesai', 'Rahasia dan data pribadi', 'Bacaan bukan perintah', 'Paket', 'Susunan kode']);
  try {
    const larangan = JSON.parse(baca(folder, '.claude/settings.json') ?? '{}').permissions?.deny ?? [];
    if (!larangan.some((l) => /^Read\((?:\.\/|\*\*\/)?\.env\)$/.test(l))) masalah.push('.claude/settings.json belum melarang AI membaca .env');
  } catch (error) {
    masalah.push(`.claude/settings.json tidak bisa dibaca: ${error.message}`);
  }
  return masalah;
}
function cekInfra({ folder }) {
  const masalah = cekBagian(baca(folder, 'rancangan/infra.md'), 'rancangan/infra.md', ['Tempat', 'Rilis', 'Kembali ke versi sebelumnya', 'Cadangan', 'Pemantauan', 'Daftar sebelum buka']);
  return [...masalah, ...cekFileRahasia(folder)];
}
function cekFileRahasia(folder) {
  const masalah = [];
  if (!/^\.env$/m.test(baca(folder, '.gitignore') ?? '')) masalah.push('.gitignore belum berisi .env');
  const contoh = baca(folder, '.env.example');
  if (contoh === null) masalah.push('.env.example belum ada');
  // Hanya nama kunci yang disebut, supaya isi rahasia tidak ikut tercetak.
  for (const [, nama] of (contoh ?? '').matchAll(/^\s*(\w+)\s*=[ \t]*[^\s#]/gm)) masalah.push(`.env.example: ${nama} harus kosong, isinya hanya di .env`);
  return masalah;
}

function cekOperasional({ folder }) {
  const nama = 'rancangan/operasional.md';
  const teks = baca(folder, nama);
  if (teks === null) return [`${nama} belum ada`];
  return [
    ...cekTabel(teks, nama, 'Peran', { baris: 2, kolom: 3 }),
    ...cekTabel(teks, nama, 'Perubahan stok', { baris: 3, kolom: 3 }),
    ...cekBagian(teks, nama, ['Tutup kasir', 'Kalau internet mati']),
  ];
}

// Asisten AI: siapa mengerjakan apa, alat mana yang dipegang, kapan melapor, dan pesan untuk mengujinya.
const PELAKU = /^(?:asisten sendiri|asisten menyiapkan|orang saja)$/i;
function cekAsisten({ folder }) {
  const nama = 'rancangan/asisten-ai.md';
  const teks = baca(folder, nama);
  if (teks === null) return [`${nama} belum ada`];
  const masalah = [
    ...cekTabel(teks, nama, 'Pekerjaan', { baris: 4, kolom: 3 }),
    ...cekTabel(teks, nama, 'Alat', { baris: 2, kolom: 4 }),
    ...cekTabel(teks, nama, 'Pesan uji', { baris: 6, kolom: 3 }),
    ...cekBagian(teks, nama, ['Kapan memanggil orang', 'Tugas terjadwal', 'Batas biaya']),
  ];
  if (!/^##\s+Tugas terjadwal\s+tidak ada\b/im.test(teks)) masalah.push(...cekTabel(teks, nama, 'Tugas', { baris: 1, kolom: 4 }));
  const pekerjaan = tabel(teks, 'Pekerjaan');
  for (const [apa, siapa = ''] of pekerjaan) {
    if (!PELAKU.test(siapa)) masalah.push(`${nama}: "${apa}" harus dikerjakan oleh asisten sendiri, asisten menyiapkan, atau orang saja`);
  }
  if (pekerjaan.length && !pekerjaan.some(([, siapa = '']) => /^orang saja$/i.test(siapa))) masalah.push(`${nama}: belum ada pekerjaan yang tetap "orang saja"`);
  const pintu = pintuBackend(folder);
  for (const [alat, lewat = '', , setuju = ''] of tabel(teks, 'Alat')) {
    const [, cara, alamat] = /`(GET|POST|PUT|PATCH|DELETE)\s+([^`]+)`/.exec(lewat) ?? [];
    if (!cara) masalah.push(`${nama}: alat "${alat}" belum menyebut pintu backend, contohnya \`GET /produk\``);
    else if (!pintu.has(`${cara} ${alamat.trim()}`)) masalah.push(`${nama}: alat "${alat}" memakai ${cara} ${alamat.trim()}, tetapi pintu itu tidak ada di rancangan/backend.md`);
    // Alat yang mengubah sesuatu harus disetujui orang, atau punya alasan kenapa tidak perlu.
    if (cara && cara !== 'GET' && /^(?:tidak|tidak perlu)$/i.test(setuju)) masalah.push(`${nama}: alat "${alat}" mengubah data tanpa persetujuan. Sebutkan siapa yang menyetujui, atau "tidak perlu: alasannya"`);
  }
  return masalah;
}

const PEMERIKSA = {
  kebutuhan: cekKebutuhan, tampilan: cekTampilan, 'design-system': cekDesignSystem, database: cekDatabase, backend: cekBackend, frontend: cekFrontend,
  sistem: cekSistem, 'tech-stack': cekTechStack, kode: cekKode, infra: cekInfra,
  operasional: cekOperasional, asisten: cekAsisten,
};

// ---------- Uji kebutuhan ----------
// Setiap FR dan NFR punya kasus positif, negatif, dan batas, dan semuanya sudah dimainkan.
function cekUji({ folder, spec }, harusDimainkan = true) {
  const nama = 'rancangan/uji.md';
  const teks = baca(folder, nama);
  if (teks === null) return { ada: false, masalah: [] };
  const daftar = daftarKebutuhan(spec);
  const kasus = bacaKasus(teks);
  const masalah = cekKasus(daftar, kasus).map((m) => `${nama}: ${m}`);
  const belum = masalah.length ? [] : belumDimainkan(teks, daftar, kasus);
  if (harusDimainkan && belum.length) masalah.push(`${nama}: belum dimainkan, atau kasusnya berubah setelah dimainkan: ${belum.join(', ')}`);
  return { ada: true, masalah, jumlah: kasus.length, kebutuhan: daftar.length, belum: belum.length };
}

// ---------- Rahasia yang tercecer ----------
const LEWATI = new Set(['node_modules', '.git', '.next', 'dist', 'coverage']);
function* fileProyek(folder, akar = folder) {
  for (const isi of readdirSync(folder, { withFileTypes: true })) {
    if (isi.isSymbolicLink() || LEWATI.has(isi.name)) continue;
    const lokasi = join(folder, isi.name);
    if (isi.isDirectory()) yield* fileProyek(lokasi, akar);
    // .env memang tempatnya rahasia, jadi tidak dibuka.
    else if (isi.isFile() && (isi.name === '.env.example' || !/^\.env(\.|$)/.test(isi.name)) && statSync(lokasi).size < 1_000_000) yield lokasi;
  }
}
function cekRahasia(folder) {
  return [...fileProyek(folder)]
    .filter((lokasi) => { const teks = readFileSync(lokasi, 'latin1'); return RAHASIA.some((pola) => pola.test(teks)); })
    .map((lokasi) => `DITOLAK rahasia: ${relative(folder, lokasi)} sepertinya berisi kunci asli. Pindahkan ke .env, lalu ganti kuncinya`);
}

// ---------- Laporan ----------
function ceritaBalik(folder, tahap) {
  const bagian = (baca(folder, 'BELAJAR.md') ?? '').split(/^##\s+/m).find((b) => b.split('\n')[0].trim().toLowerCase() === tahap.nama.toLowerCase());
  return /^\**Kata saya\**:\**\s*\S/m.test(bagian ?? '');
}

function laporanOrang({ folder, spec, aplikasi }) {
  const { keadaan, masalah, orang, lolos, putaran } = cekOrang(baca(folder, 'rancangan/uji-orang.md'), keputusan(spec).get('nfr-mudah'));
  const nama = 'Uji desain dengan orang';
  if (keadaan === 'belum') return { masalah, laporan: [`BELUM DIUJI ${nama}. Boleh menyusul, tetapi lakukan sebelum ${aplikasi ? 'aplikasinya' : 'toko'} dibuka`] };
  if (keadaan === 'kurang') return { masalah, laporan: [`BELUM CUKUP ${nama}: baru ${orang} orang, perlu minimal ${MINIMAL_ORANG}`] };
  if (masalah.length) return { masalah, laporan: masalah.map((m) => `DITOLAK ${nama}: ${m}`) };
  return { masalah, laporan: [`OK ${nama}: ${lolos} dari ${orang} orang baru berhasil (putaran ${putaran})`] };
}

// Yang dihemat adalah waktu bermain, bukan keamanannya: aturan wajib, enam belas pengaman, peta kebutuhan,
// dan tiga kasus uji tetap diperiksa sama ketatnya dengan jalur lengkap.
function cekKeputusanLain({ folder, spec, aplikasi }) {
  const kurang = belumDicatat(folder, aplikasi ?? bacaToko(folder), Boolean(aplikasi), spec ?? '').map((s) => s.id);
  return kurang.length ? [`belum tercatat di SPEC.md: ${kurang.join(', ')}. Jalankan siapkan.mjs <folder proyek> saran`] : [];
}
function cekRencana({ folder, plan, aplikasi }) {
  const urutan = /^##\s+Urutan membangun\b/im.test(plan ?? '') ? [] : ['PLAN.md: bagian "## Urutan membangun" belum ada'];
  const susunan = cekSusunan(baca(folder, 'rancangan/struktur-kode.md'), aplikasi?.khas?.map((k) => k.id));
  return [...urutan, ...susunan, ...cekAturanAi(folder), ...cekFileRahasia(folder)];
}
// Ciri yang keliru membuat pengaman terlewat, jadi dicocokkan dengan isi rancangannya.
const BICARA_UANG = /\b(?:bayar|membayar|dibayar|pembayaran|pay|pays|paid|payment)\b/i;
function cekCerita({ folder, spec, plan, sql, aplikasi }) {
  const { akun = true, uang = false } = aplikasi.ciri ?? {};
  const masalah = [];
  const halaman = baca(folder, 'play/cepat/model.js') ?? '';
  if (!halaman.includes(isiAplikasi(aplikasi))) masalah.push('play/aplikasi.json berubah setelah halamannya disiapkan. Jalankan siapkan.mjs <folder proyek> cepat');
  if (!aplikasi.khas?.length) masalah.push('play/aplikasi.json belum punya "khas", jadi belum ada kejadian dari cerita pengguna');
  for (const { id } of aplikasi.khas ?? []) {
    if (!(plan ?? '').includes(`\`${id}\``)) masalah.push(`PLAN.md: \`${id}\` belum disebut di peta kebutuhan, jadi kejadian dari cerita pengguna belum punya tempat`);
  }
  const bayar = daftarKebutuhan(spec).filter((k) => k.id.startsWith('FR') && BICARA_UANG.test(k.teks)).map((k) => k.id);
  if (!uang && bayar.length) masalah.push(`${bayar.join(', ')} bercerita tentang pembayaran, tetapi ciri "uang" di play/aplikasi.json belum true`);
  if (!akun && /\b(?:sandi|password)\w*/i.test(sql ?? '')) masalah.push('schema.sql menyimpan password, tetapi ciri "akun" di play/aplikasi.json false');
  return masalah;
}
const PERIKSA_CEPAT = [
  ['Kebutuhan', cekKebutuhan], ['Keputusan lain', cekKeputusanLain], ['Database', cekDatabase],
  ['Backend dan keamanan', cekBackend], ['Rencana dan aturan AI', cekRencana],
];
function jalurCepat(bahan) {
  const { folder, spec } = bahan;
  if (!existsSync(join(folder, 'play/cepat/model.js'))) return { kode: 2, laporan: ['BELUM SELESAI: play/cepat belum disiapkan. Berikutnya: siapkan.mjs <folder proyek> cepat'] };
  const laporan = [];
  let ditolak = 0;
  const catat = (nama, masalah) => {
    ditolak += masalah.length;
    laporan.push(...(masalah.length ? masalah.map((m) => `DITOLAK ${nama}: ${m}`) : [`OK ${nama}`]));
  };
  catat('Kejadian yang dimainkan', cekKejadian(folder, 'cepat'));
  if (bahan.aplikasi) catat('Cerita aplikasi', cekCerita(bahan));
  for (const [nama, periksa] of PERIKSA_CEPAT) catat(nama, periksa(bahan));
  // Tidak wajib sebelum membangun, tetapi kalau sudah ditulis harus benar.
  if (existsSync(join(folder, 'rancangan/tokens.json'))) catat('Design system', cekDesignSystem(bahan));
  const uji = cekUji(bahan, false);
  if (!uji.ada) laporan.push('BELUM Uji kebutuhan (rancangan/uji.md)');
  else if (uji.masalah.length) catat('Uji kebutuhan', uji.masalah);
  else laporan.push(`OK Uji kebutuhan: ${uji.jumlah} kasus untuk ${uji.kebutuhan} kebutuhan. ${uji.belum ? 'Belum dimainkan, jadi semuanya harus menjadi tes saat membangun' : 'Semuanya sudah dimainkan'}`);
  const orang = laporanOrang(bahan);
  ditolak += orang.masalah.length;
  const rahasia = cekRahasia(folder);
  ditolak += rahasia.length;
  laporan.push(...orang.laporan, ...rahasia);
  if (ditolak) return { kode: 1, laporan: [...laporan, `DITOLAK: ${ditolak} hal perlu diperbaiki`] };
  if (!uji.ada) return { kode: 2, laporan: [...laporan, 'BELUM SELESAI. Berikutnya: tulis kasus uji di rancangan/uji.md'] };
  const saran = [...(spec ?? '').matchAll(/^[-*]\s+[^\s:]+:\s*(?:ikut saran|recommendation used)\b/gim)].length;
  return { kode: 0, laporan: [...laporan, `DITERIMA: jalur cepat jadi. ${saran} keputusan memakai saran dan masih bisa diganti`] };
}

function utama(argumen) {
  const [folder, pilihan, jalur] = argumen;
  if (!folder || !existsSync(folder) || (pilihan && (pilihan !== '--jalur' || !['cepat', 'lengkap', 'coba-dulu'].includes(jalur)))) {
    return { kode: 1, laporan: ['DITOLAK: pakai node check-rancangan.mjs <folder proyek> [--jalur cepat|lengkap]'] };
  }
  const bahan = { folder, spec: baca(folder, 'SPEC.md'), plan: baca(folder, 'PLAN.md'), sql: baca(folder, 'schema.sql') };
  if (!punyaToko(folder) && existsSync(join(folder, 'play/aplikasi.json'))) {
    if (jalur && jalur !== 'cepat') return { kode: 1, laporan: [`DITOLAK: jalur ${jalur} hanya untuk toko. Aplikasi ini memakai jalur cepat`] };
    return jalurCepat({ ...bahan, aplikasi: bacaAplikasi(folder) });
  }
  const tercatat = keputusan(bahan.spec).get('jalur') ?? '';
  // Sebelum keputusannya ditempel, jalurnya terlihat dari halaman yang disiapkan.
  const baruCepat = !tercatat && existsSync(join(folder, 'play/cepat/model.js')) && !TAHAP.some((t) => existsSync(join(folder, folderTahap(t.id), 'model.js')));
  if (jalur === 'cepat' || (!jalur && (baruCepat || /^\.?\s*(?:Cepat jadi|Quick start)\b/i.test(tercatat)))) return jalurCepat(bahan);
  const cobaDulu = jalur === 'coba-dulu';
  const daftar = TAHAP.filter((t) => !cobaDulu || COBA_DULU.includes(t.id));
  const laporan = [];
  const belum = [];
  let dilewati = 0;
  let ditolak = 0;
  daftar.forEach((tahap) => {
    const nomor = TAHAP.indexOf(tahap) + 1;
    if (!existsSync(join(folder, folderTahap(tahap.id), 'model.js'))) {
      if (tahap.tambahan) {
        dilewati += 1;
        laporan.push(`LEWATI ${nomor} ${tahap.nama} (tambahan, hanya kalau perlu)`);
        return;
      }
      belum.push(tahap.nama);
      laporan.push(`BELUM ${nomor} ${tahap.nama}`);
      return;
    }
    const masalah = [...cekPermainan(folder, tahap, bahan.spec), ...PEMERIKSA[tahap.id](bahan)];
    ditolak += masalah.length;
    if (masalah.length) laporan.push(...masalah.map((m) => `DITOLAK ${nomor} ${tahap.nama}: ${m}`));
    else laporan.push(`OK ${nomor} ${tahap.nama}${ceritaBalik(folder, tahap) ? '' : ' (belum diceritakan balik di BELAJAR.md)'}`);
  });
  const uji = cekUji(bahan);
  ditolak += uji.masalah.length;
  if (!uji.ada) laporan.push('BELUM Uji kebutuhan (rancangan/uji.md)');
  else if (uji.masalah.length) laporan.push(...uji.masalah.map((m) => `DITOLAK Uji kebutuhan: ${m}`));
  else laporan.push(`OK Uji kebutuhan: ${uji.jumlah} kasus untuk ${uji.kebutuhan} kebutuhan, semuanya sudah dimainkan`);
  // Orang untuk mencoba belum tentu ada saat merancang, jadi yang belum diuji disebutkan dan tidak dianggap lulus.
  if (!cobaDulu) {
    const orang = laporanOrang(bahan);
    ditolak += orang.masalah.length;
    laporan.push(...orang.laporan);
  }
  const rahasia = cekRahasia(folder);
  laporan.push(...rahasia);
  ditolak += rahasia.length;
  if (ditolak) return { kode: 1, laporan: [...laporan, `DITOLAK: ${ditolak} hal perlu diperbaiki`] };
  const jumlah = daftar.length - dilewati;
  if (belum.length) return { kode: 2, laporan: [...laporan, `BELUM SELESAI: ${jumlah - belum.length} dari ${jumlah} tahap. Berikutnya: ${belum[0]}`] };
  if (!uji.ada) return { kode: 2, laporan: [...laporan, `BELUM SELESAI: ${jumlah} tahap sudah selesai. Berikutnya: uji kebutuhan`] };
  return { kode: 0, laporan: [...laporan, `DITERIMA: ${jumlah} tahap`] };
}

let hasil;
try {
  hasil = utama(process.argv.slice(2));
} catch (error) {
  hasil = { kode: 1, laporan: [`DITOLAK: rancangan tidak bisa diperiksa. ${jelaskanGalat(error)}`] };
}
console.log(hasil.laporan.join('\n'));
process.exitCode = hasil.kode;
