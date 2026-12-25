// Menjalankan semua tes dengan PostgreSQL sementara: npm run tes
// Hanya sebagian: npm run tes -- pembayaran
// Hasilnya disimpan di .latihan/hasil-tes.tap untuk dibaca play-first, dan semua query-nya di .latihan/query.log.
import { spawn } from 'node:child_process';
import { mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { nyalakanPostgres } from './postgres.mjs';

const akar = fileURLToPath(new URL('../', import.meta.url));
mkdirSync(`${akar}.latihan`, { recursive: true });
const pilihan = process.argv.slice(2);
const berkas = readdirSync(`${akar}uji`).filter((f) => f.endsWith('.uji.mjs') && (!pilihan.length || pilihan.some((p) => f.startsWith(p)))).map((f) => `uji/${f}`);
const hasil = pilihan.length ? '.latihan/hasil-sebagian.tap' : '.latihan/hasil-tes.tap';

// Hanya saat semua tes dijalankan, supaya query yang diukur lengkap.
const postgres = nyalakanPostgres({ cepat: true, catat: pilihan.length ? undefined : `${akar}.latihan/query.log` });
const tes = spawn(process.execPath, ['--test', '--test-timeout=60000', '--test-reporter=dot', '--test-reporter-destination=stdout', '--test-reporter=tap', `--test-reporter-destination=${hasil}`, ...berkas], {
  cwd: akar, stdio: 'inherit', env: { ...process.env, UJI_DATABASE: postgres.alamat('NAMA') },
});
// Ctrl+C menghentikan tesnya dulu, lalu database sementaranya ikut dimatikan di bawah.
for (const tanda of ['SIGINT', 'SIGTERM']) process.on(tanda, () => tes.kill());
tes.on('close', (kode) => {
  postgres.berhenti();
  process.exitCode = kode ?? 1;
});
