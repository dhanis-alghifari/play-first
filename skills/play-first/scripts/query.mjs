// Mengukur query dengan data yang banyak, supaya yang lambat ketahuan sebelum aplikasinya ramai.
// Pakai: node query.mjs <folder proyek> cek [folder kode]
//        node query.mjs <folder proyek> ukur [--log <file log PostgreSQL>] [--skema <file .sql atau folder migrasi>]
//
// Berlaku untuk aplikasi apa saja yang memakai PostgreSQL, dengan bahasa pemrograman apa pun.
// cek = membaca schema.sql dan kode tanpa database: relasi tanpa index, query di dalam perulangan, dan lompat halaman.
// ukur = menyalakan PostgreSQL sementara di laptop, mengisi setiap tabel dengan data palsu, lalu menjalankan setiap query.
//        Query-nya dari rancangan/query.sql, dari log database saat tes aplikasi berjalan, atau keduanya.
//        Hasilnya ditulis di rancangan/hasil-query.md. Database asli tidak pernah disentuh.
// rancangan/query.md boleh berisi perkiraan jumlah baris (## Ukuran) dan pengecualian (## Boleh membaca banyak).
// Kode keluar 0 = COCOK, 1 = DITOLAK atau ada yang harus diperbaiki, 2 = TERHALANG karena PostgreSQL tidak ada.

import { execFileSync, spawnSync } from 'node:child_process';
import { chownSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { jelaskanRelasi, relasiTanpaIndex } from './relasi.mjs';

class Salah extends Error { constructor(pesan, kode = 1) { super(pesan); this.kode = kode; } }
const BARIS_BAWAAN = 100_000;
// Membaca sampai 2.000 baris selalu terasa cepat. Di atas itu, yang dibaca paling banyak 20 kali yang dipakai.
const BATAS_BACA = 2000;
const KALI_HASIL = 20;

const baca = (lokasi) => (existsSync(lokasi) ? readFileSync(lokasi, 'utf8') : null);
const angka = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
// Baris tabel di bawah judul tertentu, tanpa kepala tabelnya.
function tabel(teks, judul) {
  const bagian = (teks ?? '').split(/^## /m).find((b) => b.split('\n')[0].trim().toLowerCase() === judul.toLowerCase()) ?? '';
  return bagian.split('\n').filter((b) => /^\s*\|/.test(b)).slice(2).map((b) => b.trim().replace(/^\||\|$/g, '').split('|').map((s) => s.trim().replace(/^`|`$/g, '')));
}

// ---------- cek: tanpa database ----------
const KODE = /\.(?:[cm]?[jt]sx?|py|php|rb|go|java|kt|cs)$/;
const LEWATI = /^(?:node_modules|vendor|dist|build|\..*)$/;
function* fileKode(lokasi) {
  if (!statSync(lokasi).isDirectory()) { if (KODE.test(lokasi)) yield lokasi; return; }
  for (const nama of readdirSync(lokasi).sort()) if (!LEWATI.test(nama)) yield* fileKode(join(lokasi, nama));
}
const barisKe = (teks, letak) => teks.slice(0, letak).split('\n').length;
const KE_DATABASE = /\bawait\s+(?:[\w.$]+\.)?(?:query|execute|\$queryRaw|findUnique|findFirst|findMany|findOne|findByPk|findAll|findById)\s*[(<`]|\bawait\s+sql`|\bawait\s+\w+\.from\(/;
function cekKode(folder, tujuan) {
  const lihat = [];
  for (const lokasi of fileKode(tujuan)) {
    const teks = readFileSync(lokasi, 'utf8');
    const nama = relative(folder, lokasi);
    for (const m of teks.matchAll(/\bfor\s*(?:await\s*)?\([^\n]*\)\s*\{|\.(?:map|forEach)\(\s*async\b[^\n]*?=>\s*\{?/g)) {
      const isi = blok(teks, m.index + m[0].length);
      if (KE_DATABASE.test(isi)) lihat.push(`${nama}:${barisKe(teks, m.index)} memanggil database di dalam perulangan. Ambil semuanya dengan satu query`);
    }
    for (const m of teks.matchAll(/\bOFFSET\s+(?:\$\d|\?|:\w|\$\{|%s|\d{2,})|\boffset\(/g)) lihat.push(`${nama}:${barisKe(teks, m.index)} melompati baris dengan OFFSET. Makin jauh halamannya makin lambat. Lanjutkan dari baris terakhir yang tampil`);
  }
  return lihat;
}
function blok(teks, awal) {
  let dalam = 1;
  for (let i = awal; i < teks.length && i < awal + 4000; i += 1) {
    if ('{('.includes(teks[i])) dalam += 1;
    if ('})'.includes(teks[i]) && (dalam -= 1) === 0) return teks.slice(awal, i);
  }
  return teks.slice(awal, awal + 4000);
}
function bacaSkema(folder, lokasi = join(folder, 'schema.sql')) {
  if (!existsSync(lokasi)) throw new Salah(`${lokasi} belum ada`);
  const daftar = statSync(lokasi).isDirectory() ? readdirSync(lokasi).filter((f) => f.endsWith('.sql')).sort().map((f) => join(lokasi, f)) : [lokasi];
  if (!daftar.length) throw new Salah(`${lokasi} tidak berisi file .sql`);
  return daftar.map((f) => ({ nama: relative(folder, f), isi: readFileSync(f, 'utf8') }));
}

// ---------- PostgreSQL sementara ----------
const versi = (folder, dalam) => (existsSync(folder) ? readdirSync(folder).sort((a, b) => b.localeCompare(a, 'en', { numeric: true })).map((v) => join(folder, v, dalam)) : []);
function folderPostgres() {
  let sistem = [];
  try { sistem = [execFileSync('pg_config', ['--bindir'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()]; } catch { /* dicari di tempat lain */ }
  const brew = ['/opt/homebrew/opt', '/usr/local/opt'].flatMap((f) => versi(f, 'bin').filter((b) => /\/postgresql(@\d+)?\/bin$/.test(b)));
  return [...sistem, ...versi('/usr/lib/postgresql', 'bin'), ...brew, ...versi('/Applications/Postgres.app/Contents/Versions', 'bin')].find((f) => existsSync(join(f, 'initdb')) && existsSync(join(f, 'psql')));
}
function nyalakan() {
  const bin = process.env.PLAY_FIRST_TANPA_POSTGRES ? null : folderPostgres();
  if (!bin) throw new Salah('TERHALANG: PostgreSQL belum terpasang di komputer ini, jadi query belum diukur. Jangan ditulis LULUS. Yang bisa dijalankan sekarang: query.mjs <folder proyek> cek', 2);
  const tempat = mkdtempSync(join(tmpdir(), 'pf-'));
  // PostgreSQL menolak dijalankan sebagai root, misalnya di dalam container.
  const siapa = process.getuid?.() === 0 ? { uid: Number(execFileSync('id', ['-u', 'postgres'])), gid: Number(execFileSync('id', ['-g', 'postgres'])) } : {};
  if (siapa.uid) chownSync(tempat, siapa.uid, siapa.gid);
  const pg = (nama, ...isian) => execFileSync(join(bin, nama), isian, { stdio: ['ignore', 'ignore', 'pipe'], cwd: tempat, ...siapa });
  const data = join(tempat, 'data');
  try {
    pg('initdb', '-D', data, '-U', 'ukur', '--auth=trust', '-E', 'UTF8', '--locale=C');
    // Hanya bisa dibuka lewat file di komputer ini, tidak lewat jaringan.
    pg('pg_ctl', '-D', data, '-w', '-l', join(tempat, 'log'), '-o', `-c listen_addresses= -k ${tempat} -c fsync=off -c synchronous_commit=off -c full_page_writes=off -c maintenance_work_mem=128MB -c max_wal_size=4GB -c random_page_cost=1.1`, 'start');
  } catch (error) {
    rmSync(tempat, { recursive: true, force: true });
    throw error;
  }
  // Alamat database dari luar sengaja dibuang, supaya psql tidak mungkin tersambung ke database asli.
  const env = Object.fromEntries(Object.entries(process.env).filter(([nama]) => !/^(?:PG|DATABASE_URL)/.test(nama)));
  return {
    sql(isi, { bolehGagal = false } = {}) {
      const hasil = spawnSync(join(bin, 'psql'), ['-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-h', tempat, '-U', 'ukur', '-d', 'postgres', '-f', '-'], { input: isi, encoding: 'utf8', env, maxBuffer: 1 << 28 });
      if (hasil.status === 0) return hasil.stdout.trim();
      const pesan = hasil.stderr.trim().split('\n').find((b) => /ERROR|FATAL/.test(b))?.replace(/^.*?(?:ERROR|FATAL):\s*/, '') ?? hasil.stderr.trim();
      if (bolehGagal) return { gagal: pesan };
      throw new Salah(pesan);
    },
    berhenti() {
      try { pg('pg_ctl', '-D', data, '-w', '-m', 'immediate', 'stop'); } finally { rmSync(tempat, { recursive: true, force: true }); }
    },
  };
}

// ---------- Data palsu ----------
const PERIKSA_SKEMA = `
SELECT json_build_object(
  'kolom', (SELECT json_agg(json_build_object('t', a.attrelid::regclass::text, 'k', a.attname, 'n', a.attnum, 'jenis', format_type(coalesce(nullif(y.typbasetype, 0), a.atttypid), CASE WHEN y.typbasetype = 0 THEN a.atttypmod ELSE y.typtypmod END),
      'golongan', y.typcategory, 'macam', y.typtype, 'wajib', a.attnotnull OR y.typnotnull, 'hitung', a.attgenerated <> '',
      'enum', (SELECT json_agg(e.enumlabel ORDER BY e.enumsortorder) FROM pg_enum e WHERE e.enumtypid = a.atttypid)) ORDER BY a.attrelid, a.attnum)
    FROM pg_attribute a JOIN pg_class c ON c.oid = a.attrelid JOIN pg_type y ON y.oid = a.atttypid
    WHERE c.relkind = 'r' AND a.attnum > 0 AND NOT a.attisdropped AND c.relnamespace::regnamespace::text NOT IN ('pg_catalog', 'information_schema')
      AND NOT EXISTS (SELECT 1 FROM pg_depend d WHERE d.objid = c.oid AND d.deptype = 'e')),
  'batasan', (SELECT json_agg(json_build_object('t', conrelid::regclass::text, 'nama', quote_ident(conname), 'jenis', contype, 'kolom', conkey, 'ke', confrelid::regclass::text, 'keKolom', confkey, 'isi', pg_get_constraintdef(oid), 'index', CASE WHEN contype = 'x' THEN pg_get_indexdef(conindid) END))
    FROM pg_constraint WHERE conrelid <> 0),
  'jenis', (SELECT json_agg(json_build_object('t', c.contypid::regtype::text, 'nama', quote_ident(c.conname))) FROM pg_constraint c JOIN pg_type y ON y.oid = c.contypid WHERE c.contype = 'c' AND y.typnamespace::regnamespace::text NOT IN ('pg_catalog', 'information_schema')),
  'unik', (SELECT json_agg(json_build_object('t', i.indrelid::regclass::text, 'kolom', string_to_array(i.indkey::text, ' ')::int[], 'isi', pg_get_indexdef(i.indexrelid))) FROM pg_index i JOIN pg_class c ON c.oid = i.indrelid
    WHERE i.indisunique AND c.relnamespace::regnamespace::text NOT IN ('pg_catalog', 'information_schema', 'pg_toast')));`;
const nilaiTeks = (x) => `'${String(x).replaceAll("'", "''")}'`;
const kutip = (x) => `"${x.replaceAll('"', '""')}"`;
// Angka acak yang selalu sama untuk baris yang sama, supaya hasilnya bisa diulang.
const acak = (benih, i = 'i') => `abs(hashint8(${i}::bigint * 7919 + ${benih}))::bigint`;

function susunIsi(skema, ukuran) {
  const pendek = (t) => t.replace(/^.*\./, '').replace(/"/g, '').toLowerCase();
  const nama = [...new Set(skema.kolom.map((k) => k.t))];
  const kolomDari = (t) => skema.kolom.filter((k) => k.t === t);
  const batasan = skema.batasan ?? [];
  const luar = (t) => batasan.filter((b) => b.t === t && b.jenis === 'f');
  const unik = (skema.unik ?? []).map((u) => ({ ...u, kolom: u.kolom.includes(0) ? kolomDari(u.t).filter((k) => new RegExp(`\\b${k.k}\\b`).test(u.isi.replace(/^.*? USING /, ''))).map((k) => k.n) : u.kolom }));
  const jumlah = new Map();
  const cara = new Map(); // `${tabel}.${nomor kolom}` menjadi 'urut' atau 'silang'
  const hindari = new Map(); // Isi yang hanya boleh ada satu kali, jadi tidak dipakai di data palsu.
  // Nilai unik harus berbeda di setiap baris. Kalau kolomnya menunjuk tabel lain, barisnya tidak boleh lebih banyak dari tabel itu.
  function baris(t, jalan = []) {
    if (jumlah.has(t)) return jumlah.get(t);
    let n = ukuran.get(pendek(t)) ?? BARIS_BAWAAN;
    for (const u of unik.filter((x) => x.t === t)) {
      const isi = u.kolom.map((x) => kolomDari(t).find((k) => k.n === x)).filter(Boolean);
      const menunjuk = (k) => luar(t).find((b) => b.kolom.includes(k.n));
      const bebas = isi.find((k) => !menunjuk(k) && k.golongan !== 'B' && k.golongan !== 'E' && !pilihanCek(t, k));
      if (bebas) { cara.set(`${t}.${bebas.n}`, 'urut'); continue; }
      const penunjuk = isi.filter(menunjuk);
      const punya = (k) => (menunjuk(k).ke === t || jalan.includes(menunjuk(k).ke) ? n : baris(menunjuk(k).ke, [...jalan, t]));
      if (penunjuk.length >= 2) {
        cara.set(`${t}.${penunjuk[0].n}`, 'urut');
        cara.set(`${t}.${penunjuk[1].n}`, 'silang');
        n = Math.min(n, punya(penunjuk[0]) * punya(penunjuk[1]));
      } else if (penunjuk.length === 1) {
        cara.set(`${t}.${penunjuk[0].n}`, 'urut');
        n = Math.min(n, punya(penunjuk[0]));
      } else if (/ WHERE /.test(u.isi) && isi.length && pilihanCek(t, isi[0])?.some((x) => !u.isi.includes(`'${x}'`))) {
        // Misalnya "hanya boleh satu pemilik": data palsunya memakai peran yang lain.
        hindari.set(`${t}.${isi[0].n}`, u.isi);
      } else n = 1; // Misalnya tabel pengaturan yang isinya selalu satu baris.
    }
    jumlah.set(t, n);
    return n;
  }
  // CHECK (status IN ('a', 'b')) memberi tahu isi yang wajar.
  function pilihanCek(t, k) {
    if (k.enum) return k.enum;
    const cek = batasan.find((b) => b.t === t && b.jenis === 'c' && b.kolom?.length === 1 && b.kolom[0] === k.n && /= ANY|\bIN\b|=\s*'/.test(b.isi) && k.golongan === 'S');
    const isi = cek && [...cek.isi.matchAll(/'((?:[^']|'')*)'/g)].map((m) => m[1].replaceAll("''", "'"));
    return isi?.length ? isi : null;
  }
  function nilai(t, k, i, urut) {
    const benih = [...`${t}.${k.k}`].reduce((a, h) => (a * 31 + h.charCodeAt(0)) % 100_003, 7);
    // Ragam isi, misalnya 8 kategori untuk 20.000 barang, ditulis di bagian Ukuran sebagai barang.kategori.
    const ragam = ukuran.get(`${pendek(t)}.${k.k.toLowerCase()}`);
    const r = !urut && ragam ? `(${acak(benih, i)} % ${ragam})` : acak(benih, i);
    const daftar = pilihanCek(t, k)?.filter((x) => !hindari.get(`${t}.${k.n}`)?.includes(`'${x}'`));
    const { jenis } = k;
    const panjang = Number(/^character(?: varying)?\((\d+)\)/.exec(jenis)?.[1] ?? 0);
    if (daftar) return `(ARRAY[${daftar.map(nilaiTeks).join(',')}])[1 + (${r} % ${daftar.length})]::${jenis}`;
    if (/\[\]$/.test(jenis)) return `'{}'::${jenis}`;
    if (k.golongan === 'S') { const teks = urut ? `(${i} || '-' || md5((${i})::text))` : `('isi ' || md5((${r})::text))`; return panjang ? `left(${teks}, ${panjang})` : teks; }
    if (k.golongan === 'B') return urut ? 'true' : `(${r} % 10 = 0)`;
    if (/^(?:smallint|integer|bigint|numeric|real|double|money)/.test(jenis)) return urut ? `(${i})::${jenis}` : `(1 + ${r} % ${/^numeric\((\d+),(\d+)\)/.test(jenis) ? 10 ** Math.min(3, Math.max(0, RegExp.$1 - RegExp.$2)) - 1 || 1 : 1000})::${jenis}`;
    if (/^timestamp/.test(jenis)) return `(now() - ${urut ? `(${i})` : `(${r} % 1576800)`} * interval '1 minute')::${jenis}`;
    if (jenis === 'date') return urut ? `(date '2015-01-01' + (${i})::int)` : `(current_date - (${r} % 1095)::int)`;
    if (/^time /.test(jenis)) return `(time '00:00' + (${r} % 1440) * interval '1 minute')::${jenis}`;
    if (jenis.startsWith('interval')) return `((${r} % 1000) * interval '1 minute')`;
    if (jenis === 'uuid') return `md5(${nilaiTeks(`${t}.${k.k}:`)} || ${urut ? i : r})::uuid`;
    if (/^jsonb?$/.test(jenis)) return `'{}'::${jenis}`;
    if (jenis === 'bytea') return `sha256(((${urut ? i : r})::text)::bytea)`;
    if (jenis === 'inet' || jenis === 'cidr') return `('10.0.0.0'::inet + (${urut ? i : `${r} % 65000`}))::${jenis}`;
    if (/^(?:tstz|ts)range$/.test(jenis)) return `${jenis}((now() - (${i}) * interval '1 hour')::${jenis === 'tstzrange' ? 'timestamptz' : 'timestamp'}, (now() - (${i} - 1) * interval '1 hour')::${jenis === 'tstzrange' ? 'timestamptz' : 'timestamp'})`;
    if (jenis === 'daterange') return `daterange(date '2015-01-01' + (${i})::int, date '2015-01-02' + (${i})::int)`;
    return null;
  }
  const perintah = nama.map((t) => {
    const n = baris(t);
    const isi = [];
    for (const k of kolomDari(t).filter((x) => !x.hitung)) {
      const b = luar(t).find((x) => x.kolom.includes(k.n));
      const c = cara.get(`${t}.${k.n}`);
      let v;
      if (b) {
        const induk = b.ke === t ? n : baris(b.ke);
        const tujuan = skema.kolom.find((x) => x.t === b.ke && x.n === b.keKolom[b.kolom.indexOf(k.n)]);
        const pasangan = baris(luar(t).find((x) => cara.get(`${t}.${x.kolom[0]}`) === 'urut')?.ke ?? t);
        const ke = c === 'urut' ? `(1 + (i - 1) % ${induk})` : c === 'silang' ? `(1 + ((i - 1) / ${pasangan} + (i - 1) % ${pasangan}) % ${induk})` : `(1 + ${acak(b.kolom[0] * 131)} % ${induk})`;
        v = nilai(b.ke, tujuan, ke, true);
      } else v = nilai(t, k, 'i', c === 'urut');
      if (v === null && k.wajib) throw new Salah(`Kolom ${t}.${k.k} berjenis ${k.jenis}, dan data palsunya belum bisa dibuat. Beri nilai bawaan di salinan skema, atau pakai --skema dengan salinan tanpa kolom itu`);
      if (v === null) continue;
      // Kolom waktu yang boleh kosong biasanya berarti "belum": belum dihapus, belum selesai, belum dibaca.
      if (!k.wajib && c !== 'urut') v = `CASE WHEN ${acak(k.n * 977)} % 100 < ${/^(?:timestamp|date)/.test(k.jenis) ? 90 : 20} THEN NULL ELSE ${v} END`;
      isi.push([kutip(k.k), v]);
    }
    return { tabel: t, n, sql: `INSERT INTO ${t} (${isi.map((x) => x[0]).join(', ')}) OVERRIDING SYSTEM VALUE SELECT ${isi.map((x) => x[1]).join(', ')} FROM generate_series(1, ${n}) AS i;` };
  });
  return { perintah, batasan };
}
function isiData(db, ukuran) {
  const skema = JSON.parse(db.sql(PERIKSA_SKEMA));
  if (!skema.kolom) throw new Salah('Skemanya belum berisi tabel');
  const dikenal = new Set(skema.kolom.flatMap((k) => { const t = k.t.replace(/^.*\./, '').replace(/"/g, '').toLowerCase(); return [t, `${t}.${k.k.toLowerCase()}`]; }));
  const asing = [...ukuran.keys()].filter((t) => !dikenal.has(t));
  if (asing.length) throw new Salah(`rancangan/query.md, bagian Ukuran: tidak ada tabel atau kolom ${asing.join(', ')}`);
  const { perintah, batasan } = susunIsi(skema, ukuran);
  // Aturan isi tidak memengaruhi kecepatan membaca, jadi dilepas supaya data palsunya boleh sembarang. Index tetap ada.
  const lepas = batasan.filter((b) => 'cx'.includes(b.jenis) && skema.kolom.some((k) => k.t === b.t)).map((b) => `ALTER TABLE ${b.t} DROP CONSTRAINT ${b.nama};${b.index ? `\n${b.index};` : ''}`);
  const lepasJenis = (skema.jenis ?? []).map((j) => `ALTER DOMAIN ${j.t} DROP CONSTRAINT ${j.nama};`);
  db.sql(`${[...lepas, ...lepasJenis].join('\n')}\nSET session_replication_role = replica;\n`);
  for (const p of perintah) {
    const hasil = db.sql(`SET session_replication_role = replica;\n${p.sql}`, { bolehGagal: true });
    if (hasil?.gagal) throw new Salah(`Tabel ${p.tabel} belum bisa diisi data palsu: ${hasil.gagal}`);
  }
  db.sql('VACUUM ANALYZE;');
  return new Map(perintah.map((p) => [p.tabel, p.n]));
}

// ---------- Query yang diukur ----------
// rancangan/query.sql: setiap query didahului "-- query: Nama". {{tabel.kolom}} diganti satu isi yang ada, {{tabel.kolom*50}} diganti 50 isi.
export function bacaQuery(teks) {
  return (teks ?? '').split(/^--\s*query:\s*/im).slice(1).map((bagian) => {
    const [nama, ...sisa] = bagian.split('\n');
    return { nama: nama.trim(), sql: sisa.filter((b) => !/^\s*--/.test(b)).join('\n').trim().replace(/;\s*$/, '') };
  }).filter((q) => q.sql);
}
const BISA_DIUKUR = /^\s*(?:\/\*[\s\S]*?\*\/\s*)?(?:select|with|update|delete)\b/i;
const seragam = (sql) => sql.replace(/\s+/g, ' ').trim();
const tanpaIsi = (sql) => seragam(sql).replace(/'(?:[^']|'')*'/g, '?').replace(/\b\d+\b/g, '?');
// Log PostgreSQL dengan log_statement=all. Baris lanjutan diawali tab, dan isi $1, $2 ada di baris DETAIL.
export function bacaLog(teks) {
  const catatan = [];
  for (const baris of teks.split('\n')) {
    if (/^\t/.test(baris) && catatan.length) { catatan.at(-1).isi += `\n${baris.slice(1)}`; continue; }
    const m = /^(.*?)\b(LOG|DETAIL|ERROR|STATEMENT|HINT|CONTEXT|WARNING|NOTICE|FATAL):\s{1,2}(.*)$/.exec(baris);
    if (m) catatan.push({ siapa: /\[(\d+)\]/.exec(m[1])?.[1] ?? '', jenis: m[2], isi: m[3] });
  }
  const jalan = [];
  for (const [i, c] of catatan.entries()) {
    const m = c.jenis === 'LOG' && /^(?:duration: [\d.]+ ms\s+)?(?:statement|execute [^:]+): ([\s\S]*)$/.exec(c.isi);
    if (!m) continue;
    const rincian = catatan.slice(i + 1, i + 4).find((x) => x.siapa === c.siapa);
    const isian = rincian?.jenis === 'DETAIL' ? [...rincian.isi.matchAll(/\$(\d+) = (NULL|'(?:[^']|'')*')/g)] : [];
    jalan.push({ siapa: c.siapa, sql: m[1].trim().replace(/;\s*$/, ''), isian: new Map(isian.map((x) => [x[1], x[2]])) });
  }
  return jalan;
}
function dariLog(jalan) {
  const beda = new Map();
  for (const j of jalan) {
    if (!BISA_DIUKUR.test(j.sql) || /\b(?:pg_catalog|information_schema|pg_\w+)\b/i.test(j.sql)) continue;
    // Query yang sama dengan isian kosong yang berbeda bisa dibaca dengan cara berbeda, jadi diukur terpisah.
    const kunci = `${tanpaIsi(j.sql)}|${[...j.isian].filter((x) => x[1] === 'NULL').map((x) => x[0])}`;
    if (!beda.has(kunci)) beda.set(kunci, j);
  }
  return [...beda.values()].map((j) => ({
    nama: /\/\*\s*([^*]+?)\s*\*\//.exec(j.sql)?.[1] ?? seragam(j.sql).slice(0, 90),
    asal: seragam(j.sql),
    sql: j.sql.replace(/\$(\d+)\b/g, (utuh, n) => j.isian.get(n) ?? utuh),
  }));
}
// Query yang sama berturut-turut di satu sambungan: tanda daftar yang diambil satu per satu.
function berulang(jalan) {
  const hasil = new Map();
  const deret = new Map();
  for (const j of jalan) {
    const kini = tanpaIsi(j.sql);
    const lama = deret.get(j.siapa);
    const kali = lama?.sql === kini ? lama.kali + 1 : 1;
    deret.set(j.siapa, { sql: kini, kali });
    if (/^\s*select/i.test(j.sql) && kali >= 10) hasil.set(kini, Math.max(hasil.get(kini) ?? 0, kali));
  }
  return [...hasil].map(([sql, kali]) => `dijalankan ${kali} kali berturut-turut: ${sql.slice(0, 90)}. Kalau ini mengisi satu daftar, ambil semuanya sekaligus`);
}
function isiContoh(db, sql) {
  return sql.replace(/\{\{\s*([\w.]+)\.(\w+)(?:\s*\*\s*(\d+))?\s*\}\}/g, (_, t, k, banyak) => {
    const hasil = db.sql(`SELECT quote_literal(${kutip(k)}) FROM ${t} WHERE ${kutip(k)} IS NOT NULL ORDER BY hashtext(${kutip(k)}::text) LIMIT ${banyak ?? 1};`, { bolehGagal: true });
    if (hasil?.gagal || !hasil) throw new Salah(`rancangan/query.sql: {{${t}.${k}}} tidak ditemukan`);
    return hasil.split('\n').join(', ');
  });
}
// Index yang urutan kolomnya tidak cocok tetap dibaca seluruhnya, tetapi PostgreSQL hanya melaporkan baris yang ketemu.
// Tandanya: halaman index yang dibuka jauh lebih banyak daripada yang wajar untuk baris sebanyak itu.
const bukaHalaman = (simpul) => (simpul['Shared Hit Blocks'] ?? 0) + (simpul['Shared Read Blocks'] ?? 0);
const halamanSubquery = (simpul) => (simpul.Plans ?? []).reduce((a, s) => a + (/^(?:InitPlan|SubPlan)$/.test(s['Parent Relationship']) ? bukaHalaman(s) : halamanSubquery(s)), 0);
const TURUN = 4; // Halaman yang dibuka untuk sampai ke satu baris.
function bacaIndex(simpul, isiHalaman) {
  const perHalaman = isiHalaman.get(simpul['Index Name']);
  if (!perHalaman) return 0;
  const kali = simpul['Actual Loops'] ?? 1;
  const ketemu = ((simpul['Actual Rows'] ?? 0) + (simpul['Rows Removed by Filter'] ?? 0)) * kali;
  const dicari = (simpul['Index Cond'] ?? '').split(',').length; // = ANY ('{1,2,3}') mencari tiga kali.
  // Halaman milik subquery dititipkan ke simpul yang pertama memakai hasilnya, padahal sudah dihitung di simpulnya sendiri.
  const pakaiSub = /\$\d|InitPlan|SubPlan/.test(`${simpul['Index Cond']} ${simpul.Filter}`);
  const halaman = bukaHalaman(simpul) - (pakaiSub ? isiHalaman.subquery : 0);
  return Math.max(0, halaman - TURUN * (ketemu + kali * dicari)) * perHalaman;
}
function hitungBaca(simpul, isiHalaman) {
  const kali = simpul['Actual Loops'] ?? 1;
  const sendiri = simpul['Relation Name'] && simpul['Node Type'] !== 'ModifyTable'
    ? ((simpul['Actual Rows'] ?? 0) + (simpul['Rows Removed by Filter'] ?? 0) + (simpul['Rows Removed by Index Recheck'] ?? 0)) * kali : 0;
  const index = bacaIndex(simpul, isiHalaman);
  const dalam = (simpul.Plans ?? []).map((s) => hitungBaca(s, isiHalaman));
  const semua = [{ tabel: simpul['Relation Name'], baris: sendiri + index }, ...dalam.map((d) => d.terbanyak)];
  return { baris: sendiri + index + dalam.reduce((a, d) => a + d.baris, 0), terbanyak: semua.reduce((a, b) => (b.baris > a.baris ? b : a)) };
}
function ukurSatu(db, q, isiHalaman) {
  const uji = `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${q.sql}`;
  // Dijalankan dua kali. Yang pertama hanya memanaskan. Perubahannya selalu dibatalkan.
  // Relasi tidak diperiksa di sini, karena isian dari log belum tentu ada di data palsu. Index relasi diperiksa oleh cek.
  const keluar = db.sql(`SET session_replication_role = replica;\nSET statement_timeout = '20s';\nBEGIN;\n${uji};\nROLLBACK;\n\\echo =====\nBEGIN;\n${uji};\nROLLBACK;`, { bolehGagal: true });
  if (keluar?.gagal) return /statement timeout/.test(keluar.gagal) ? { baris: Infinity, hasil: 0, waktu: 20_000, tabel: '' } : { gagal: keluar.gagal };
  const [{ Plan: rencana, 'Execution Time': waktu }] = JSON.parse(keluar.split('=====\n')[1]);
  isiHalaman.subquery = halamanSubquery(rencana);
  const { baris, terbanyak } = hitungBaca(rencana, isiHalaman);
  const pucuk = rencana['Node Type'] === 'ModifyTable' ? rencana.Plans[0] : rencana;
  return { baris, tabel: terbanyak.tabel, hasil: pucuk['Actual Rows'] * pucuk['Actual Loops'], waktu };
}

function ukur(folder, { log, skema }) {
  const aturan = baca(join(folder, 'rancangan', 'query.md'));
  const ukuran = new Map(tabel(aturan, 'Ukuran').map(([t, n]) => {
    const jumlah = Number(n?.replace(/[.\s_]/g, ''));
    if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 5_000_000) throw new Salah(`rancangan/query.md, bagian Ukuran: jumlah baris ${t} harus angka 1 sampai 5.000.000`);
    return [t.toLowerCase(), jumlah];
  }));
  const boleh = tabel(aturan, 'Boleh membaca banyak').map(([potongan, alasan]) => ({ potongan: seragam(potongan), alasan }));
  const kosong = boleh.find((b) => !b.potongan || !b.alasan);
  if (kosong) throw new Salah(`rancangan/query.md, bagian Boleh membaca banyak: "${kosong.potongan}" belum punya alasan`);
  if (log && !existsSync(log)) throw new Salah(`${log} belum ada`);
  const jalan = log ? bacaLog(readFileSync(log, 'utf8')) : [];
  const daftar = [...bacaQuery(baca(join(folder, 'rancangan', 'query.sql'))), ...dariLog(jalan)];
  if (!daftar.length) throw new Salah(log ? `${log} tidak berisi query. Jalankan database tesnya dengan log_statement=all` : 'Belum ada query yang diukur. Tulis di rancangan/query.sql, atau pakai --log');
  const file = bacaSkema(folder, skema);
  const db = nyalakan();
  try {
    for (const f of file) {
      const hasil = db.sql(f.isi, { bolehGagal: true });
      if (hasil?.gagal) throw new Salah(`${f.nama} tidak bisa dijalankan: ${hasil.gagal}`);
    }
    const jumlah = isiData(db, ukuran);
    const isiHalaman = new Map(JSON.parse(db.sql("SELECT coalesce(json_agg(json_build_array(c.relname, c.reltuples / c.relpages)), '[]') FROM pg_class c JOIN pg_am a ON a.oid = c.relam WHERE c.relkind = 'i' AND a.amname = 'btree' AND c.relpages > 0 AND c.relnamespace::regnamespace::text NOT IN ('pg_catalog', 'pg_toast')")));
    const hasil = daftar.map((q) => {
      const h = ukurSatu(db, { ...q, sql: isiContoh(db, q.sql) }, isiHalaman);
      const izin = boleh.find((b) => q.nama === b.potongan || (q.asal ?? seragam(q.sql)).includes(b.potongan));
      if (izin) izin.dipakai = true;
      const status = h.gagal ? 'BELUM DIUJI' : h.baris <= Math.max(BATAS_BACA, h.hasil * KALI_HASIL) ? 'LULUS' : izin ? 'BOLEH' : 'GAGAL';
      return { ...q, ...h, status, alasan: izin?.alasan };
    });
    return { hasil, jumlah, ulang: berulang(jalan), sisa: boleh.filter((b) => !b.dipakai) };
  } finally {
    db.berhenti();
  }
}
const sel = (x) => String(x).replaceAll('|', '\\|');
function laporan({ hasil, jumlah, ulang }) {
  const banyak = (s) => hasil.filter((h) => h.status === s).length;
  return `# Hasil ukur query

Ditulis oleh query.mjs. Jangan diubah dengan tangan. Datanya palsu dan sengaja banyak: ${[...jumlah].map(([t, n]) => `${t} ${angka(n)}`).join(', ')}.

LULUS berarti yang dibaca paling banyak ${angka(BATAS_BACA)} baris, atau paling banyak ${KALI_HASIL} kali yang dipakai. Waktunya dari satu komputer tanpa antrean, jadi yang dinilai jumlah baris, bukan waktunya.

- LULUS: ${banyak('LULUS')}
- BOLEH, dengan alasan tertulis: ${banyak('BOLEH')}
- GAGAL: ${banyak('GAGAL')}
- BELUM DIUJI: ${banyak('BELUM DIUJI')}

| Query | Dibaca | Dipakai | Waktu | Status |
|---|---|---|---|---|
${hasil.map((h) => `| ${sel(h.nama)} | ${h.gagal ? '-' : Number.isFinite(h.baris) ? angka(h.baris) : 'tidak selesai'} | ${h.gagal ? '-' : angka(h.hasil)} | ${h.gagal ? '-' : `${h.waktu.toFixed(2).replace('.', ',')} ms`} | ${h.status}${h.status === 'BOLEH' ? `: ${sel(h.alasan)}` : h.gagal ? `: ${sel(h.gagal)}` : ''} |`).join('\n')}
${ulang.length ? `\n## Perlu dilihat\n${ulang.map((u) => `- ${u}`).join('\n')}\n` : ''}`;
}

function utama([folder, perintah, ...sisa]) {
  const pakai = new Salah('Pakai: node query.mjs <folder proyek> cek [folder kode]\n       node query.mjs <folder proyek> ukur [--log <file log>] [--skema <file .sql atau folder migrasi>]');
  if (!folder || !['cek', 'ukur'].includes(perintah)) throw pakai;
  if (perintah === 'cek') {
    if (sisa.length > 1 || (sisa[0] && !existsSync(sisa[0]))) throw sisa.length > 1 ? pakai : new Salah(`${sisa[0]} belum ada`);
    const masalah = relasiTanpaIndex(bacaSkema(folder).map((f) => f.isi).join('\n')).map(jelaskanRelasi);
    const lihat = sisa[0] ? cekKode(folder, sisa[0]) : [];
    return { kode: masalah.length ? 1 : 0, laporan: [...masalah.map((m) => `DITOLAK ${m}`), ...lihat.map((l) => `PERLU DILIHAT ${l}`), masalah.length ? `DITOLAK: ${masalah.length} hal perlu diperbaiki` : 'COCOK: semua relasi punya index. Kecepatannya baru terbukti setelah diukur dengan "ukur"'] };
  }
  const pilihan = {};
  for (let i = 0; i < sisa.length; i += 2) {
    if (!['--log', '--skema'].includes(sisa[i]) || !sisa[i + 1]) throw pakai;
    pilihan[sisa[i].slice(2)] = sisa[i + 1];
  }
  const h = ukur(folder, pilihan);
  mkdirSync(join(folder, 'rancangan'), { recursive: true });
  writeFileSync(join(folder, 'rancangan', 'hasil-query.md'), laporan(h));
  const gagal = h.hasil.filter((x) => x.status === 'GAGAL');
  const belum = h.hasil.filter((x) => x.status === 'BELUM DIUJI');
  return {
    kode: gagal.length || h.sisa.length || belum.length ? 1 : 0,
    laporan: [
      ...gagal.map((g) => `DITOLAK ${g.nama}: membaca ${Number.isFinite(g.baris) ? `${angka(g.baris)} baris${g.tabel ? ` (terbanyak dari ${g.tabel})` : ''}` : 'terlalu banyak sampai lewat 20 detik'} untuk ${angka(g.hasil)} yang dipakai`),
      ...h.sisa.map((s) => `DITOLAK rancangan/query.md: pengecualian "${s.potongan}" tidak cocok dengan query mana pun. Hapus barisnya`),
      ...belum.map((b) => `BELUM DIUJI ${b.nama}: ${b.gagal}`),
      ...h.ulang.map((u) => `PERLU DILIHAT ${u}`),
      `${gagal.length || h.sisa.length ? 'DITOLAK' : belum.length ? 'BELUM LENGKAP' : 'COCOK'}: ${h.hasil.length - gagal.length - belum.length} dari ${h.hasil.length} query tidak membaca berlebihan${belum.length ? `, ${belum.length} belum diuji` : ''}. Rinciannya di rancangan/hasil-query.md`,
    ],
  };
}

if (process.argv[1] && import.meta.filename === process.argv[1]) {
  try {
    const { kode, laporan: teks } = utama(process.argv.slice(2));
    console.log(teks.join('\n'));
    process.exitCode = kode;
  } catch (error) {
    if (!(error instanceof Salah)) throw error;
    console.error(error.message);
    process.exitCode = error.kode;
  }
}
