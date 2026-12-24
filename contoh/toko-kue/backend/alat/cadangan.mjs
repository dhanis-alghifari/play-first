// Cadangan database, dikunci dengan CADANGAN_KUNCI.
//   npm run cadangan -- buat <file>
//   npm run cadangan -- periksa <file>
//   npm run cadangan -- pulihkan <file>     (hanya ke database yang masih kosong)
//   npm run cadangan -- cocokkan <tanggal>  (uang yang masuk sejak tanggal itu dicocokkan dengan pesanan)
import { spawn } from 'node:child_process';
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bukaData, catat, jadwalkan, satu } from '../sumber/data.mjs';
import { layananPembayaran } from '../sumber/pembayaran.mjs';
import { cocokkan } from '../sumber/pekerja.mjs';
import { folderPostgres } from './postgres.mjs';

const TANDA = Buffer.from('KUE1');
function sambungan(alamat) {
  const { hostname, port, username, password, pathname, searchParams } = new URL(alamat);
  const isi = { PGHOST: hostname, PGPORT: port, PGUSER: username, PGPASSWORD: password, PGDATABASE: pathname.slice(1), PGSSLMODE: searchParams.get('sslmode'), PGSSLROOTCERT: searchParams.get('sslrootcert') };
  return Object.fromEntries(Object.entries(isi).filter(([, nilai]) => nilai).map(([nama, nilai]) => [nama, decodeURIComponent(nilai)]));
}
function jalankan(nama, isian, masukan) {
  return new Promise((selesai, gagal) => {
    // Alamat database lewat lingkungan, supaya password tidak terlihat di daftar program yang berjalan.
    const proses = spawn(join(folderPostgres(), nama), isian.slice(1), { env: { ...process.env, ...sambungan(isian[0]) } });
    const keluar = [];
    let galat = '';
    proses.stdout.on('data', (d) => keluar.push(d));
    proses.stderr.on('data', (d) => { galat += d; });
    proses.stdin.on('error', () => {});
    proses.on('error', gagal);
    proses.on('close', (kode) => (kode ? gagal(new Error(`${nama}: ${galat}`)) : selesai(Buffer.concat(keluar))));
    proses.stdin.end(masukan);
  });
}
const kunciDari = (rahasia, garam) => {
  if (!rahasia || rahasia.length < 32) throw new Error('CADANGAN_KUNCI harus terisi, paling sedikit 32 huruf acak');
  return scryptSync(rahasia, garam, 32);
};
export async function buat({ alamat, rahasia, berkas }) {
  const isi = await jalankan('pg_dump', [alamat, '-Fc', '--no-owner', '--no-privileges']);
  const [garam, awal] = [randomBytes(16), randomBytes(12)];
  const sandi = createCipheriv('aes-256-gcm', kunciDari(rahasia, garam), awal);
  const terkunci = Buffer.concat([sandi.update(isi), sandi.final()]);
  writeFileSync(berkas, Buffer.concat([TANDA, garam, awal, sandi.getAuthTag(), terkunci]), { mode: 0o600 });
}
// Satu huruf saja yang berubah akan ketahuan di sini.
export function buka({ rahasia, berkas }) {
  const isi = readFileSync(berkas);
  if (isi.length < 48 || !isi.subarray(0, 4).equals(TANDA)) throw new Error('Cadangan rusak: ini bukan file cadangan yang lengkap');
  const sandi = createDecipheriv('aes-256-gcm', kunciDari(rahasia, isi.subarray(4, 20)), isi.subarray(20, 32), { authTagLength: 16 }).setAuthTag(isi.subarray(32, 48));
  try {
    return Buffer.concat([sandi.update(isi.subarray(48)), sandi.final()]);
  } catch {
    throw new Error('Cadangan rusak, atau kuncinya salah');
  }
}
// Dijalankan setelah cadangan dibuat. Kalau rusak, penjual dikabari lewat email, sekali sehari.
export async function periksa({ pool, rahasia, berkas, sekarang = new Date() }) {
  try { buka({ rahasia, berkas }); return true; } catch (galat) {
    await catat(pool, { tindakan: 'cadangan_rusak', sasaran: 'cadangan', rincian: { sebab: galat.message }, sekarang });
    await jadwalkan(pool, { jenis: 'email', kunci: `cadangan-rusak:${sekarang.toISOString().slice(0, 10)}`, isi: { surat: 'cadangan_rusak' }, pada: sekarang });
    return false;
  }
}
export async function pulihkan({ alamat, rahasia, berkas }) {
  const isi = buka({ rahasia, berkas });
  const pool = bukaData(alamat);
  const { n } = await satu(pool, "SELECT count(*) AS n FROM pg_tables WHERE schemaname = 'public'").finally(() => pool.end());
  if (n) throw new Error('Database tujuan sudah berisi. Pulihkan hanya ke database yang kosong');
  await jalankan('pg_restore', [alamat, '--no-owner', '--no-privileges', '--single-transaction', '--exit-on-error', '-d', sambungan(alamat).PGDATABASE], isi);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [perintah, sasaran] = process.argv.slice(2);
  const { DATABASE_URL: alamat, CADANGAN_KUNCI: rahasia, PEMBAYARAN_ALAMAT, PEMBAYARAN_KUNCI_SERVER } = process.env;
  const perlu = { alamat, rahasia, berkas: sasaran };
  try {
    if (!sasaran) throw new Error('Tulis: npm run cadangan -- buat|periksa|pulihkan <file>, atau cocokkan <tanggal>');
    if (perintah === 'buat') { await buat(perlu); console.log(`Cadangan tersimpan di ${sasaran}. Pindahkan ke tempat lain, bukan di server yang sama.`); }
    else if (perintah === 'periksa') {
      const pool = bukaData(alamat);
      const utuh = await periksa({ pool, rahasia, berkas: sasaran }).finally(() => pool.end());
      console.log(utuh ? 'Cadangan utuh.' : 'Cadangan RUSAK. Penjual dikabari lewat email. Buat cadangan baru sekarang.');
      process.exitCode = utuh ? 0 : 1;
    }
    else if (perintah === 'pulihkan') { await pulihkan(perlu); console.log('Cadangan sudah dipulihkan. Lanjutkan dengan "cocokkan".'); }
    else if (perintah === 'cocokkan') {
      const pool = bukaData(alamat);
      const hasil = await cocokkan({ pool, jam: () => new Date(), pembayaran: layananPembayaran({ alamat: PEMBAYARAN_ALAMAT, kunciServer: PEMBAYARAN_KUNCI_SERVER }) }, new Date(`${sasaran}T00:00:00+07:00`)).finally(() => pool.end());
      console.log(`${hasil.dicocokkan} pembayaran dicocokkan. ${hasil.tanpa_pesanan} pembayaran tidak punya pesanan, dan penjual dikabari lewat email.`);
    } else throw new Error(`Perintah "${perintah}" tidak dikenal`);
  } catch (galat) { console.error(galat.message); process.exitCode = 1; }
}
