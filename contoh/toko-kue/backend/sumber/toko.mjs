// Merakit toko dari bagian-bagiannya. Tes mengganti jam, email, dan layanan pembayarannya di sini.
import { buatServer } from './server.mjs';
import { kerjakan } from './pekerja.mjs';

export function buatToko({ pool, pembayaran, email, rahasia, alamatToko, folderFoto, kontak, namaToko = 'Dapur Manis', lewatProxy = false, tanpaHttps = false, jam = () => new Date(), log = (nomor, galat) => console.error(nomor, galat) }) {
  if (!rahasia || rahasia.length < 32) throw new Error('SESSION_SECRET harus terisi, paling sedikit 32 huruf acak');
  const app = { pool, pembayaran, email, rahasia, alamatToko, folderFoto, kontak, namaToko, lewatProxy, tanpaHttps, jam, log };
  return { app, server: buatServer(app), kerjakan: () => kerjakan(app) };
}
