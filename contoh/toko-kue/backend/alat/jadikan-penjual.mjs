// Memberi hak penjual ke akun yang sudah mendaftar: npm run jadikan-penjual -- nama@email
import { bukaData, catat, satu, transaksi } from '../sumber/data.mjs';

const pool = bukaData(process.env.DATABASE_URL);
const orang = await transaksi(pool, async (db) => {
  const o = await satu(db, "UPDATE pengguna SET peran = 'penjual' WHERE lower(email) = lower($1) RETURNING id, nama", [process.argv[2] ?? '']);
  if (o) await catat(db, { tindakan: 'jadikan_penjual', sasaran: `pengguna:${o.id}`, sekarang: new Date() });
  return o;
});
await pool.end();
console.log(orang ? `${orang.nama} sekarang penjual.` : 'Email itu belum punya akun. Daftar dulu di toko.');
process.exitCode = orang ? 0 : 1;
