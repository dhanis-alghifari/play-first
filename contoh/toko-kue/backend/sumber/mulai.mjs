// Menyalakan toko: npm run mulai
import { fileURLToPath } from 'node:url';
import { emailLatihan } from '../latihan/email.mjs';
import { bukaData, migrasi } from './data.mjs';
import { layananPembayaran } from './pembayaran.mjs';
import { buatToko } from './toko.mjs';

export function daftarKunci(nama) {
  const kurang = nama.filter((n) => !process.env[n]);
  if (kurang.length) { console.error(`Belum terisi di .env: ${kurang.join(', ')}`); process.exit(1); }
}
daftarKunci(['DATABASE_URL', 'SESSION_SECRET', 'PEMBAYARAN_KUNCI_SERVER', 'PEMBAYARAN_ALAMAT', 'ALAMAT_TOKO', 'KONTAK_PENJUAL']);
const { DATABASE_URL, SESSION_SECRET, PEMBAYARAN_KUNCI_SERVER, PEMBAYARAN_ALAMAT, ALAMAT_TOKO, KONTAK_PENJUAL, PORT = '4000', LEWAT_PROXY, NODE_ENV } = process.env;
// Pembayaran dan email di contoh ini masih latihan. Toko sungguhan tidak boleh menyala dengannya.
if (NODE_ENV === 'production') { console.error('Layanan pembayaran dan email asli belum dipasang. Lihat README.md, bagian "Sebelum dipakai sungguhan".'); process.exit(1); }

const pool = bukaData(DATABASE_URL);
await migrasi(pool);
const { server, kerjakan } = buatToko({
  pool, tanpaHttps: ALAMAT_TOKO.startsWith('http://localhost'), rahasia: SESSION_SECRET, alamatToko: ALAMAT_TOKO, kontak: KONTAK_PENJUAL, lewatProxy: LEWAT_PROXY === 'ya',
  pembayaran: layananPembayaran({ alamat: PEMBAYARAN_ALAMAT, kunciServer: PEMBAYARAN_KUNCI_SERVER }),
  email: emailLatihan(fileURLToPath(new URL('../.latihan/email/', import.meta.url))),
  folderFoto: fileURLToPath(new URL('../.latihan/foto/', import.meta.url)),
});
server.listen(Number(PORT), () => console.log(`Toko menyala di http://localhost:${PORT}`));

let berhenti = false;
let putaran;
const putar = async () => {
  await kerjakan().catch((galat) => console.error('Pekerjaan belakang gagal:', galat.message));
  if (!berhenti) putaran = setTimeout(() => { sedang = putar(); }, 5000);
};
let sedang = putar();
// Permintaan yang sedang berjalan diselesaikan dulu sebelum berhenti.
for (const tanda of ['SIGINT', 'SIGTERM']) {
  process.once(tanda, async () => {
    berhenti = true;
    clearTimeout(putaran);
    server.close();
    server.closeIdleConnections();
    await sedang;
    await pool.end();
  });
}
