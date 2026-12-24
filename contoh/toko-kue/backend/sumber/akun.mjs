// Akun, password, dan sesi. Password dan token asli tidak pernah disimpan.
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { hash, verify } from '@node-rs/argon2';
import { catat, jadwalkan, satu, semua, transaksi } from './data.mjs';
import { Tolak } from './galat.mjs';

const ARGON = { memoryCost: 19_456, timeCost: 2, parallelism: 1 }; // Bawaannya argon2id.
const DITAHAN = 15 * 60_000;
const BATAS = { akun: 5, jaringan: 20 };
export const LAMA_SESI = 14 * 86_400_000;
const LAMA_TAUTAN = 30 * 60_000;

const sidik = (token) => createHash('sha256').update(token).digest();
export const hashPassword = (password) => hash(password, ARGON);
// Dipakai kalau emailnya tidak dikenal, supaya lamanya menjawab tidak membocorkan siapa yang punya akun.
const HASH_KOSONG = hashPassword(randomBytes(16).toString('hex'));

// Setiap percobaan dihitung sebelum password diperiksa, supaya tebakan yang dikirim bersamaan ikut terhitung.
async function hitungPercobaan(app, jenis, siapa, tujuan) {
  const kunci = `${jenis}:${createHmac('sha256', app.rahasia).update(`${tujuan}:${siapa}`).digest('hex')}`;
  const sekarang = app.jam();
  const boleh = await transaksi(app.pool, async (db) => {
    await db.query('INSERT INTO percobaan_masuk (kunci, diubah_pada) VALUES ($1, $2) ON CONFLICT DO NOTHING', [kunci, sekarang]);
    const p = await satu(db, 'SELECT * FROM percobaan_masuk WHERE kunci = $1 FOR UPDATE', [kunci]);
    if (p.ditahan_sampai > sekarang) return false;
    const lama = p.ditahan_sampai || sekarang - p.diubah_pada > DITAHAN;
    const jumlah = (lama ? 0 : p.jumlah_salah) + 1;
    await db.query('UPDATE percobaan_masuk SET jumlah_salah = $2, ditahan_sampai = $3, diubah_pada = $4 WHERE kunci = $1',
      [kunci, jumlah, jumlah >= BATAS[jenis] ? new Date(sekarang.getTime() + DITAHAN) : null, sekarang]);
    return true;
  });
  if (!boleh) throw new Tolak(429, 'terlalu_sering', 'Terlalu banyak percobaan. Coba lagi 15 menit lagi');
  return kunci;
}
// Percobaan yang berhasil tidak dihitung salah.
const lupakanAkun = (db, kunci) => db.query('DELETE FROM percobaan_masuk WHERE kunci = $1', [kunci]);
const kurangi = (db, kunci) => db.query('UPDATE percobaan_masuk SET jumlah_salah = greatest(jumlah_salah - 1, 0), ditahan_sampai = NULL WHERE kunci = $1', [kunci]);

export async function daftar(app, { nama, email, password, jaringan }) {
  await hitungPercobaan(app, 'jaringan', jaringan, 'daftar');
  const sandi = await hashPassword(password);
  const sekarang = app.jam();
  await transaksi(app.pool, async (db) => {
    const baru = await satu(db, 'INSERT INTO pengguna (nama, email, sandi_hash, dibuat_pada) VALUES ($1, $2, $3, $4) ON CONFLICT (lower(email)) DO NOTHING RETURNING id', [nama, email, sandi, sekarang]);
    // Yang ternyata sudah punya akun diberi tahu lewat emailnya, bukan di layar.
    if (!baru) {
      const lama = await satu(db, 'SELECT id FROM pengguna WHERE lower(email) = $1', [email]);
      await jadwalkan(db, { jenis: 'email', kunci: `sudah-punya:${lama.id}:${sekarang.toISOString().slice(0, 10)}`, isi: { surat: 'sudah_punya_akun', pengguna: lama.id }, pada: sekarang });
    }
  });
}
export async function masuk(app, { email, password, jaringan, sesiLama }) {
  const kunciAkun = await hitungPercobaan(app, 'akun', email, 'masuk');
  const kunciJaringan = await hitungPercobaan(app, 'jaringan', jaringan, 'masuk');
  const orang = await satu(app.pool, 'SELECT id, nama, peran, sandi_hash FROM pengguna WHERE lower(email) = $1', [email]);
  const cocok = await verify(orang?.sandi_hash ?? await HASH_KOSONG, password);
  if (!orang || !cocok) throw new Tolak(401, 'masuk_gagal', 'Email atau password salah');
  const token = randomBytes(32).toString('base64url');
  const sekarang = app.jam();
  await transaksi(app.pool, async (db) => {
    await lupakanAkun(db, kunciAkun);
    await kurangi(db, kunciJaringan);
    // Token lama tidak dipakai lagi setelah masuk.
    if (sesiLama) await db.query('DELETE FROM sesi WHERE token_hash = $1', [sidik(sesiLama)]);
    await db.query('INSERT INTO sesi (token_hash, pengguna_id, berakhir_pada) VALUES ($1, $2, $3)', [sidik(token), orang.id, new Date(sekarang.getTime() + LAMA_SESI)]);
    await catat(db, { pelaku: orang.id, tindakan: 'masuk', sasaran: `pengguna:${orang.id}`, sekarang });
  });
  return { token, nama: orang.nama, peran: orang.peran };
}
export const keluar = (app, token) => app.pool.query('DELETE FROM sesi WHERE token_hash = $1', [sidik(token)]);
export function siapa(app, token) {
  if (!token) return null;
  return satu(app.pool, 'SELECT p.id, p.nama, p.peran FROM sesi s JOIN pengguna p ON p.id = s.pengguna_id WHERE s.token_hash = $1 AND s.berakhir_pada > $2', [sidik(token), app.jam()]);
}

export async function lupaPassword(app, { email, jaringan }) {
  await hitungPercobaan(app, 'akun', email, 'lupa');
  await hitungPercobaan(app, 'jaringan', jaringan, 'lupa');
  // Tokennya baru dibuat saat email dikirim, jadi token asli tidak pernah menunggu di database.
  await app.pool.query(`INSERT INTO tugas_belakang (jenis, kunci, isi, jalankan_pada)
    SELECT 'email', $2, jsonb_build_object('surat', 'lupa_password', 'pengguna', id), $3 FROM pengguna WHERE lower(email) = $1`, [email, `lupa:${randomBytes(12).toString('hex')}`, app.jam()]);
}
export async function buatTautan(app, pengguna) {
  const token = randomBytes(32).toString('base64url');
  await app.pool.query('INSERT INTO tautan_sekali_pakai (token_hash, pengguna_id, berakhir_pada) VALUES ($1, $2, $3)', [sidik(token), pengguna, new Date(app.jam().getTime() + LAMA_TAUTAN)]);
  return token;
}
export async function passwordBaru(app, { token, password, jaringan }) {
  await hitungPercobaan(app, 'jaringan', jaringan, 'tautan');
  const sandi = await hashPassword(password);
  const sekarang = app.jam();
  await transaksi(app.pool, async (db) => {
    const tautan = await satu(db, 'UPDATE tautan_sekali_pakai SET dipakai_pada = $2 WHERE token_hash = $1 AND dipakai_pada IS NULL AND berakhir_pada > $2 RETURNING pengguna_id', [sidik(token), sekarang]);
    if (!tautan) throw new Tolak(410, 'tautan_mati', 'Tautan sudah tidak berlaku. Minta tautan baru', { bisa_kirim_lagi: true });
    await db.query('UPDATE pengguna SET sandi_hash = $2 WHERE id = $1', [tautan.pengguna_id, sandi]);
    await db.query('DELETE FROM sesi WHERE pengguna_id = $1', [tautan.pengguna_id]);
    await db.query('DELETE FROM tautan_sekali_pakai WHERE pengguna_id = $1 AND dipakai_pada IS NULL', [tautan.pengguna_id]);
    await catat(db, { pelaku: tautan.pengguna_id, tindakan: 'ganti_password', sasaran: `pengguna:${tautan.pengguna_id}`, sekarang });
  });
}

// Data orangnya dihapus, angka pesanannya tetap untuk pembukuan.
export async function hapusAkun(app, { orang, password }) {
  const kunci = await hitungPercobaan(app, 'akun', orang.id, 'hapus');
  const { sandi_hash: sandi } = await satu(app.pool, 'SELECT sandi_hash FROM pengguna WHERE id = $1', [orang.id]);
  if (!await verify(sandi, password)) throw new Tolak(401, 'masuk_gagal', 'Password salah');
  if (orang.peran === 'penjual') throw new Tolak(409, 'akun_penjual', 'Akun penjual tidak bisa dihapus dari sini');
  await transaksi(app.pool, async (db) => {
    // Mengunci akunnya juga menahan pesanan baru yang sedang dibuat, karena pesanan menunjuk ke akun ini.
    await db.query('SELECT 1 FROM pengguna WHERE id = $1 FOR UPDATE', [orang.id]);
    const berjalan = await semua(db, "SELECT id FROM pesanan WHERE pembeli_id = $1 AND status IN ('menunggu_bayar', 'pembayaran_diproses', 'lunas')", [orang.id]);
    if (berjalan.length) throw new Tolak(409, 'pesanan_berjalan', 'Masih ada pesanan yang berjalan. Batalkan atau tunggu sampai dikirim');
    await db.query("UPDATE pengguna SET nama = 'Akun dihapus', email = 'dihapus-' || id || '@tidak-ada.invalid', sandi_hash = $2 WHERE id = $1", [orang.id, await hashPassword(randomBytes(32).toString('hex'))]);
    await db.query('UPDATE isi_pesanan SET permintaan_khusus = NULL WHERE pesanan_id IN (SELECT id FROM pesanan WHERE pembeli_id = $1)', [orang.id]);
    await db.query("UPDATE pesanan SET nama_penerima = '-', telepon = '-', alamat = '-' WHERE pembeli_id = $1", [orang.id]);
    await db.query('DELETE FROM sesi WHERE pengguna_id = $1', [orang.id]);
    await db.query('DELETE FROM tautan_sekali_pakai WHERE pengguna_id = $1', [orang.id]);
    await lupakanAkun(db, kunci);
    await catat(db, { tindakan: 'hapus_akun', sasaran: `pengguna:${orang.id}`, sekarang: app.jam() });
  });
}
