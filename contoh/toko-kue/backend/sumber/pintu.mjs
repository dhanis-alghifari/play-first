// Daftar semua pintu. Yang tidak tertulis di sini tertutup. Daftarnya sama dengan rancangan/backend.md.
// siapa: 'semua', 'masuk' (sudah masuk akun), 'penjual', atau 'layanan' (tanda tangannya dicek di dalam).
import * as akun from './akun.mjs';
import * as barang from './barang.mjs';
import { bayar, terimaKabar } from './bayar.mjs';
import { satu, semua } from './data.mjs';
import * as isian from './isian.mjs';
import * as jadwal from './jadwal.mjs';
import { Tolak } from './galat.mjs';
import * as pesanan from './pesanan.mjs';

const sebelum = (kueri) => (kueri.has('sebelum') ? isian.nomor(kueri.get('sebelum'), 'Halaman') : null);
const PRIBADI = 'private, no-store';

function bacaPesanan(isi) {
  if (!Array.isArray(isi.isi) || !isi.isi.length || isi.isi.length > 20) throw new Tolak(400, 'isian_salah', 'Keranjang masih kosong, atau berisi lebih dari 20 macam kue', { kolom: 'isi' });
  return {
    kunci: isian.kunci(isi, 'kunci_permintaan'),
    tanggal: isian.tanggal(isi),
    kota: isian.teks(isi, 'kota', { nama: 'Kota', maks: 100 }),
    nama_penerima: isian.teks(isi, 'nama_penerima', { nama: 'Nama penerima', maks: 100 }),
    telepon: isian.teks(isi, 'telepon', { nama: 'Telepon', min: 8, maks: 20 }),
    alamat: isian.teks(isi, 'alamat', { nama: 'Alamat', maks: 500 }),
    total_terlihat: isi.total_terlihat === undefined ? null : isian.angka(isi, 'total_terlihat', { nama: 'Total' }),
    isi: isi.isi.map((x) => ({
      produk_id: isian.angka(x, 'produk_id', { nama: 'Kue', min: 1, maks: Number.MAX_SAFE_INTEGER }),
      jumlah: isian.angka(x, 'jumlah', { nama: 'Jumlah', min: 1, maks: 10 }),
      permintaan_khusus: isian.teks(x, 'permintaan_khusus', { nama: 'Permintaan khusus', wajib: false }),
    })),
  };
}
const kategori = (isi) => isian.teks(isi, 'kategori', { nama: 'Kategori', maks: 50, wajib: false });
const harga = (isi) => isian.angka(isi, 'harga', { nama: 'Harga', min: 1 });

export const PINTU = [
  ['GET', '/produk', 'semua', async ({ app, kueri }) => {
    const cari = isian.teks({ cari: kueri.get('cari') }, 'cari', { nama: 'Kata pencarian', maks: 80, wajib: false });
    const kategori = isian.teks({ kategori: kueri.get('kategori') }, 'kategori', { nama: 'Kategori', maks: 50, wajib: false });
    // nomor=1,2,3 dipakai keranjang untuk menanyakan harga terbaru, jadi jawabannya tidak boleh disimpan browser.
    const nomor = kueri.has('nomor') ? kueri.get('nomor').split(',').slice(0, 20).map((n) => isian.nomor(n, 'Kue')) : null;
    return { ...await barang.rak(app.pool, { sebelum: sebelum(kueri), cari, kategori, nomor }), kategori: await barang.daftarKategori(app.pool), ...(nomor && { simpan: PRIBADI }) };
  }, { simpan: 'public, max-age=60' }],
  ['GET', '/foto/{nama}', 'semua', async ({ app, param }) => ({ berkas: await barang.bacaFoto(app, param.nama), jenis: 'image/webp' }), { simpan: 'public, max-age=31536000, immutable' }],
  ['GET', '/tanggal', 'semua', async ({ app }) => ({ tanggal: await jadwal.daftarTanggal(app.pool, app.jam()) })],
  ['GET', '/ongkir', 'semua', async ({ app }) => ({ kota: await semua(app.pool, 'SELECT kota, ongkir FROM tarif_ongkir ORDER BY kota') })],

  // Nama untuk menu. Tamu mendapat orang: null, bukan penolakan.
  ['GET', '/saya', 'semua', async ({ app, sesi }) => {
    const orang = await akun.siapa(app, sesi);
    return { orang: orang ? { nama: orang.nama, peran: orang.peran } : null, kontak: app.kontak };
  }],
  ['POST', '/akun', 'semua', async ({ app, isi, jaringan }) => {
    await akun.daftar(app, { nama: isian.teks(isi, 'nama', { nama: 'Nama', maks: 100 }), email: isian.email(isi), password: isian.password(isi, { baru: true }), jaringan });
    return { pesan: 'Akun Anda siap. Silakan masuk. Kalau email ini sudah pernah dipakai, kami mengirim penjelasannya lewat email' };
  }],
  ['DELETE', '/akun', 'masuk', async ({ app, orang, isi }) => {
    await akun.hapusAkun(app, { orang, password: isian.password(isi) });
    return { pesan: 'Akun Anda sudah dihapus', hapusSesi: true };
  }],
  ['POST', '/masuk', 'semua', async ({ app, isi, jaringan, sesi }) => {
    const { token, ...orang } = await akun.masuk(app, { email: isian.email(isi), password: isian.password(isi), jaringan, sesiLama: sesi });
    return { ...orang, sesiBaru: token };
  }],
  ['POST', '/keluar', 'semua', async ({ app, sesi }) => {
    if (sesi) await akun.keluar(app, sesi);
    return { pesan: 'Anda sudah keluar', hapusSesi: true };
  }],
  ['POST', '/lupa-password', 'semua', async ({ app, isi, jaringan }) => {
    await akun.lupaPassword(app, { email: isian.email(isi), jaringan });
    return { pesan: 'Kalau email itu terdaftar, tautannya sudah kami kirim' };
  }],
  ['POST', '/password-baru', 'semua', async ({ app, isi, jaringan }) => {
    await akun.passwordBaru(app, { token: isian.teks(isi, 'token', { nama: 'Tautan', maks: 100 }), password: isian.password(isi, { baru: true }), jaringan });
    return { pesan: 'Password sudah diganti. Silakan masuk' };
  }],

  ['POST', '/pesanan', 'masuk', async ({ app, orang, isi }) => {
    const { sudah_ada: sudahAda, ...p } = await pesanan.buat(app, orang, bacaPesanan(isi));
    return { ...p, status_jawaban: sudahAda ? 200 : 201 };
  }],
  ['GET', '/pesanan', 'masuk', async ({ app, orang, kueri }) => {
    const daftar = await pesanan.daftarSendiri(app.pool, orang, sebelum(kueri));
    return { pesanan: daftar, pesan: daftar.length ? null : 'Belum ada pesanan' };
  }],
  ['GET', '/pesanan/{id}', 'masuk', ({ app, orang, param }) => pesanan.buka(app.pool, isian.nomor(param.id, 'Pesanan'), orang)],
  ['POST', '/pesanan/{id}/bayar', 'masuk', ({ app, orang, param }) => bayar(app, orang, isian.nomor(param.id, 'Pesanan'))],
  ['POST', '/pesanan/{id}/tanggal', 'masuk', ({ app, orang, param, isi }) => pesanan.pindahTanggal(app, orang, isian.nomor(param.id, 'Pesanan'), isian.tanggal(isi))],
  ['POST', '/pesanan/{id}/batal', 'masuk', ({ app, orang, param }) => pesanan.batalkan(app, orang, isian.nomor(param.id, 'Pesanan'))],
  ['POST', '/kabar-pembayaran', 'layanan', async ({ app, mentah, kepala }) => ({ hasil: await terimaKabar(app, mentah, kepala['x-tanda-tangan']) }), { mentah: true }],

  ['GET', '/penjual/produk', 'penjual', async ({ app, kueri }) => ({ barang: await barang.daftarPenjual(app.pool, sebelum(kueri)) })],
  ['POST', '/penjual/produk', 'penjual', async ({ app, orang, isi }) => ({
    ...await barang.tambah(app, { nama: isian.teks(isi, 'nama', { nama: 'Nama', maks: 100 }), keterangan: isian.teks(isi, 'keterangan', { nama: 'Keterangan', maks: 1000, wajib: false }), kategori: kategori(isi), harga: harga(isi), foto: isi.foto, pelaku: orang.id }),
    status_jawaban: 201,
  }), { besar: true }],
  ['PATCH', '/penjual/produk/{id}', 'penjual', ({ app, orang, param, isi }) => {
    const ubahan = { foto: isi.foto };
    if (isi.nama !== undefined) ubahan.nama = isian.teks(isi, 'nama', { nama: 'Nama', maks: 100 });
    if (isi.keterangan !== undefined) ubahan.keterangan = isian.teks(isi, 'keterangan', { nama: 'Keterangan', maks: 1000, wajib: false }) ?? '';
    if (isi.kategori !== undefined) ubahan.kategori = kategori(isi);
    if (isi.harga !== undefined) ubahan.harga = harga(isi);
    if (isi.disembunyikan !== undefined) ubahan.disembunyikan = isian.yaTidak(isi, 'disembunyikan');
    return barang.ubah(app, isian.nomor(param.id, 'Barang'), ubahan, orang.id);
  }, { besar: true }],
  ['GET', '/penjual/jadwal', 'penjual', async ({ app, kueri }) => {
    const bulan = kueri.get('bulan') ?? jadwal.hariIni(app.jam()).slice(0, 7);
    isian.tanggal({ bulan: `${bulan}-01` }, 'bulan');
    return { jadwal: await jadwal.jadwalSebulan(app.pool, bulan) };
  }],
  ['PUT', '/penjual/jadwal/{tanggal}', 'penjual', ({ app, orang, param, isi }) => jadwal.aturJadwal(app.pool, {
    tanggal: isian.tanggal(param), batas: isian.angka(isi, 'batas', { nama: 'Batas pesanan', maks: 1000 }), libur: isian.yaTidak(isi, 'libur', { nama: 'Hari libur' }), setuju: isi.setuju === true, pelaku: orang.id, sekarang: app.jam(),
  })],
  ['GET', '/penjual/yang-dibuat', 'penjual', ({ app, kueri }) => pesanan.yangDibuat(app.pool, isian.tanggal({ tanggal: kueri.get('tanggal') ?? jadwal.hariIni(app.jam()) }))],
  ['GET', '/penjual/pesanan', 'penjual', async ({ app, kueri }) => ({ pesanan: await pesanan.daftarSemua(app.pool, sebelum(kueri)) })],
  ['POST', '/penjual/pesanan/{id}/kirim', 'penjual', ({ app, orang, param }) => pesanan.tandaiDikirim(app, isian.nomor(param.id, 'Pesanan'), orang)],

  ['GET', '/sehat', 'semua', async ({ app }) => {
    try { await satu(app.pool, 'SELECT 1'); return { keadaan: 'sehat' }; } catch { throw new Tolak(503, 'tidak_sehat', 'tidak sehat'); }
  }],
].map(([cara, alamat, siapa, jalankan, pilihan = {}]) => ({ simpan: PRIBADI, ...pilihan, cara, alamat, siapa, jalankan, pola: new RegExp(`^${alamat.replace(/\{(\w+)\}/g, '(?<$1>[^/]+)')}$`) }));
