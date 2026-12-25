// Menyalakan PostgreSQL sementara di laptop, supaya latihan dan tes tidak pernah menyentuh database asli.
import { execFileSync } from 'node:child_process';
import { chownSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const versi = (folder, dalam) => (existsSync(folder) ? readdirSync(folder).sort((a, b) => b.localeCompare(a, 'en', { numeric: true })).map((v) => join(folder, v, dalam)) : []);
export function folderPostgres() {
  let dariSistem = [];
  try { dariSistem = [execFileSync('pg_config', ['--bindir'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()]; } catch { /* dicari di tempat lain */ }
  const brew = ['/opt/homebrew/opt', '/usr/local/opt'].flatMap((f) => versi(f, 'bin').filter((b) => /\/postgresql(@\d+)?\/bin$/.test(b)));
  const ada = [...dariSistem, ...versi('/usr/lib/postgresql', 'bin'), ...brew, ...versi('/Applications/Postgres.app/Contents/Versions', 'bin')].find((f) => existsSync(join(f, 'initdb')));
  if (!ada) throw new Error('PostgreSQL belum terpasang di laptop ini. Lihat README.md, bagian "Yang dibutuhkan".');
  return ada;
}
// data: folder yang disimpan untuk latihan. Tanpa itu, semuanya hilang saat berhenti.
// catat: file tempat semua query disalin, untuk diukur dengan query.mjs dari play-first.
export function nyalakanPostgres({ data, cepat = false, catat } = {}) {
  const bin = folderPostgres();
  const sementara = mkdtempSync(join(tmpdir(), 'kue-'));
  const isi = data ?? join(sementara, 'data');
  // PostgreSQL menolak dijalankan sebagai root, misalnya di dalam container.
  const root = process.getuid?.() === 0;
  const siapa = root ? { uid: Number(execFileSync('id', ['-u', 'postgres'])), gid: Number(execFileSync('id', ['-g', 'postgres'])) } : {};
  const pg = (nama, ...isian) => execFileSync(join(bin, nama), isian, { stdio: ['ignore', 'ignore', 'pipe'], cwd: sementara, ...siapa });
  if (root) chownSync(sementara, siapa.uid, siapa.gid);
  if (!existsSync(join(isi, 'PG_VERSION'))) {
    mkdirSync(isi, { recursive: true, mode: 0o700 });
    if (root) chownSync(isi, siapa.uid, siapa.gid);
    pg('initdb', '-D', isi, '-U', 'toko', '--auth=trust', '-E', 'UTF8', '--locale=C');
  }
  // Hanya bisa dibuka lewat file di laptop ini, tidak lewat jaringan.
  const pilihan = `-c listen_addresses= -k ${sementara} -c max_connections=200${cepat ? ' -c fsync=off -c synchronous_commit=off' : ''}${catat ? ' -c log_statement=all' : ''}`;
  pg('pg_ctl', '-D', isi, '-w', '-l', join(sementara, 'log'), '-o', pilihan, 'start');
  return {
    alamat: (nama) => `postgresql://toko@${encodeURIComponent(sementara)}/${nama}`,
    berhenti() {
      pg('pg_ctl', '-D', isi, '-w', '-m', 'fast', 'stop');
      if (catat) copyFileSync(join(sementara, 'log'), catat);
      rmSync(sementara, { recursive: true, force: true });
    },
  };
}
