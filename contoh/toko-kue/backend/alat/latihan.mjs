// Menyalakan toko latihan lengkap: npm run latihan
// Database, layanan pembayaran, dan email semuanya pura-pura dan hanya ada di laptop ini.
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { emailLatihan } from '../latihan/email.mjs';
import { buatLayananLatihan } from '../latihan/layanan-pembayaran.mjs';
import { bukaData, migrasi } from '../sumber/data.mjs';
import { layananPembayaran } from '../sumber/pembayaran.mjs';
import { buatToko } from '../sumber/toko.mjs';
import { PASSWORD_LATIHAN, isiContoh } from './isi-contoh.mjs';
import { nyalakanPostgres } from './postgres.mjs';

const folder = (nama) => fileURLToPath(new URL(`../.latihan/${nama}`, import.meta.url));
const [PORT, PORT_BAYAR] = [Number(process.env.PORT ?? 4000), Number(process.env.PORT_BAYAR ?? 4001)];
const postgres = nyalakanPostgres({ data: folder('database') });
const pool = bukaData(postgres.alamat('postgres'));
await migrasi(pool);
await isiContoh(pool);

const kunciServer = randomBytes(24).toString('hex');
const alamatToko = `http://localhost:${PORT}`;
const bayar = buatLayananLatihan({ kunciServer, kabarKe: () => `${alamatToko}/kabar-pembayaran`, alamat: () => `http://localhost:${PORT_BAYAR}` });
const { server, kerjakan } = buatToko({
  pool, alamatToko, rahasia: randomBytes(32).toString('hex'), kontak: 'WhatsApp 0800-000-000', folderFoto: folder('foto/'), email: emailLatihan(folder('email/')),
  pembayaran: layananPembayaran({ alamat: `http://localhost:${PORT_BAYAR}`, kunciServer }),
});
bayar.server.listen(PORT_BAYAR, '127.0.0.1');
server.listen(PORT, '127.0.0.1', () => console.log(`Toko latihan menyala di ${alamatToko}
Coba buka ${alamatToko}/produk dan ${alamatToko}/tanggal
Akun: penjual@contoh.test, ani@contoh.test, budi@contoh.test. Password: ${PASSWORD_LATIHAN}
Email yang "terkirim" ada di folder .latihan/email
Tekan Ctrl+C untuk berhenti.`));

let sibuk = false;
const putaran = setInterval(async () => {
  if (sibuk) return;
  sibuk = true;
  await kerjakan().catch((galat) => console.error(galat.message));
  sibuk = false;
}, 2000);
let berhenti = false;
for (const tanda of ['SIGINT', 'SIGTERM']) {
  process.on(tanda, async () => {
    if (berhenti) return;
    berhenti = true;
    clearInterval(putaran);
    for (const s of [server, bayar.server]) { s.close(); s.closeAllConnections(); }
    await pool.end().catch(() => {});
    postgres.berhenti();
    process.exit(0);
  });
}
