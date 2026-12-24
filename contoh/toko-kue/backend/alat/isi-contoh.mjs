// Data karangan untuk toko latihan. Dilewati kalau tokonya sudah berisi.
import { randomUUID } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { hashPassword } from '../sumber/akun.mjs';
import { satu } from '../sumber/data.mjs';
import { KUE } from './gambar-contoh.mjs';

export const PASSWORD_LATIHAN = 'kue-enak-untuk-latihan';
export async function isiContoh(pool, folderFoto) {
  if (await satu(pool, 'SELECT 1 FROM produk LIMIT 1')) return;
  const sandi = await hashPassword(PASSWORD_LATIHAN);
  await pool.query("INSERT INTO pengguna (nama, email, sandi_hash, peran) VALUES ('Penjual', 'penjual@contoh.test', $1, 'penjual'), ('Ani', 'ani@contoh.test', $1, 'pembeli'), ('Budi', 'budi@contoh.test', $1, 'pembeli')", [sandi]);
  await mkdir(folderFoto, { recursive: true });
  for (const [nama, keterangan, kategori, harga, gambar] of KUE) {
    const berkas = `${randomUUID()}.webp`;
    await sharp(Buffer.from(gambar)).resize(800).webp({ quality: 80 }).toFile(join(folderFoto, berkas));
    await pool.query('INSERT INTO produk (nama, keterangan, kategori, harga, foto_url) VALUES ($1, $2, $3, $4, $5)', [nama, keterangan, kategori, harga, `/foto/${berkas}`]);
  }
  await pool.query("INSERT INTO tarif_ongkir (kota, ongkir) VALUES ('Bandung', 15000), ('Cimahi', 20000)");
}
