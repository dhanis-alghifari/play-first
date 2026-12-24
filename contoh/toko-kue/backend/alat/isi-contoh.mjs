// Data karangan untuk toko latihan. Dilewati kalau tokonya sudah berisi.
import { hashPassword } from '../sumber/akun.mjs';
import { satu } from '../sumber/data.mjs';

export const PASSWORD_LATIHAN = 'kue-enak-untuk-latihan';
export async function isiContoh(pool) {
  if (await satu(pool, 'SELECT 1 FROM produk LIMIT 1')) return;
  const sandi = await hashPassword(PASSWORD_LATIHAN);
  await pool.query("INSERT INTO pengguna (nama, email, sandi_hash, peran) VALUES ('Penjual', 'penjual@contoh.test', $1, 'penjual'), ('Ani', 'ani@contoh.test', $1, 'pembeli'), ('Budi', 'budi@contoh.test', $1, 'pembeli')", [sandi]);
  await pool.query("INSERT INTO produk (nama, keterangan, harga) VALUES ('Brownies Panggang', 'Satu loyang, 20 x 20 cm', 95000), ('Nastar 1 toples', 'Isi selai nanas', 85000), ('Kue Ulang Tahun Cokelat', 'Diameter 20 cm', 250000)");
  await pool.query("INSERT INTO tarif_ongkir (kota, ongkir) VALUES ('Bandung', 15000), ('Cimahi', 20000)");
}
