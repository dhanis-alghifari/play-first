// Aturan tanggal dan jatah per hari. Tidak ada file lain yang menghitungnya sendiri.
import { catat, satu, semua, transaksi } from './data.mjs';
import { Tolak } from './galat.mjs';

const HARI = 86_400_000;
const WIB = 7 * 3_600_000; // WIB tidak mengenal perubahan jam musim panas.
const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export const hariIni = (sekarang) => new Date(sekarang.getTime() + WIB).toISOString().slice(0, 10);
export const tambahHari = (tanggal, jumlah) => new Date(Date.parse(tanggal) + jumlah * HARI).toISOString().slice(0, 10);
export const namaHari = (tanggal) => NAMA_HARI[new Date(tanggal).getUTCDay()];
export const pengaturan = (db) => satu(db, 'SELECT * FROM pengaturan_toko');

// Saat pesanan untuk tanggal itu ditutup: pergantian hari, dalam WIB, setelah hari terakhir boleh memesan.
export const ditutupPada = (tanggal, atur) => new Date(Date.parse(tambahHari(tanggal, 1 - atur.paling_lambat_hari)) - WIB);
export const teksBatas = (tanggal, atur) => {
  const terakhir = tambahHari(tanggal, -atur.paling_lambat_hari);
  return `${namaHari(terakhir)}, ${terakhir}, pukul 23.59 WIB`;
};
// Yang lebih dulu: batas waktu bayar, atau saat tanggalnya ditutup.
export const batasBayar = (dibuat, tanggal, atur) => new Date(Math.min(dibuat.getTime() + atur.batas_bayar_jam * 3_600_000, ditutupPada(tanggal, atur).getTime()));

export async function daftarTanggal(db, sekarang) {
  const atur = await pengaturan(db);
  const awal = tambahHari(hariIni(sekarang), atur.paling_lambat_hari);
  const akhir = tambahHari(hariIni(sekarang), atur.paling_jauh_hari);
  const ada = new Map((await semua(db, 'SELECT * FROM jadwal WHERE tanggal BETWEEN $1 AND $2', [awal, akhir])).map((j) => [j.tanggal, j]));
  const daftar = [];
  for (let t = awal; t <= akhir; t = tambahHari(t, 1)) {
    const j = ada.get(t);
    const keadaan = j?.libur ? 'libur' : j && j.terisi >= j.batas ? 'penuh' : 'masih bisa';
    daftar.push({ tanggal: t, hari: namaHari(t), keadaan, pesan_paling_lambat: teksBatas(t, atur) });
  }
  return daftar;
}
export async function tanggalTerdekat(db, sekarang) {
  return (await daftarTanggal(db, sekarang)).filter((t) => t.keadaan === 'masih bisa').slice(0, 3).map((t) => t.tanggal);
}
export async function tolakTanggal(db, tanggal, keadaan, sekarang) {
  const atur = await pengaturan(db);
  const sebab = {
    penuh: ['tanggal_penuh', `${namaHari(tanggal)}, ${tanggal}, sudah penuh. Pilih tanggal lain`],
    libur: ['tanggal_libur', `Toko libur pada ${namaHari(tanggal)}, ${tanggal}. Pilih tanggal lain`],
    terlambat: ['terlambat', `Pesanan harus masuk paling lambat ${atur.paling_lambat_hari} hari sebelumnya. Untuk ${tanggal}, batasnya ${teksBatas(tanggal, atur)}`],
    terlalu_jauh: ['terlalu_jauh', `Tanggal bisa dipilih sampai ${atur.paling_jauh_hari} hari ke depan`],
  }[keadaan];
  return new Tolak(409, sebab[0], sebab[1], { kolom: 'tanggal', tanggal_terdekat: await tanggalTerdekat(db, sekarang) });
}
// Dipakai saat memesan dan memindahkan tanggal. Jatahnya baru diambil saat membayar.
export async function pastikanBisa(db, tanggal, sekarang) {
  const atur = await pengaturan(db);
  if (sekarang >= ditutupPada(tanggal, atur)) throw await tolakTanggal(db, tanggal, 'terlambat', sekarang);
  if (tanggal > tambahHari(hariIni(sekarang), atur.paling_jauh_hari)) throw await tolakTanggal(db, tanggal, 'terlalu_jauh', sekarang);
  await buatBaris(db, tanggal, atur);
  const j = await satu(db, 'SELECT * FROM jadwal WHERE tanggal = $1', [tanggal]);
  if (j.libur) throw await tolakTanggal(db, tanggal, 'libur', sekarang);
  if (j.terisi >= j.batas) throw await tolakTanggal(db, tanggal, 'penuh', sekarang);
  return atur;
}
const buatBaris = (db, tanggal, atur) => db.query('INSERT INTO jadwal (tanggal, batas) VALUES ($1, $2) ON CONFLICT DO NOTHING', [tanggal, atur.maksimal_sehari]);

// Mengecek dan mengambil dalam satu langkah, jadi dua orang tidak bisa mendapat jatah yang sama.
export async function ambilJatah(db, tanggal, sekarang) {
  const atur = await pengaturan(db);
  if (sekarang >= ditutupPada(tanggal, atur)) return 'terlambat';
  const { rowCount } = await db.query('UPDATE jadwal SET terisi = terisi + 1 WHERE tanggal = $1 AND NOT libur AND terisi < batas', [tanggal]);
  if (rowCount) return 'dapat';
  return (await satu(db, 'SELECT libur FROM jadwal WHERE tanggal = $1', [tanggal])).libur ? 'libur' : 'penuh';
}
// Pemanggil sudah memegang pesanannya. Tanda jatah_terpakai membuat jatah dibuka tepat satu kali.
export function bukaJatah(db, pesanan) {
  return pesanan.jatah_terpakai ? db.query('UPDATE jadwal SET terisi = terisi - 1 WHERE tanggal = $1', [pesanan.untuk_tanggal]) : null;
}
export async function jadwalSebulan(db, bulan) {
  const atur = await pengaturan(db);
  const ada = new Map((await semua(db, 'SELECT * FROM jadwal WHERE tanggal >= $1::date AND tanggal < $1::date + interval \'1 month\'', [`${bulan}-01`])).map((j) => [j.tanggal, j]));
  const daftar = [];
  for (let t = `${bulan}-01`; t.startsWith(bulan); t = tambahHari(t, 1)) {
    daftar.push(ada.get(t) ?? { tanggal: t, batas: atur.maksimal_sehari, terisi: 0, libur: false });
  }
  return daftar;
}
export function aturJadwal(pool, { tanggal, batas, libur, setuju, pelaku, sekarang }) {
  return transaksi(pool, async (db) => {
    if (tanggal < hariIni(sekarang)) throw new Tolak(409, 'sudah_lewat', 'Tanggal itu sudah lewat');
    await buatBaris(db, tanggal, await pengaturan(db));
    const lama = await satu(db, 'SELECT * FROM jadwal WHERE tanggal = $1 FOR UPDATE', [tanggal]);
    if (batas < lama.terisi) throw new Tolak(409, 'di_bawah_terisi', `Sudah ada ${lama.terisi} pesanan untuk ${tanggal}. Batasnya paling rendah ${lama.terisi}`, { terisi: lama.terisi });
    if (libur && !lama.libur && lama.terisi && !setuju) {
      throw new Tolak(409, 'ada_pesanan', `Sudah ada ${lama.terisi} pesanan untuk ${tanggal}. Pesanan itu tetap harus dibuat. Tetap jadikan hari libur?`, { terisi: lama.terisi });
    }
    const baru = await satu(db, 'UPDATE jadwal SET batas = $2, libur = $3 WHERE tanggal = $1 RETURNING *', [tanggal, batas, libur]);
    await catat(db, { pelaku, tindakan: 'atur_jadwal', sasaran: `jadwal:${tanggal}`, rincian: { dari: { batas: lama.batas, libur: lama.libur }, ke: { batas, libur } }, sekarang });
    return baru;
  });
}
