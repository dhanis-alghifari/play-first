// Kue di rak dan fotonya.
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { catat, satu, semua, transaksi } from './data.mjs';
import { Tolak, tidakDitemukan } from './galat.mjs';

const PER_HALAMAN = 24;

export async function rak(db, { sebelum, cari, kategori, nomor }) {
  // Tanda % dan _ punya arti khusus saat mencari, jadi dijadikan huruf biasa.
  const pola = cari ? `%${cari.replace(/[\\%_]/g, '\\$&')}%` : null;
  const barang = await semua(db, `SELECT id, nama, keterangan, foto_url, harga, kategori FROM produk
    WHERE dihapus_pada IS NULL AND ($1::bigint IS NULL OR id < $1) AND ($2::text IS NULL OR nama ILIKE $2)
      AND ($4::text IS NULL OR kategori = $4) AND ($5::bigint[] IS NULL OR id = ANY($5)) ORDER BY id DESC LIMIT $3`, [sebelum, pola, PER_HALAMAN + 1, kategori, nomor]);
  const lanjut = barang.length > PER_HALAMAN;
  return { barang: barang.slice(0, PER_HALAMAN), lanjut_dari: lanjut ? barang[PER_HALAMAN - 1].id : null };
}
export const daftarKategori = async (db) => (await semua(db, 'SELECT DISTINCT kategori FROM produk WHERE dihapus_pada IS NULL AND kategori IS NOT NULL ORDER BY kategori')).map((k) => k.kategori);
// Untuk penjual: yang disembunyikan ikut tampil, supaya bisa ditampilkan lagi.
export const daftarPenjual = (db, sebelum) => semua(db, `SELECT id, nama, keterangan, foto_url, harga, kategori, dihapus_pada IS NOT NULL AS disembunyikan FROM produk
  WHERE $1::bigint IS NULL OR id < $1 ORDER BY id DESC LIMIT 50`, [sebelum]);
// Jenis gambar dibaca dari isinya, bukan dari namanya. Dikecilkan dan dibuat ulang supaya ringan di HP.
async function simpanFoto(app, foto) {
  if (foto === undefined || foto === null) return null;
  const tolak = () => new Tolak(400, 'foto_salah', 'Foto harus JPG, PNG, atau WebP, paling besar 10 MB', { kolom: 'foto' });
  if (typeof foto !== 'string') throw tolak();
  const isi = Buffer.from(foto, 'base64');
  if (!isi.length || isi.length > 10 * 1024 * 1024) throw tolak();
  let kecil;
  try {
    const gambar = sharp(isi, { limitInputPixels: 50_000_000 });
    if (!['jpeg', 'png', 'webp'].includes((await gambar.metadata()).format)) throw tolak();
    kecil = await gambar.rotate().resize({ width: 800, height: 800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 75 }).toBuffer();
  } catch {
    throw tolak();
  }
  const nama = `${randomUUID()}.webp`;
  await mkdir(app.folderFoto, { recursive: true });
  await writeFile(join(app.folderFoto, nama), kecil);
  return `/foto/${nama}`;
}
const buangFoto = (app, url) => url && unlink(join(app.folderFoto, url.slice('/foto/'.length))).catch(() => {});
export async function bacaFoto(app, nama) {
  if (!/^[0-9a-f-]{36}\.webp$/.test(nama)) throw tidakDitemukan('Foto');
  return readFile(join(app.folderFoto, nama)).catch(() => { throw tidakDitemukan('Foto'); });
}
export async function tambah(app, { nama, keterangan, kategori, harga, foto, pelaku }) {
  const url = await simpanFoto(app, foto);
  try {
    return await transaksi(app.pool, async (db) => {
      const barang = await satu(db, 'INSERT INTO produk (nama, keterangan, harga, foto_url, dibuat_pada, kategori) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, nama, keterangan, foto_url, harga, kategori', [nama, keterangan ?? '', harga, url, app.jam(), kategori]);
      await catat(db, { pelaku, tindakan: 'tambah_barang', sasaran: `produk:${barang.id}`, rincian: { nama, harga }, sekarang: app.jam() });
      return barang;
    });
  } catch (galat) {
    await buangFoto(app, url);
    throw galat;
  }
}
// ubahan hanya berisi yang mau diganti.
export async function ubah(app, id, { foto, disembunyikan, ...ubahan }, pelaku) {
  const url = await simpanFoto(app, foto);
  let fotoLama;
  try {
    const hasil = await transaksi(app.pool, async (db) => {
      const lama = await satu(db, 'SELECT * FROM produk WHERE id = $1 FOR UPDATE', [id]);
      if (!lama) throw tidakDitemukan('Barang');
      const baru = { ...lama, ...ubahan, foto_url: url ?? lama.foto_url };
      if (disembunyikan !== undefined) baru.dihapus_pada = disembunyikan ? lama.dihapus_pada ?? app.jam() : null;
      await db.query('UPDATE produk SET nama = $2, keterangan = $3, harga = $4, foto_url = $5, dihapus_pada = $6, kategori = $7 WHERE id = $1', [id, baru.nama, baru.keterangan, baru.harga, baru.foto_url, baru.dihapus_pada, baru.kategori]);
      const ringkas = (p) => ({ nama: p.nama, harga: p.harga, disembunyikan: Boolean(p.dihapus_pada) });
      await catat(db, { pelaku, tindakan: 'ubah_barang', sasaran: `produk:${id}`, rincian: { dari: ringkas(lama), ke: ringkas(baru) }, sekarang: app.jam() });
      if (url) fotoLama = lama.foto_url;
      return { id, keterangan: baru.keterangan, kategori: baru.kategori, foto_url: baru.foto_url, ...ringkas(baru) };
    });
    await buangFoto(app, fotoLama);
    return hasil;
  } catch (galat) {
    await buangFoto(app, url);
    throw galat;
  }
}
