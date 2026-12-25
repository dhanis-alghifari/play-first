// Menyalakan satu toko lengkap untuk satu berkas tes, dengan database sendiri dan jam yang bisa diputar.
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after } from 'node:test';
import { hashPassword } from '../sumber/akun.mjs';
import { bukaData, migrasi, satu } from '../sumber/data.mjs';
import { layananPembayaran } from '../sumber/pembayaran.mjs';
import { buatToko } from '../sumber/toko.mjs';
import { buatLayananLatihan } from '../latihan/layanan-pembayaran.mjs';

if (!process.env.UJI_DATABASE) throw new Error('Jalankan lewat "npm run tes", supaya memakai database sementara');
export const alamatDatabase = (nama) => process.env.UJI_DATABASE.replace(/NAMA$/, nama);
export const PASSWORD = 'password-latihan-123';
export const RAHASIA = randomBytes(32).toString('hex');

export async function databaseBaru() {
  const nama = `uji_${randomBytes(6).toString('hex')}`;
  const induk = bukaData(alamatDatabase('postgres'), { maks: 1 });
  await induk.query(`CREATE DATABASE ${nama}`);
  await induk.end();
  return nama;
}
const dengarkan = (server) => new Promise((siap) => { server.listen(0, '127.0.0.1', () => siap(`http://127.0.0.1:${server.address().port}`)); });

export async function siapkanToko({ database, mulai = '2026-12-24T03:00:00Z', layananLama, layar = false } = {}) {
  const nama = database ?? await databaseBaru();
  const poolToko = bukaData(alamatDatabase(nama));
  // Query milik tes lewat sambungan sendiri yang tidak dicatat, supaya yang diukur hanya query toko.
  const pool = bukaData(`${alamatDatabase(nama)}?options=-c%20log_statement%3Dnone`);
  await migrasi(pool);
  const folder = mkdtempSync(join(tmpdir(), 'kue-foto-'));
  let kini = new Date(mulai);
  const jam = () => new Date(kini);
  const kotakSurat = [];
  const surat = { mati: false };
  const kunciServer = layananLama?.kunciServer ?? randomBytes(24).toString('hex');
  let alamatToko;
  const layanan = layananLama ?? Object.assign(buatLayananLatihan({ kunciServer, kabarKe: () => `${alamatToko}/kabar-pembayaran`, alamat: () => layanan.alamat, jam }), { kunciServer });
  layanan.alamat ??= await dengarkan(layanan.server);
  const log = [];
  const { app, server, kerjakan } = buatToko({
    pool: poolToko, jam, rahasia: RAHASIA, folderFoto: folder, kontak: 'WhatsApp 0800-000-000', lewatProxy: !layar, tanpaHttps: layar, alamatToko: 'https://toko.contoh.test',
    pembayaran: layananPembayaran({ alamat: layanan.alamat, kunciServer, batasWaktu: 3000 }),
    email: { async kirim(s) { if (surat.mati) throw new Error('layanan email mati'); kotakSurat.push(s); } },
    log: (nomor, galat) => log.push({ nomor, galat }),
  });
  alamatToko = await dengarkan(server);
  if (layar) app.alamatToko = alamatToko;
  const sandi = await hashPassword(PASSWORD);
  let nomorOrang = 0;

  // Meminta seperti browser. Setiap orang punya alamat jaringan sendiri, supaya batas percobaannya tidak bercampur.
  async function minta(orang, cara, jalan, isi, { kepala = {}, mentah } = {}) {
    const jawaban = await fetch(alamatToko + jalan, {
      method: cara, body: mentah ?? (isi && JSON.stringify(isi)),
      headers: { ...((isi || mentah) && { 'content-type': 'application/json' }), 'x-forwarded-for': orang?.jaringan ?? '203.0.113.1', ...(orang?.kuki && { cookie: orang.kuki }), ...kepala },
    });
    const badan = Buffer.from(await jawaban.arrayBuffer());
    const kukiBaru = jawaban.headers.get('set-cookie');
    if (orang && kukiBaru) orang.kuki = kukiBaru.split(';')[0];
    return { status: jawaban.status, kepala: jawaban.headers, badan, isi: jawaban.headers.get('content-type')?.includes('json') ? JSON.parse(badan) : null };
  }
  // Orang baru yang sudah masuk. Lewat pintu yang asli, kecuali cepat: true untuk membuat banyak orang sekaligus.
  async function orangBaru({ nama: namaOrang = 'Ani', peran = 'pembeli', cepat = false } = {}) {
    nomorOrang += 1;
    const orang = { nama: namaOrang, email: `orang${nomorOrang}@contoh.test`, jaringan: `10.0.${nomorOrang >> 8}.${nomorOrang & 255}` };
    orang.id = (await satu(pool, 'INSERT INTO pengguna (nama, email, sandi_hash, peran) VALUES ($1, $2, $3, $4) RETURNING id', [namaOrang, orang.email, sandi, peran])).id;
    if (cepat) {
      const { createHash } = await import('node:crypto');
      const token = randomBytes(32).toString('base64url');
      await pool.query('INSERT INTO sesi VALUES ($1, $2, $3)', [createHash('sha256').update(token).digest(), orang.id, new Date(kini.getTime() + 86_400_000)]);
      orang.kuki = `__Host-sesi=${token}`;
    } else await minta(orang, 'POST', '/masuk', { email: orang.email, password: PASSWORD });
    return orang;
  }
  // Database hasil pemulihan sudah berisi, jadi tidak diisi lagi.
  const penjual = database ? null : await orangBaru({ nama: 'Penjual', peran: 'penjual' });
  const kue = {};
  if (!database) {
    for (const [kunci, namaKue, harga] of [['cokelat', 'Kue Ulang Tahun Cokelat', 250_000], ['nastar', 'Nastar 1 toples', 85_000], ['brownies', 'Brownies Panggang', 95_000]]) {
      kue[kunci] = (await satu(pool, 'INSERT INTO produk (nama, harga) VALUES ($1, $2) RETURNING id', [namaKue, harga])).id;
    }
    await pool.query("INSERT INTO tarif_ongkir (kota, ongkir) VALUES ('Bandung', 15000)");
  }

  const toko = {
    app, pool, nama, alamat: alamatToko, layanan, kotakSurat, surat, log, penjual, kue, minta, orangBaru, kerjakan,
    putarJam(waktu) { kini = new Date(waktu); },
    majukan(menit) { kini = new Date(kini.getTime() + menit * 60_000); },
    isiPesanan: (tanggal, ubahan = {}) => ({ kunci_permintaan: randomUUID(), tanggal, kota: 'Bandung', nama_penerima: 'Ani', telepon: '0800-000-000', alamat: 'Jalan Contoh 1', isi: [{ produk_id: kue.cokelat, jumlah: 1 }], ...ubahan }),
    async pesan(orang, tanggal, ubahan) {
      const j = await minta(orang, 'POST', '/pesanan', toko.isiPesanan(tanggal, ubahan));
      if (j.status !== 201) throw new Error(`Pesanan ditolak: ${JSON.stringify(j.isi)}`);
      return j.isi;
    },
    bayar: (orang, id) => minta(orang, 'POST', `/pesanan/${id}/bayar`),
    kunciBayar: async (id) => (await satu(pool, 'SELECT kunci_idempoten FROM pembayaran WHERE pesanan_id = $1 ORDER BY id DESC LIMIT 1', [id])).kunci_idempoten,
    // Menekan Bayar di toko, lalu menyelesaikannya di layanan pembayaran.
    async lunasi(orang, id) {
      const j = await toko.bayar(orang, id);
      if (j.status !== 200) throw new Error(`Bayar ditolak: ${JSON.stringify(j.isi)}`);
      await layanan.selesaikan(await toko.kunciBayar(id), 'berhasil');
    },
    async pesanLunas(orang, tanggal, ubahan) { const p = await toko.pesan(orang, tanggal, ubahan); await toko.lunasi(orang, p.id); return p; },
    status: async (id) => (await satu(pool, 'SELECT status FROM pesanan WHERE id = $1', [id])).status,
    terisi: async (tanggal) => (await satu(pool, 'SELECT terisi FROM jadwal WHERE tanggal = $1', [tanggal]))?.terisi ?? 0,
    aturJadwal: (tanggal, isi) => minta(penjual, 'PUT', `/penjual/jadwal/${tanggal}`, isi),
    keadaan: async (tanggal) => (await minta(null, 'GET', '/tanggal')).isi.tanggal.find((t) => t.tanggal === tanggal)?.keadaan,
    async tutup({ denganLayanan = true } = {}) {
      server.close(); server.closeAllConnections();
      if (denganLayanan) { layanan.server.close(); layanan.server.closeAllConnections(); }
      await Promise.all([poolToko.end(), pool.end()]);
      rmSync(folder, { recursive: true, force: true });
    },
  };
  return toko;
}
export async function tokoUntukTes(pilihan) {
  const toko = await siapkanToko(pilihan);
  after(() => toko.tutup());
  return toko;
}
export const hitung = async (toko, tabel, syarat = 'true') => (await satu(toko.pool, `SELECT count(*) AS n FROM ${tabel} WHERE ${syarat}`)).n;
// 24 Desember 2026 adalah hari Kamis.
export const [KAMIS, JUMAT, SABTU, MINGGU, SENIN] = ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28'];
