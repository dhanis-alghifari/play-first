// Pesanan: dibuat, dipindah tanggalnya, dibatalkan, dan dikirim.
import { batasBayar, bukaJatah, pastikanBisa } from './jadwal.mjs';
import { jadwalkan, satu, semua, transaksi } from './data.mjs';
import { Tolak, tidakDitemukan } from './galat.mjs';

const BENTUK = `id, untuk_tanggal, status, nama_penerima, telepon, kota, alamat, ongkir, total, bayar_sebelum, dibuat_pada`;
export const TULISAN = { menunggu_bayar: 'Menunggu bayar', pembayaran_diproses: 'Pembayaran diproses', lunas: 'Lunas', dikirim: 'Dikirim', batal: 'Batal' };

async function lengkapi(db, daftar) {
  const isi = await semua(db, 'SELECT pesanan_id, produk_id, nama_produk, harga, jumlah, permintaan_khusus FROM isi_pesanan WHERE pesanan_id = ANY($1) ORDER BY id', [daftar.map((p) => p.id)]);
  return daftar.map((p) => ({ ...p, tulisan_status: TULISAN[p.status], isi: isi.filter((x) => x.pesanan_id === p.id).map(({ pesanan_id: _, ...x }) => x) }));
}
export const daftarSendiri = async (db, orang, sebelum) => lengkapi(db, await semua(db, `SELECT ${BENTUK} FROM pesanan WHERE pembeli_id = $1 AND ($2::bigint IS NULL OR id < $2) ORDER BY id DESC LIMIT 20`, [orang.id, sebelum]));
export const daftarSemua = async (db, sebelum) => lengkapi(db, await semua(db, `SELECT ${BENTUK} FROM pesanan WHERE $1::bigint IS NULL OR id < $1 ORDER BY id DESC LIMIT 50`, [sebelum]));
export const daftarOngkir = (db) => semua(db, 'SELECT kota, ongkir FROM tarif_ongkir ORDER BY kota');
export async function buka(db, id, orang) {
  // Nomor dan pemiliknya dicari sekaligus, jadi pesanan orang lain tampak tidak ada.
  const p = await satu(db, `SELECT ${BENTUK} FROM pesanan WHERE id = $1 AND (pembeli_id = $2 OR $3)`, [id, orang.id, orang.peran === 'penjual']);
  if (!p) throw tidakDitemukan();
  return (await lengkapi(db, [p]))[0];
}
// Mengunci pesanannya. Dua permintaan untuk pesanan yang sama akan bergantian.
export async function kunci(db, id, orang) {
  const p = await satu(db, 'SELECT * FROM pesanan WHERE id = $1 AND ($2::bigint IS NULL OR pembeli_id = $2) FOR UPDATE', [id, orang?.id ?? null]);
  if (!p) throw tidakDitemukan();
  return p;
}

export function buat(app, orang, minta) {
  return transaksi(app.pool, async (db) => {
    const sekarang = app.jam();
    const sudah = () => satu(db, 'SELECT id FROM pesanan WHERE pembeli_id = $1 AND kunci_permintaan = $2', [orang.id, minta.kunci]);
    // Pesanan yang sama dikirim ulang, misalnya karena internet putus.
    const lama = await sudah();
    if (lama) return { ...await buka(db, lama.id, orang), sudah_ada: true };

    const atur = await pastikanBisa(db, minta.tanggal, sekarang);
    const barang = new Map((await semua(db, 'SELECT id, nama, harga FROM produk WHERE id = ANY($1) AND dihapus_pada IS NULL', [minta.isi.map((x) => x.produk_id)])).map((b) => [b.id, b]));
    if (minta.isi.some((x) => !barang.has(x.produk_id))) throw new Tolak(409, 'barang_tidak_dijual', 'Ada kue yang sudah tidak dijual. Periksa keranjang Anda', { barang: minta.isi.map((x) => x.produk_id).filter((id) => !barang.has(id)) });
    const tarif = await satu(db, 'SELECT ongkir FROM tarif_ongkir WHERE kota = $1', [minta.kota]);
    if (!tarif) throw new Tolak(409, 'kota_belum_ada', 'Kami belum mengirim ke kota ini', { kolom: 'kota' });

    // Harga hanya dari database. Harga dari browser tidak pernah dibaca.
    const total = minta.isi.reduce((n, x) => n + barang.get(x.produk_id).harga * x.jumlah, tarif.ongkir);
    if (minta.total_terlihat !== null && minta.total_terlihat !== total) {
      throw new Tolak(409, 'harga_berubah', 'Harganya berubah sejak halaman ini dibuka', { total_lama: minta.total_terlihat, total_baru: total });
    }
    const pesanan = await satu(db, `INSERT INTO pesanan (pembeli_id, kunci_permintaan, untuk_tanggal, nama_penerima, telepon, kota, alamat, ongkir, total, bayar_sebelum, dibuat_pada)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) ON CONFLICT (pembeli_id, kunci_permintaan) DO NOTHING RETURNING id`,
    [orang.id, minta.kunci, minta.tanggal, minta.nama_penerima, minta.telepon, minta.kota, minta.alamat, tarif.ongkir, total, batasBayar(sekarang, minta.tanggal, atur), sekarang]);
    if (!pesanan) return { ...await buka(db, (await sudah()).id, orang), sudah_ada: true };
    for (const x of minta.isi) {
      const { nama, harga } = barang.get(x.produk_id);
      await db.query('INSERT INTO isi_pesanan (pesanan_id, produk_id, nama_produk, harga, jumlah, permintaan_khusus) VALUES ($1, $2, $3, $4, $5, $6)', [pesanan.id, x.produk_id, nama, harga, x.jumlah, x.permintaan_khusus]);
    }
    return buka(db, pesanan.id, orang);
  });
}
export function pindahTanggal(app, orang, id, tanggal) {
  return transaksi(app.pool, async (db) => {
    const p = await kunci(db, id, orang);
    if (p.status !== 'menunggu_bayar') throw new Tolak(409, 'tidak_bisa_pindah', p.status === 'batal' ? 'Pesanan sudah batal. Buat pesanan baru' : 'Pesanan sudah dibayar atau sedang dibayar, jadi tanggalnya tidak bisa diganti');
    const atur = await pastikanBisa(db, tanggal, app.jam());
    await db.query('UPDATE pesanan SET untuk_tanggal = $2, bayar_sebelum = $3 WHERE id = $1', [id, tanggal, batasBayar(p.dibuat_pada, tanggal, atur)]);
    return buka(db, id, orang);
  });
}
// Pemanggil sudah mengunci pesanannya, dan sudah memastikan uangnya belum masuk.
export async function jadikanBatal(db, p) {
  await bukaJatah(db, p);
  await db.query("UPDATE pesanan SET status = 'batal', jatah_terpakai = false WHERE id = $1", [p.id]);
  return satu(db, "UPDATE pembayaran SET status = 'gagal' WHERE pesanan_id = $1 AND status = 'menunggu' RETURNING kunci_idempoten", [p.id]);
}
export async function batalkan(app, orang, id) {
  const { hasil, berjalan } = await transaksi(app.pool, async (db) => {
    const p = await kunci(db, id, orang);
    if (['lunas', 'dikirim'].includes(p.status)) throw new Tolak(409, 'sudah_lunas', `Pesanan sudah lunas. Untuk membatalkan, hubungi penjual: ${app.kontak}`, { kontak: app.kontak });
    const pembayaran = p.status === 'batal' ? null : await jadikanBatal(db, p);
    return { hasil: await buka(db, id, orang), berjalan: pembayaran?.kunci_idempoten };
  });
  // Kalau penutupan ini gagal dan uangnya telanjur masuk, kabarnya akan membuat pengembalian uang.
  if (berjalan) await app.pembayaran.tutup(berjalan).catch((galat) => console.error('Tagihan belum tertutup:', galat.message));
  return hasil;
}
export function tandaiDikirim(app, id, pelaku) {
  return transaksi(app.pool, async (db) => {
    const p = await kunci(db, id);
    if (p.status === 'dikirim') return buka(db, id, pelaku);
    if (p.status !== 'lunas') throw new Tolak(409, 'belum_lunas', `Pesanan ini belum lunas. Statusnya masih ${TULISAN[p.status]}`);
    await db.query("UPDATE pesanan SET status = 'dikirim' WHERE id = $1", [id]);
    await jadwalkan(db, { jenis: 'email', kunci: `dikirim:${id}`, isi: { surat: 'dikirim', pesanan: id }, pada: app.jam() });
    return buka(db, id, pelaku);
  });
}
export async function yangDibuat(db, tanggal) {
  const baris = await semua(db, `SELECT p.id AS pesanan, i.nama_produk AS nama, i.jumlah, i.permintaan_khusus FROM pesanan p JOIN isi_pesanan i ON i.pesanan_id = p.id
    WHERE p.untuk_tanggal = $1 AND p.status = 'lunas' ORDER BY i.nama_produk, p.id, i.id`, [tanggal]);
  const jumlah = new Map();
  for (const b of baris) jumlah.set(b.nama, (jumlah.get(b.nama) ?? 0) + b.jumlah);
  return {
    tanggal,
    barang: [...jumlah].map(([nama, n]) => ({ nama, jumlah: n })),
    permintaan: baris.filter((b) => b.permintaan_khusus),
    pesan: baris.length ? null : 'Belum ada yang harus dibuat untuk hari ini',
  };
}
