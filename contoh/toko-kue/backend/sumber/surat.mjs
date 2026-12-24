// Isi email. Semuanya teks biasa, jadi tulisan pembeli tidak pernah menjadi kode.
import { buatTautan } from './akun.mjs';
import { satu } from './data.mjs';
import { buka } from './pesanan.mjs';

const rupiah = (n) => `Rp${String(n).replace(/\B(?=(\d{3})+$)/g, '.')}`;
const PENJUAL = { id: 0, peran: 'penjual' };
const penjual = (db) => satu(db, "SELECT nama, email FROM pengguna WHERE peran = 'penjual' ORDER BY id LIMIT 1");
const orangnya = (db, id) => satu(db, "SELECT nama, email FROM pengguna WHERE id = $1 AND email NOT LIKE '%@tidak-ada.invalid'", [id]);
const pembelinya = (db, pesanan) => satu(db, "SELECT u.nama, u.email FROM pesanan p JOIN pengguna u ON u.id = p.pembeli_id WHERE p.id = $1 AND u.email NOT LIKE '%@tidak-ada.invalid'", [pesanan]);
const rincian = (p) => [...p.isi.map((x) => `- ${x.jumlah} ${x.nama_produk}, ${rupiah(x.harga * x.jumlah)}${x.permintaan_khusus ? `. Permintaan: ${x.permintaan_khusus}` : ''}`), `Ongkir ${rupiah(p.ongkir)}`, `Total ${rupiah(p.total)}`].join('\n');

const SURAT = {
  async nota(app, { pesanan }) {
    const p = await buka(app.pool, pesanan, PENJUAL);
    return { ke: await pembelinya(app.pool, pesanan), judul: `Pesanan ${p.id} sudah lunas`, isi: `Kue Anda kami siapkan untuk ${p.untuk_tanggal}.\n\n${rincian(p)}\n\nKue yang rusak atau salah kirim: ${app.kontak}` };
  },
  async pesanan_baru(app, { pesanan }) {
    const p = await buka(app.pool, pesanan, PENJUAL);
    return { ke: await penjual(app.pool), judul: `Pesanan baru untuk ${p.untuk_tanggal}`, isi: `Pesanan ${p.id} sudah lunas.\n\n${rincian(p)}` };
  },
  async dikirim(app, { pesanan }) {
    return { ke: await pembelinya(app.pool, pesanan), judul: `Pesanan ${pesanan} sedang dikirim`, isi: 'Kue Anda sedang di jalan.' };
  },
  async uang_kembali(app, { pesanan, jumlah }) {
    return { ke: await pembelinya(app.pool, pesanan), judul: `Uang pesanan ${pesanan} dikembalikan`, isi: `${rupiah(jumlah)} dikembalikan, karena pesanannya sudah tidak aktif saat uangnya masuk.` };
  },
  async sudah_punya_akun(app, { pengguna }) {
    return { ke: await orangnya(app.pool, pengguna), judul: 'Anda sudah punya akun', isi: 'Seseorang mencoba mendaftar dengan email ini. Kalau itu Anda, langsung masuk saja, atau pakai "Lupa password".' };
  },
  async lupa_password(app, { pengguna }) {
    const ke = await orangnya(app.pool, pengguna);
    return ke && { ke, judul: 'Ganti password', isi: `Buka tautan ini dalam 30 menit:\n${app.alamatToko}/password-baru#${await buatTautan(app, pengguna)}\n\nKalau bukan Anda yang meminta, abaikan saja.` };
  },
  async cadangan_rusak(app) {
    return { ke: await penjual(app.pool), judul: 'Cadangan toko rusak', isi: 'Cadangan terakhir tidak bisa dibuka. Minta yang mengurus server membuat cadangan baru hari ini.' };
  },
  async uang_tanpa_pesanan(app, { tagihan, untuk_tanggal: tanggal, jumlah, jatah }) {
    return { ke: await penjual(app.pool), judul: 'Ada pembayaran tanpa pesanan', isi: `Tagihan ${tagihan} sebesar ${rupiah(jumlah)} untuk ${tanggal} sudah dibayar, tetapi pesanannya hilang bersama server yang lama. ${jatah ? 'Satu jatah hari itu sudah disisihkan.' : 'Hari itu sudah penuh, jadi periksa dulu.'} Cari pembelinya di layanan pembayaran, lalu hubungi.` };
  },
};
export async function kirimSurat(app, { surat, ...isi }) {
  const s = await SURAT[surat](app, isi);
  if (s?.ke) await app.email.kirim({ kepada: s.ke.email, judul: s.judul, isi: `Halo ${s.ke.nama},\n\n${s.isi}\n\n${app.namaToko}` });
}
