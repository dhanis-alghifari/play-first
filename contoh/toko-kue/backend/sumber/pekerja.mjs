// Pekerjaan di belakang layar: email, bertanya status bayar, mengembalikan uang, dan menutup pesanan yang lewat.
import { batalkanYangLewat, tanyaStatus, terapkan } from './bayar.mjs';
import { catat, jadwalkan, satu, transaksi } from './data.mjs';
import { kirimSurat } from './surat.mjs';

const MENIT = 60_000;

async function kembalikanUang(app, { pengembalian }) {
  const u = await satu(app.pool, 'SELECT u.*, b.kunci_idempoten, b.pesanan_id FROM pengembalian_uang u JOIN pembayaran b ON b.id = u.pembayaran_id WHERE u.id = $1', [pengembalian]);
  if (u.status === 'berhasil') return;
  // Kunci yang sama membuat layanan mengembalikan uangnya sekali, walaupun permintaannya terulang.
  await app.pembayaran.kembalikan({ kunci: `kembali-${u.id}`, tagihan: u.kunci_idempoten, jumlah: u.jumlah });
  await transaksi(app.pool, async (db) => {
    await db.query("UPDATE pengembalian_uang SET status = 'berhasil' WHERE id = $1", [u.id]);
    await jadwalkan(db, { jenis: 'email', kunci: `uang-kembali:${u.id}`, isi: { surat: 'uang_kembali', pesanan: u.pesanan_id, jumlah: u.jumlah }, pada: app.jam() });
  });
}
const KERJAAN = {
  email: async (app, isi) => { await kirimSurat(app, isi); return true; },
  tanya_status_bayar: async (app, isi) => await tanyaStatus(app, isi.pembayaran) || Boolean(isi.sekali),
  kembalikan_uang: async (app, isi) => { await kembalikanUang(app, isi); return true; },
};

// Mengambil satu tugas dan menundanya 5 menit. Kalau server mati di tengah, tugasnya muncul lagi.
const ambil = (app) => satu(app.pool, `UPDATE tugas_belakang SET percobaan = percobaan + 1, jalankan_pada = $2 WHERE id = (
    SELECT id FROM tugas_belakang WHERE selesai_pada IS NULL AND jalankan_pada <= $1 ORDER BY jalankan_pada, id LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING *`,
[app.jam(), new Date(app.jam().getTime() + 5 * MENIT)]);

export async function kerjakan(app, { paling = 500 } = {}) {
  await batalkanYangLewat(app);
  for (let i = 0; i < paling; i += 1) {
    const tugas = await ambil(app);
    if (!tugas) return;
    try {
      if (await KERJAAN[tugas.jenis](app, tugas.isi)) await app.pool.query('UPDATE tugas_belakang SET selesai_pada = $2 WHERE id = $1', [tugas.id, app.jam()]);
      else await tunda(app, tugas, 10);
    } catch (galat) {
      console.error(`Tugas ${tugas.kunci} gagal ke-${tugas.percobaan}:`, galat.message);
      if (tugas.percobaan === 5) await catat(app.pool, { tindakan: 'tugas_macet', sasaran: `tugas:${tugas.id}`, rincian: { jenis: tugas.jenis }, sekarang: app.jam() });
      // Jedanya makin panjang: 1, 2, 4, 8 menit, dan seterusnya sampai 1 jam.
      await tunda(app, tugas, Math.min(2 ** (tugas.percobaan - 1), 60));
    }
  }
}
const tunda = (app, tugas, menit) => app.pool.query('UPDATE tugas_belakang SET jalankan_pada = $2 WHERE id = $1', [tugas.id, new Date(app.jam().getTime() + menit * MENIT)]);

// Setelah cadangan dipulihkan: uang yang sudah masuk dicocokkan lagi dengan pesanan yang ada.
export async function cocokkan(app, sejak) {
  const hasil = { dicocokkan: 0, tanpa_pesanan: 0 };
  for (const t of await app.pembayaran.lunasSejak(sejak)) {
    const akibat = await terapkan(app, { idKabar: `cocok:${t.kunci}`, kunciBayar: t.kunci, hasil: 'berhasil', jumlah: t.jumlah });
    if (akibat !== 'tidak_dikenal') { hasil.dicocokkan += akibat === 'sudah_diproses' ? 0 : 1; continue; }
    hasil.tanpa_pesanan += await sisihkan(app, t);
  }
  return hasil;
}
// Pesanannya hilang, tetapi kuenya tetap harus dibuat. Jatahnya disisihkan supaya hari itu tidak kelebihan.
function sisihkan(app, t) {
  return transaksi(app.pool, async (db) => {
    const sasaran = `tagihan:${t.kunci}`;
    await db.query('SELECT pg_advisory_xact_lock(hashtext($1))', [sasaran]);
    if (await satu(db, "SELECT 1 FROM catatan_kejadian WHERE tindakan = 'uang_tanpa_pesanan' AND sasaran = $1", [sasaran])) return 0;
    await db.query('INSERT INTO jadwal (tanggal, batas) SELECT $1, maksimal_sehari FROM pengaturan_toko ON CONFLICT DO NOTHING', [t.untuk_tanggal]);
    const { rowCount } = await db.query('UPDATE jadwal SET terisi = terisi + 1 WHERE tanggal = $1 AND terisi < batas', [t.untuk_tanggal]);
    await catat(db, { tindakan: 'uang_tanpa_pesanan', sasaran, rincian: { jumlah: t.jumlah, untuk_tanggal: t.untuk_tanggal, jatah: Boolean(rowCount) }, sekarang: app.jam() });
    await jadwalkan(db, { jenis: 'email', kunci: `tanpa-pesanan:${t.kunci}`, isi: { surat: 'uang_tanpa_pesanan', tagihan: t.kunci, untuk_tanggal: t.untuk_tanggal, jumlah: t.jumlah, jatah: Boolean(rowCount) }, pada: app.jam() });
    return 1;
  });
}
