// Yang khas dari setiap bahasa: berkas penandanya, peta folder awalnya, dan cara membaca bagian "import"-nya.
// Aturan batasnya sendiri sama untuk semua bahasa dan ada di susunan.mjs.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';

export const ISI = {
  mulai: 'Menyalakan aplikasi dan menyambungkan semuanya',
  pintu: 'Menerima permintaan, memeriksa isian dan siapa yang boleh, lalu memanggil aturan',
  halaman: 'Yang dilihat orang',
  muka: 'Satu-satunya yang boleh dipakai fitur lain',
  aturan: 'Aturan usaha, tanpa tahu soal web atau database',
  data: 'Membaca dan menyimpan ke database',
  model: 'Bentuk catatan di database',
  fitur: 'Aturan satu fitur beserta query-nya',
  umum: 'Dipakai semua fitur, misalnya jam dan pesan salah',
};
const peta = (...baris) => baris.map(([peran, tempat, isi = ISI[peran]]) => ({ peran, tempat, isi }));
const SAMBUNGAN = 'Satu-satunya sambungan ke database';

// Bentuk yang dipakai TypeScript, Python, dan Rust hampir sama. Yang berbeda hanya nama berkasnya.
const perFitur = (akar, muka, ekor, besar) => [
  ['muka', `${akar}/{fitur}/${muka}`],
  ['aturan', `${akar}/{fitur}/aturan${besar ? '/' : `*${ekor}`}`],
  ['data', `${akar}/{fitur}/data${besar ? '/' : `*${ekor}`}`],
];
const tiga = (buat) => ({ kecil: buat('kecil'), sedang: buat('sedang'), besar: buat('besar') });

export const BAHASA = {
  typescript: {
    nama: 'TypeScript', panduan: 'kode-typescript.md', penanda: ['package.json'], ekor: /\.(?:[cm]?tsx?|[cm]?jsx?)$/, tes: /\.(?:test|spec)\.\w+$/,
    kerangka: ['fastify', 'next', 'nest'], alat: 'dependency-cruiser',
    kenali: (isi) => (/"next"\s*:/.test(isi) ? 'next' : /"@nestjs\/core"\s*:/.test(isi) ? 'nest' : /"fastify"\s*:/.test(isi) ? 'fastify' : null),
    database: /^(?:pg|postgres|mysql2?|better-sqlite3|sqlite3|node:sqlite|mongodb|mongoose|@prisma\/client|drizzle-orm|knex|kysely|typeorm|sequelize|@supabase\/supabase-js)(?:\/|$)/,
    web: /^(?:express|fastify|hono|koa|(?:node:)?http|next\/(?:server|headers|navigation)|@nestjs\/platform-\w+)(?:\/|$)/,
    peta: {
      fastify: tiga((u) => (u === 'kecil'
        ? peta(['mulai', 'src/mulai.ts'], ['pintu', 'src/pintu.ts'], ['fitur', 'src/fitur/{fitur}.ts'], ['data', 'src/data.ts', SAMBUNGAN], ['umum', 'src/umum/'])
        : peta(['mulai', 'src/mulai.ts'], ['pintu', `src/fitur/{fitur}/pintu${u === 'besar' ? '/' : '*.ts'}`], ...perFitur('src/fitur', 'index.ts', '.ts', u === 'besar'), ['data', 'src/umum/database.ts', SAMBUNGAN], ['umum', 'src/umum/']))),
      next: tiga((u) => peta(['pintu', 'src/app/api/'], ['halaman', 'src/app/'], ['halaman', 'src/komponen/', 'Komponen dari design system'],
        ...(u === 'kecil' ? [['fitur', 'src/fitur/{fitur}.ts'], ['data', 'src/data.ts', SAMBUNGAN]] : [...perFitur('src/fitur', 'index.ts', '.ts', u === 'besar'), ['data', 'src/umum/database.ts', SAMBUNGAN]]), ['umum', 'src/umum/'])),
      nest: tiga((u) => peta(['mulai', 'src/main.ts'], ['mulai', 'src/app.module.ts'], ['data', 'src/umum/database.ts', SAMBUNGAN], ['umum', 'src/umum/'], ['mulai', 'src/{fitur}/*.module.ts', 'Mendaftarkan isi satu fitur'], ['pintu', 'src/{fitur}/*.controller.ts'],
        ...(u === 'kecil' ? [['fitur', 'src/{fitur}/*.service.ts']] : [['muka', 'src/{fitur}/index.ts'], ['aturan', 'src/{fitur}/*.service.ts'], ['data', 'src/{fitur}/*.repository.ts']]))),
    },
  },
  python: {
    nama: 'Python', panduan: 'kode-python.md', penanda: ['pyproject.toml', 'requirements.txt', 'manage.py'], ekor: /\.py$/, tes: /(?:^|\/)(?:test_[^/]*|[^/]*_test|conftest)\.py$/,
    kerangka: ['fastapi', 'django'], alat: 'import-linter',
    kenali: (isi) => (/django/i.test(isi) ? 'django' : /fastapi/i.test(isi) ? 'fastapi' : null),
    database: /^(?:psycopg2?|asyncpg|sqlalchemy|sqlmodel|sqlite3|aiosqlite|pymongo|motor|MySQLdb|pymysql|peewee|django\.db\.connection)(?:\.|$)/,
    web: /^(?:fastapi|starlette|flask|rest_framework|django\.(?:http|shortcuts|urls|views))(?:\.|$)/,
    peta: {
      fastapi: tiga((u) => peta(['mulai', 'app/main.py'], ['pintu', 'app/routers/{fitur}.py'], ['umum', 'app/dependencies.py', 'Dipakai semua pintu, misalnya siapa yang sedang masuk'],
        ...(u === 'kecil' ? [['fitur', 'app/fitur/{fitur}.py'], ['data', 'app/database.py', SAMBUNGAN]] : [...perFitur('app/fitur', '__init__.py', '.py', u === 'besar'), ['data', 'app/umum/database.py', SAMBUNGAN]]), ['umum', 'app/umum/'])),
      django: tiga((u) => peta(['mulai', 'manage.py'], ['mulai', 'proyek/', 'Pengaturan dan daftar alamat utama'], ['umum', 'umum/'], ['mulai', '{fitur}/apps.py'], ['data', '{fitur}/migrations/', 'Perubahan bentuk database'], ['model', '{fitur}/models.py'],
        ['pintu', '{fitur}/views.py'], ['pintu', '{fitur}/urls.py', 'Alamat milik satu fitur'], ['pintu', '{fitur}/admin.py', 'Halaman admin bawaan Django'], ['fitur', `{fitur}/aturan${u === 'besar' ? '/' : '.py'}`])),
    },
  },
  go: {
    nama: 'Go', panduan: 'kode-go.md', penanda: ['go.mod'], ekor: /\.go$/, tes: /_test\.go$/,
    kerangka: ['net/http'], alat: 'bawaan bahasa, lewat folder internal/', kenali: (isi) => /(?:gin-gonic\/gin|labstack\/echo|gofiber\/fiber|go-chi\/chi)/.exec(isi)?.[0].split('/')[1] ?? 'net/http',
    database: /^(?:database\/sql|github\.com\/(?:jackc\/pgx|lib\/pq|jmoiron\/sqlx|go-sql-driver|mattn\/go-sqlite3)|gorm\.io|modernc\.org\/sqlite|go\.mongodb\.org)(?:\/|$)/,
    web: /^(?:net\/http|github\.com\/(?:gin-gonic\/gin|labstack\/echo|gofiber\/fiber|go-chi\/chi))(?:\/|$)/,
    peta: {
      'net/http': tiga((u) => (u === 'kecil'
        ? peta(['mulai', 'cmd/'], ['pintu', 'internal/pintu/'], ['data', 'internal/data/', SAMBUNGAN], ['umum', 'internal/umum/'], ['fitur', 'internal/{fitur}/'])
        : peta(['mulai', 'cmd/'], ['data', 'internal/umum/database/', SAMBUNGAN], ['umum', 'internal/umum/'], ['data', 'internal/{fitur}/internal/data/'],
          ...(u === 'besar' ? [['aturan', 'internal/{fitur}/internal/aturan/'], ['pintu', 'internal/{fitur}/pintu/']] : [['pintu', 'internal/{fitur}/pintu.go']]), ['muka', 'internal/{fitur}/', u === 'besar' ? ISI.muka : 'Aturan satu fitur, dan yang boleh dipakai fitur lain']))),
    },
  },
  php: {
    nama: 'PHP', panduan: 'kode-laravel.md', penanda: ['composer.json'], ekor: /\.php$/, tes: /Test\.php$/,
    kerangka: ['laravel'], alat: 'deptrac', kenali: (isi) => (/laravel\/framework/.test(isi) ? 'laravel' : null),
    database: /^(?:Illuminate\\Support\\Facades\\DB|Illuminate\\Database\\(?:Connection|DatabaseManager)|Doctrine\\(?:DBAL|ORM)|PDO)\b/,
    web: /^(?:Illuminate\\Http|Illuminate\\Routing|Illuminate\\Support\\Facades\\(?:Route|Request|Response)|Symfony\\Component\\HttpFoundation)\b/,
    // Laravel menemukan berkasnya dari folder bawaannya, jadi ketiga ukuran memakai folder yang sama.
    peta: {
      laravel: tiga(() => peta(['mulai', 'bootstrap/'], ['mulai', 'config/', 'Pengaturan'], ['mulai', 'public/'], ['mulai', 'app/Providers/'], ['pintu', 'routes/', 'Daftar alamat'], ['pintu', 'app/Http/'], ['pintu', 'app/Console/', 'Perintah terjadwal'], ['pintu', 'app/Jobs/', 'Pekerjaan belakang'],
        ['fitur', 'app/Actions/{fitur}/'], ['fitur', 'app/Policies/', 'Siapa boleh apa'], ['fitur', 'app/Mail/', 'Isi email'], ['fitur', 'app/Notifications/', 'Kabar untuk pengguna'], ['model', 'app/Models/'], ['data', 'database/', 'Perubahan bentuk database dan data latihan'], ['halaman', 'resources/'], ['umum', 'app/Support/'])),
    },
  },
  java: {
    nama: 'Java', panduan: 'kode-java.md', penanda: ['pom.xml', 'build.gradle', 'build.gradle.kts'], ekor: /\.java$/, tes: /(?:^|\/)src\/test\//,
    kerangka: ['spring'], alat: 'Spring Modulith', kenali: (isi) => (/spring-?boot|springframework\.boot/i.test(isi) ? 'spring' : null),
    database: /^(?:java\.sql|javax\.sql|jakarta\.persistence|org\.springframework\.(?:jdbc|data(?!\.domain))|org\.hibernate|org\.jooq)\b/,
    web: /^(?:org\.springframework\.(?:web|http)|jakarta\.servlet)\b/,
    peta: {
      spring: tiga((u) => {
        const akar = 'src/main/java/app';
        const awal = [['mulai', `${akar}/*.java`], ['data', `${akar}/umum/database/`, SAMBUNGAN], ['umum', `${akar}/umum/`], ['pintu', `${akar}/{fitur}/*Controller.java`]];
        return u === 'kecil'
          ? peta(...awal, ['data', `${akar}/{fitur}/*Repository.java`], ['model', `${akar}/{fitur}/*Entity.java`], ['fitur', `${akar}/{fitur}/*.java`])
          : peta(...awal, ['data', `${akar}/{fitur}/data/`], ['aturan', `${akar}/{fitur}/aturan/`], ['muka', `${akar}/{fitur}/*.java`]);
      }),
    },
  },
  rust: {
    nama: 'Rust', panduan: 'kode-rust.md', penanda: ['Cargo.toml'], ekor: /\.rs$/, tes: /(?:^|\/)tests\//,
    kerangka: ['axum'], alat: 'bawaan bahasa, lewat modul yang tidak diberi pub', kenali: (isi) => /^(?:axum|actix-web|rocket|warp)\b/m.exec(isi)?.[0] ?? null,
    database: /^(?:sqlx|diesel|sea_orm|tokio_postgres|deadpool_postgres|rusqlite|mongodb)$/,
    web: /^(?:axum|actix_web|rocket|warp|hyper)$/,
    peta: {
      axum: tiga((u) => (u === 'kecil'
        ? peta(['mulai', 'src/main.rs'], ['mulai', 'src/fitur/mod.rs', 'Daftar fitur'], ['pintu', 'src/pintu.rs'], ['fitur', 'src/fitur/{fitur}.rs'], ['data', 'src/data.rs', SAMBUNGAN], ['umum', 'src/umum/'])
        : peta(['mulai', 'src/main.rs'], ['mulai', 'src/fitur/mod.rs', 'Daftar fitur'], ['pintu', `src/fitur/{fitur}/pintu${u === 'besar' ? '/' : '.rs'}`], ...perFitur('src/fitur', 'mod.rs', '.rs', u === 'besar'), ['data', 'src/umum/database.rs', SAMBUNGAN], ['umum', 'src/umum/']))),
    },
  },
};

// Bahasa tanpa lembar sendiri tetap dilayani. Petanya ditulis dari dokumentasi resminya, dan import-nya belum bisa dibaca skrip ini.
// pagar: komentarnya memakai #. alat: penjaga batas yang sudah dicek ada di sumber resminya.
const LAIN = {
  csharp: { nama: 'C#', ekor: 'cs', alat: 'ArchUnitNET' },
  kotlin: { nama: 'Kotlin', ekor: 'kt', alat: 'Konsist' },
  ruby: { nama: 'Ruby', ekor: 'rb', alat: 'packwerk', pagar: true },
  elixir: { nama: 'Elixir', ekor: 'ex', alat: 'boundary', pagar: true },
  dart: { nama: 'Dart', ekor: 'dart' },
  swift: { nama: 'Swift', ekor: 'swift' },
  scala: { nama: 'Scala', ekor: 'scala' },
};
const SEBUTAN = {
  javascript: 'typescript', js: 'typescript', ts: 'typescript', node: 'typescript', 'node.js': 'typescript', nodejs: 'typescript',
  py: 'python', golang: 'go', laravel: 'php', rs: 'rust', 'c#': 'csharp', cs: 'csharp', '.net': 'csharp', dotnet: 'csharp', kt: 'kotlin', rb: 'ruby', rails: 'ruby',
};
export const namaBaku = (bahasa) => SEBUTAN[bahasa] ?? bahasa;
export const BAHASA_LAIN = Object.keys(LAIN);
// Bahasa yang sama sekali baru cukup menyebut ekor filenya. Hasilnya null kalau ekornya belum diketahui.
export function infoBahasa(bahasa, ekor) {
  if (BAHASA[bahasa]) return BAHASA[bahasa];
  const kenal = LAIN[bahasa];
  const akhir = (ekor ?? kenal?.ekor)?.replace(/^\./, '');
  if (!bahasa || !akhir) return null;
  return {
    nama: kenal?.nama ?? bahasa, panduan: 'kode-lain.md', alat: kenal?.alat, lain: true, pagar: kenal?.pagar, akhir: `.${akhir}`,
    ekor: new RegExp(`\\.${akhir.replace(/[^\w]/g, '\\$&')}$`), tes: /(?:Tests?|_test|_spec|Spec)\.\w+$|(?:^|\/)(?:src\/test|spec|[\w.]*\.\w*Tests?)\//,
  };
}

// ---------- Membaca kode ----------
// Komentar dibuang supaya kalimat di dalamnya tidak dikira kode. Tulisan di dalam tanda petik tetap ada.
const PETIK = String.raw`"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|\`(?:\\.|[^\`\\])*\``;
const PISAH = {
  rust: new RegExp(String.raw`(r#+"[\s\S]*?"#+|"(?:\\[\s\S]|[^"\\])*"|'(?:\\.|[^'\\\n])')|\/\/.*|\/\*[\s\S]*?\*\/`, 'g'),
  python: /("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|#.*/g,
  go: /(`[^`]*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])+')|\/\/.*|\/\*[\s\S]*?\*\//g,
  php: /("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')|\/\/.*|\/\*[\s\S]*?\*\/|#(?!\[).*/g,
  // Tulisan beberapa baris di C# (@"...") dan Ruby (<<~SQL) juga bisa berisi query.
  umum: new RegExp(`(\\$?@\\$?"(?:[^"]|"")*"|${PETIK}|'(?:\\\\.|[^'\\\\\\n])*')|\\/\\/.*|\\/\\*[\\s\\S]*?\\*\\/`, 'g'),
  pagar: /(<<[~-]?['"]?([A-Z]\w*)['"]?[\s\S]*?\n[ \t]*\2\b|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|#.*/g,
  lain: new RegExp(`(${PETIK}|'(?:\\\\.|[^'\\\\\\n])*')|\\/\\/.*|\\/\\*[\\s\\S]*?\\*\\/`, 'g'),
};
export function pisahkan(teks, bahasa) {
  const petik = [];
  const pola = PISAH[bahasa] ?? PISAH.lain;
  const baris = (x) => x.replace(/[^\n]/g, '');
  const kode = teks.replace(pola, (semua, isi) => {
    if (isi === undefined) return ` ${baris(semua)}`;
    petik.push(isi.replace(/^(?:<<[~-]?['"]?\w+['"]?.*\n|\$?@\$?"|r#+|"""|'''|["'`])\s*/, ''));
    return isi;
  });
  return { kode, petik, tanpaPetik: kode.replace(pola, (semua, isi) => (isi === undefined ? semua : `''${baris(isi)}`)) };
}

// Mengurai a::{b, c::{d, e}} menjadi a::b, a::c::d, dan a::c::e.
export function uraiKurung(teks) {
  const isi = teks.trim();
  const buka = isi.indexOf('{');
  if (buka < 0) return [isi.replace(/\s+as\s+\w+$/, '').replace(/\s/g, '')];
  const awal = isi.slice(0, buka);
  const bagian = [''];
  let dalam = 0;
  for (const huruf of isi.slice(buka + 1, isi.lastIndexOf('}'))) {
    if (huruf === '{') dalam += 1;
    if (huruf === '}') dalam -= 1;
    if (huruf === ',' && dalam === 0) bagian.push('');
    else bagian[bagian.length - 1] += huruf;
  }
  return bagian.filter((b) => b.trim()).flatMap((b) => uraiKurung(b).map((x) => `${awal.replace(/\s/g, '')}${x}`));
}

const bacaJson = (lokasi) => {
  try {
    return JSON.parse(readFileSync(lokasi, 'utf8').replace(/("(?:\\.|[^"\\])*")|\/\/.*|\/\*[\s\S]*?\*\//g, (_, isi) => isi ?? '').replace(/,(\s*[}\]])/g, '$1'));
  } catch {
    return null;
  }
};
export const bacaTsconfig = (akar) => bacaJson(join(akar, 'tsconfig.json'));

// Setiap pembaca memberi { luar: nama paket, dalam: berkas atau folder milik proyek }. ada(jalan) menjawab apakah berkasnya ada.
const cari = (ada, calon) => calon.find(ada);
const PEMBACA = {
  typescript(akar, ada) {
    const { baseUrl, paths = {} } = bacaTsconfig(akar)?.compilerOptions ?? {};
    const alias = Object.entries(paths).flatMap(([nama, tujuan]) => tujuan.map((t) => [nama.replace(/\*$/, ''), posix.normalize(posix.join(baseUrl ?? '.', t.replace(/\*$/, ''))), nama.endsWith('*')]));
    const temukan = (jalan) => {
      const tanpa = jalan.replace(/\.[cm]?jsx?$/, '');
      return cari(ada, [jalan, ...['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '/index.ts', '/index.tsx', '/index.js'].map((e) => `${tanpa}${e}`), `${jalan}/index.ts`]);
    };
    return ({ jalan, kode }) => {
      const luar = [];
      const dalam = [];
      for (const [, nama] of kode.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)["'`]([^"'`\n]+)["'`]/g)) {
        const a = alias.find(([awal, , bebas]) => (bebas ? nama.startsWith(awal) : nama === awal));
        const target = nama.startsWith('.') ? posix.join(dirname(jalan), nama) : a ? posix.join(a[1], nama.slice(a[0].length)) : null;
        const berkas = target && temukan(target);
        if (berkas) dalam.push(berkas);
        else if (!target) luar.push(nama);
      }
      return { luar, dalam };
    };
  },
  python(akar, ada) {
    const temukan = (modul) => cari(ada, [`${modul}.py`, `${modul}/__init__.py`]);
    return ({ jalan, kode }) => {
      const luar = [];
      const dalam = [];
      const catat = (nama, isi = []) => {
        const titik = /^\.*/.exec(nama)[0].length;
        let dasar = nama.slice(titik).replaceAll('.', '/');
        if (titik) dasar = posix.join(dirname(jalan), '../'.repeat(titik - 1), dasar);
        const anak = isi.map((x) => temukan(`${dasar}/${x}`)).filter(Boolean);
        const induk = temukan(dasar);
        if (anak.length || induk) dalam.push(...anak, ...(induk && anak.length < isi.length || !isi.length ? [induk] : []));
        else if (!titik) luar.push(nama, ...isi.map((x) => `${nama}.${x}`));
      };
      for (const [, nama, kurung, biasa] of kode.matchAll(/^[ \t]*from\s+([.\w]+)\s+import\s+(?:\(([^)]*)\)|(.+))/gm)) {
        catat(nama, (kurung ?? biasa).split(',').map((x) => x.trim().split(/\s+/)[0]).filter((x) => /^\w+$/.test(x)));
      }
      for (const [, daftar] of kode.matchAll(/^[ \t]*import\s+(.+)/gm)) daftar.split(',').forEach((x) => catat(x.trim().split(/\s+/)[0]));
      return { luar, dalam };
    };
  },
  go(akar) {
    const modul = existsSync(join(akar, 'go.mod')) ? /^module\s+(\S+)/m.exec(readFileSync(join(akar, 'go.mod'), 'utf8'))?.[1] : null;
    return ({ kode }) => {
      const luar = [];
      const dalam = [];
      for (const [, banyak, satu] of kode.matchAll(/^import\s*(?:\(([\s\S]*?)\)|(?:[\w.]+\s+)?("[^"]+"))/gm)) {
        for (const [, nama] of (banyak ?? satu).matchAll(/"([^"]+)"/g)) {
          if (modul && nama.startsWith(`${modul}/`)) dalam.push(`${nama.slice(modul.length + 1)}/`);
          else luar.push(nama);
        }
      }
      return { luar, dalam };
    };
  },
  php(akar, ada) {
    const muat = bacaJson(join(akar, 'composer.json'))?.autoload?.['psr-4'] ?? { 'App\\': 'app/' };
    return ({ kode, tanpaPetik }) => {
      const luar = [];
      const dalam = [];
      const nama = [...tanpaPetik.matchAll(/^\s*use\s+(?!function\b|const\b)\\?([\w\\]+(?:\{[^}]*\})?)/gm)].flatMap(([, x]) => uraiKurung(x));
      nama.push(...[...tanpaPetik.matchAll(/(?<![\w\\])\\?((?:[A-Z]\w*\\)+[A-Z]\w*)/g)].map(([, x]) => x));
      if (/\bnew\s+\\?PDO\b/.test(kode)) nama.push('PDO');
      for (const n of nama) {
        const [awal, folder] = Object.entries(muat).find(([a]) => n.startsWith(a)) ?? [];
        const berkas = awal && `${folder}${n.slice(awal.length).replaceAll('\\', '/')}.php`;
        if (berkas && ada(berkas)) dalam.push(berkas);
        else if (!awal) luar.push(n);
      }
      return { luar, dalam };
    };
  },
  java(akar, ada, semua) {
    const AKAR = 'src/main/java/';
    const paket = new Set(semua.filter((j) => j.startsWith(AKAR)).map((j) => j.slice(AKAR.length).split('/')[0]));
    return ({ jalan, tanpaPetik }) => {
      const luar = [...tanpaPetik.matchAll(/^\s*import\s+(?:static\s+)?([\w.]+)/gm)].map(([, n]) => n).filter((n) => !paket.has(n.split('.')[0]) || /^(?:org|java|jakarta)\./.test(n));
      const dalam = [];
      for (const [n] of tanpaPetik.matchAll(/\b[a-z]\w*(?:\.\w+)+(?:\.\*)?/g)) {
        if (!paket.has(n.split('.')[0]) || /^package\s/.test(n)) continue;
        const bagian = n.split('.');
        for (let i = bagian.length; i > 0; i -= 1) {
          const dasar = AKAR + bagian.slice(0, i).join('/');
          if (ada(`${dasar}.java`)) { dalam.push(`${dasar}.java`); break; }
          if (n.endsWith('.*') && semua.some((j) => dirname(j) === dasar)) { dalam.push(...semua.filter((j) => dirname(j) === dasar)); break; }
        }
      }
      // Kelas di paket yang sama dipakai tanpa import.
      const kata = new Set(tanpaPetik.match(/\b[A-Z]\w*/g));
      for (const j of semua) if (j !== jalan && dirname(j) === dirname(jalan) && kata.has(posix.basename(j, '.java'))) dalam.push(j);
      return { luar, dalam };
    };
  },
  rust(akar, ada) {
    const temukan = (bagian) => {
      for (let i = bagian.length; i > 0; i -= 1) {
        const dasar = `src/${bagian.slice(0, i).join('/')}`;
        const berkas = cari(ada, [`${dasar}.rs`, `${dasar}/mod.rs`]);
        if (berkas) return berkas;
      }
      return null;
    };
    return ({ jalan, tanpaPetik }) => {
      const sendiri = jalan.replace(/^src\//, '').replace(/(?:\/mod)?\.rs$/, '').split('/').filter((x) => x !== 'main' && x !== 'lib');
      const luar = new Set();
      const dalam = new Set();
      const jalur = [...tanpaPetik.matchAll(/\buse\s+([^;]+);/g)].flatMap(([, x]) => uraiKurung(x));
      jalur.push(...[...tanpaPetik.replace(/\buse\s+[^;]+;/g, '').matchAll(/(?<![\w:])\w+(?:::\w+)+/g)].map(([x]) => x));
      for (const j of jalur) {
        const bagian = j.replace(/^::/, '').split('::').filter(Boolean);
        let dasar = null;
        if (bagian[0] === 'crate') dasar = [];
        else if (bagian[0] === 'self') dasar = sendiri;
        else if (bagian[0] === 'super') dasar = sendiri.slice(0, sendiri.length - bagian.filter((x) => x === 'super').length);
        if (!dasar) { luar.add(bagian[0]); continue; }
        const target = temukan([...dasar, ...bagian.filter((x) => !['crate', 'self', 'super'].includes(x))]);
        if (target && target !== jalan) dalam.add(target);
      }
      return { luar: [...luar], dalam: [...dalam] };
    };
  },
};
export function pembaca(bahasa, akar, semua) {
  const daftar = new Set(semua);
  return PEMBACA[bahasa](akar, (jalan) => daftar.has(jalan), semua);
}
