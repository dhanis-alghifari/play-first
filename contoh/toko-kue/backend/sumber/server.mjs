// Menerima permintaan, memeriksa siapa yang meminta, lalu meneruskannya ke pintu yang tepat.
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { LAMA_SESI, siapa } from './akun.mjs';
import { Tolak } from './galat.mjs';
import { PINTU } from './pintu.mjs';

const KUKI = '__Host-sesi';
const KEPALA = {
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'", 'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer',
};
const kuki = (token, detik) => `${KUKI}=${token}; Path=/; Max-Age=${detik}; HttpOnly; Secure; SameSite=Lax`;

async function bacaBadan(permintaan, batas) {
  const potongan = [];
  let ukuran = 0;
  for await (const p of permintaan) {
    ukuran += p.length;
    if (ukuran > batas) throw new Tolak(413, 'terlalu_besar', 'Yang dikirim terlalu besar', { tutup: true });
    potongan.push(p);
  }
  return Buffer.concat(potongan);
}
function bacaJson(badan, kepala) {
  if (!badan.length) return {};
  if (!/^application\/json\b/i.test(kepala['content-type'] ?? '')) throw new Tolak(415, 'bukan_json', 'Isian tidak bisa dibaca');
  let isi;
  try { isi = JSON.parse(badan); } catch { /* ditolak di bawah */ }
  if (!isi || typeof isi !== 'object' || Array.isArray(isi)) throw new Tolak(400, 'isian_salah', 'Isian tidak bisa dibaca');
  return isi;
}
// Di belakang satu proxy, alamat asli ada di ujung kanan. Sisanya bisa dikarang pengirim.
const alamatJaringan = (app, permintaan) => (app.lewatProxy && permintaan.headers['x-forwarded-for']?.split(',').at(-1).trim()) || permintaan.socket.remoteAddress;

async function layani(app, permintaan) {
  const { method, headers } = permintaan;
  const url = new URL(permintaan.url, 'http://toko');
  const cocok = PINTU.filter((p) => p.pola.test(url.pathname));
  const pintu = cocok.find((p) => p.cara === method);
  if (!pintu) throw new Tolak(cocok.length ? 405 : 404, 'tidak_ditemukan', 'Halaman tidak ditemukan');
  // Situs lain tidak boleh menekan tombol di toko ini atas nama pembeli.
  if (method !== 'GET' && pintu.siapa !== 'layanan' && headers.origin && headers.origin !== app.alamatToko) throw new Tolak(403, 'asal_salah', 'Permintaan ditolak');

  const sesi = headers.cookie?.split(';').map((k) => k.trim()).find((k) => k.startsWith(`${KUKI}=`))?.slice(KUKI.length + 1);
  const orang = ['masuk', 'penjual'].includes(pintu.siapa) ? await siapa(app, sesi) : null;
  if (['masuk', 'penjual'].includes(pintu.siapa) && !orang) throw new Tolak(401, 'belum_masuk', 'Masuk dulu ke akun Anda');
  if (pintu.siapa === 'penjual' && orang.peran !== 'penjual') throw new Tolak(403, 'bukan_penjual', 'Bagian ini hanya untuk penjual');

  const badan = method === 'GET' ? Buffer.alloc(0) : await bacaBadan(permintaan, pintu.besar ? 14 * 1024 * 1024 : 64 * 1024);
  const { pathname, searchParams: kueri } = url;
  const hasil = await pintu.jalankan({
    app, orang, sesi, kueri, kepala: headers, jaringan: alamatJaringan(app, permintaan), param: { ...pintu.pola.exec(pathname).groups },
    ...(pintu.mentah ? { mentah: badan } : { isi: bacaJson(badan, headers) }),
  });
  return { hasil, simpan: pintu.simpan };
}

export function buatServer(app) {
  const server = createServer(async (permintaan, jawaban) => {
    const kirim = (status, isi, kepala = {}) => {
      const badan = Buffer.isBuffer(isi) ? isi : Buffer.from(JSON.stringify(isi));
      jawaban.writeHead(status, { ...KEPALA, 'content-type': 'application/json; charset=utf-8', 'content-length': badan.length, ...kepala }).end(badan);
    };
    try {
      const { hasil, simpan } = await layani(app, permintaan);
      if (hasil.berkas) { kirim(200, hasil.berkas, { 'content-type': hasil.jenis, 'cache-control': simpan }); return; }
      const { sesiBaru, hapusSesi, status_jawaban: status = 200, ...isi } = hasil;
      kirim(status, isi, { 'cache-control': simpan, ...(sesiBaru && { 'set-cookie': kuki(sesiBaru, LAMA_SESI / 1000) }), ...(hapusSesi && { 'set-cookie': kuki('', 0) }) });
    } catch (galat) {
      // Pembeli hanya melihat nomornya. Rinciannya dicari di log dengan nomor itu.
      const nomor = randomUUID().slice(0, 8);
      if (galat instanceof Tolak) {
        const { tutup, ...tambahan } = galat.tambahan;
        kirim(galat.status, { kode: galat.kode, pesan: galat.message, nomor_kejadian: nomor, ...tambahan }, { 'cache-control': 'no-store', ...(tutup && { connection: 'close' }) });
      } else {
        app.log(nomor, galat);
        if (!jawaban.headersSent) kirim(500, { kode: 'rusak', pesan: 'Ada gangguan di toko. Coba lagi sebentar lagi', nomor_kejadian: nomor }, { 'cache-control': 'no-store' });
      }
    }
  });
  server.requestTimeout = 30_000;
  server.headersTimeout = 10_000;
  return server;
}
