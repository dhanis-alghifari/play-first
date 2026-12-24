// Pembayaran. Jatah diambil sebelum uang diminta, dan setiap kabar hanya dikerjakan sekali.
import { ambilJatah, bukaJatah, tanggalTerdekat, tolakTanggal } from './jadwal.mjs';
import { catat, jadwalkan, satu, semua, transaksi } from './data.mjs';
import { Tolak } from './galat.mjs';
import { jadikanBatal, kunci } from './pesanan.mjs';

const TANYA_LAGI = 10 * 60_000;

export async function bayar(app, orang, id) {
  const sekarang = app.jam();
  const hasil = await transaksi(app.pool, async (db) => {
    const p = await kunci(db, id, orang);
    if (['lunas', 'dikirim'].includes(p.status)) throw new Tolak(409, 'sudah_dibayar', 'Pesanan ini sudah dibayar');
    if (p.status === 'batal') throw new Tolak(409, 'sudah_batal', 'Pesanan ini sudah batal, jadi uang tidak ditarik. Pilih tanggal lain dan pesan lagi', { tanggal_terdekat: await tanggalTerdekat(db, sekarang) });
    // Pembayaran yang sedang berjalan dipakai lagi. Tidak pernah ada dua untuk satu pesanan.
    if (p.status === 'pembayaran_diproses') return { p, pembayaran: await satu(db, "SELECT * FROM pembayaran WHERE pesanan_id = $1 AND status = 'menunggu'", [id]) };
    const jatah = await ambilJatah(db, p.untuk_tanggal, sekarang);
    if (jatah !== 'dapat') throw await tolakTanggal(db, p.untuk_tanggal, jatah, sekarang);
    if (sekarang >= p.bayar_sebelum) throw new Tolak(409, 'waktu_bayar_habis', 'Batas waktu bayarnya sudah lewat. Uang tidak ditarik. Pesan lagi dari awal');
    await db.query("UPDATE pesanan SET status = 'pembayaran_diproses', jatah_terpakai = true WHERE id = $1", [id]);
    const pembayaran = await satu(db, 'INSERT INTO pembayaran (pesanan_id, jumlah, dibuat_pada) VALUES ($1, $2, $3) RETURNING *', [id, p.total, sekarang]);
    await jadwalkan(db, { jenis: 'tanya_status_bayar', kunci: `tanya:${pembayaran.id}`, isi: { pembayaran: pembayaran.id }, pada: new Date(sekarang.getTime() + TANYA_LAGI) });
    return { p, pembayaran };
  });
  // Layanan luar dihubungi setelah catatannya aman, supaya database tidak menunggu internet.
  try {
    const tagihan = await app.pembayaran.buat({
      kunci: hasil.pembayaran.kunci_idempoten, jumlah: hasil.pembayaran.jumlah, berlaku_sampai: hasil.p.bayar_sebelum, pesanan: id, untuk_tanggal: hasil.p.untuk_tanggal, kembali_ke: `${app.alamatToko}/pesanan-saya/${id}`,
    });
    await app.pool.query('UPDATE pembayaran SET id_layanan = $2 WHERE id = $1 AND id_layanan IS NULL', [hasil.pembayaran.id, tagihan.id]);
    return { status: 'pembayaran_diproses', bayar_di: tagihan.alamat, jumlah: hasil.pembayaran.jumlah };
  } catch (galat) {
    console.error('Layanan pembayaran belum bisa dihubungi:', galat.message);
    throw new Tolak(503, 'pembayaran_gangguan', 'Pembayaran sedang gangguan. Pesanan Anda tersimpan. Coba bayar lagi sebentar lagi');
  }
}

// hasil: 'berhasil' atau 'gagal'. Dipakai oleh kabar yang masuk dan oleh pengecekan yang kita lakukan sendiri.
export function terapkan(app, { idKabar, kunciBayar, hasil, jumlah }) {
  const sekarang = app.jam();
  return transaksi(app.pool, async (db) => {
    const dicari = await satu(db, 'SELECT id, pesanan_id FROM pembayaran WHERE kunci_idempoten = $1', [kunciBayar]);
    if (!dicari) return 'tidak_dikenal';
    const p = await kunci(db, dicari.pesanan_id);
    const b = await satu(db, 'SELECT * FROM pembayaran WHERE id = $1 FOR UPDATE', [dicari.id]);
    if (b.jumlah !== jumlah) return 'jumlah_beda';
    const { rowCount } = await db.query('INSERT INTO kabar_pembayaran (id_kabar, pembayaran_id, jenis, diterima_pada) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING', [idKabar, b.id, hasil, sekarang]);
    if (!rowCount) return 'sudah_diproses';

    if (hasil === 'gagal') {
      if (b.status !== 'menunggu') return 'sudah_diproses';
      await db.query("UPDATE pembayaran SET status = 'gagal' WHERE id = $1", [b.id]);
      await bukaJatah(db, p);
      await db.query("UPDATE pesanan SET status = 'menunggu_bayar', jatah_terpakai = false WHERE id = $1", [p.id]);
      return 'gagal';
    }
    if (['berhasil', 'masuk_terlambat'].includes(b.status)) return 'sudah_diproses';
    if (b.status === 'menunggu' && p.status === 'pembayaran_diproses') {
      await db.query("UPDATE pembayaran SET status = 'berhasil' WHERE id = $1", [b.id]);
      await db.query("UPDATE pesanan SET status = 'lunas' WHERE id = $1", [p.id]);
      for (const surat of ['nota', 'pesanan_baru']) await jadwalkan(db, { jenis: 'email', kunci: `${surat}:${p.id}`, isi: { surat, pesanan: p.id }, pada: sekarang });
      return 'lunas';
    }
    // Uangnya masuk, tetapi pesanannya sudah batal atau sudah dibuka lagi. Uang dikembalikan tepat sekali.
    await db.query("UPDATE pembayaran SET status = 'masuk_terlambat' WHERE id = $1", [b.id]);
    const uang = await satu(db, 'INSERT INTO pengembalian_uang (pembayaran_id, jumlah, dibuat_pada) VALUES ($1, $2, $3) RETURNING id', [b.id, b.jumlah, sekarang]);
    await jadwalkan(db, { jenis: 'kembalikan_uang', kunci: `kembali:${uang.id}`, isi: { pengembalian: uang.id }, pada: sekarang });
    await catat(db, { tindakan: 'uang_dikembalikan', sasaran: `pesanan:${p.id}`, rincian: { jumlah: b.jumlah }, sekarang });
    return 'dikembalikan';
  });
}

export async function terimaKabar(app, mentah, tandaTangan) {
  let kabar;
  try { kabar = JSON.parse(mentah); } catch { kabar = null; }
  const lengkap = kabar && typeof kabar.id_kabar === 'string' && kabar.id_kabar.length <= 100 && ['berhasil', 'gagal'].includes(kabar.jenis)
    && typeof kabar.kunci === 'string' && /^[0-9a-f-]{36}$/.test(kabar.kunci) && Number.isInteger(kabar.jumlah);
  const asli = app.pembayaran.tandaTanganCocok(mentah, tandaTangan);
  if (!lengkap) throw new Tolak(asli ? 400 : 401, 'kabar_ditolak', 'Kabar ditolak');
  const hasil = asli ? await terapkan(app, { idKabar: kabar.id_kabar, kunciBayar: kabar.kunci, hasil: kabar.jenis, jumlah: kabar.jumlah }) : 'tanda_tangan_salah';
  if (['tanda_tangan_salah', 'jumlah_beda'].includes(hasil)) {
    // Kabarnya tidak dipercaya, jadi toko bertanya sendiri. Paling sering sekali semenit untuk satu pembayaran.
    const b = await satu(app.pool, "SELECT id FROM pembayaran WHERE kunci_idempoten = $1 AND status = 'menunggu'", [kabar.kunci]);
    if (b) {
      const menit = Math.floor(app.jam().getTime() / 60_000);
      await jadwalkan(app.pool, { jenis: 'tanya_status_bayar', kunci: `tanya:${b.id}:${menit}`, isi: { pembayaran: b.id, sekali: true }, pada: app.jam() });
      await catat(app.pool, { tindakan: 'kabar_ditolak', sasaran: `pembayaran:${b.id}`, rincian: { sebab: hasil }, sekarang: app.jam() });
    }
    throw new Tolak(401, 'kabar_ditolak', 'Kabar ditolak');
  }
  return hasil;
}

// Bertanya langsung ke layanan. Mengembalikan true kalau sudah jelas.
export async function tanyaStatus(app, pembayaran) {
  const b = await satu(app.pool, "SELECT b.*, p.bayar_sebelum FROM pembayaran b JOIN pesanan p ON p.id = b.pesanan_id WHERE b.id = $1 AND b.status = 'menunggu'", [pembayaran]);
  if (!b) return true;
  const { status } = await app.pembayaran.status(b.kunci_idempoten);
  if (status === 'menunggu') return false;
  // Tagihan yang tidak pernah sampai ke layanan dianggap gagal, supaya jatahnya tidak tertahan. Ditutup dulu supaya tidak bisa muncul belakangan.
  const akhir = status === 'tidak_ada' ? (await app.pembayaran.tutup(b.kunci_idempoten)).status : status;
  const hasil = akhir === 'berhasil' ? 'berhasil' : 'gagal';
  await terapkan(app, { idKabar: `tanya:${b.id}:${hasil}`, kunciBayar: b.kunci_idempoten, hasil, jumlah: b.jumlah });
  return true;
}

// Pesanan yang batas waktunya lewat. Tagihan yang masih berjalan ditutup dulu di layanan pembayaran:
// kalau ternyata sudah dibayar tepat waktu, pesanannya menjadi lunas, bukan batal.
export async function batalkanYangLewat(app) {
  const sekarang = app.jam();
  const lewat = await semua(app.pool, `SELECT p.id, b.id AS pembayaran, b.kunci_idempoten, b.jumlah FROM pesanan p LEFT JOIN pembayaran b ON b.pesanan_id = p.id AND b.status = 'menunggu'
    WHERE p.status IN ('menunggu_bayar', 'pembayaran_diproses') AND p.bayar_sebelum <= $1 ORDER BY p.bayar_sebelum LIMIT 200`, [sekarang]);
  for (const { id, pembayaran, kunci_idempoten: kunciBayar, jumlah } of lewat) {
    try {
      if (kunciBayar && (await app.pembayaran.tutup(kunciBayar)).status === 'berhasil') {
        await terapkan(app, { idKabar: `tanya:${pembayaran}:berhasil`, kunciBayar, hasil: 'berhasil', jumlah });
        continue;
      }
      await transaksi(app.pool, async (db) => {
        const p = await kunci(db, id);
        const berjalan = await satu(db, "SELECT kunci_idempoten FROM pembayaran WHERE pesanan_id = $1 AND status = 'menunggu'", [id]);
        // Keadaannya berubah sejak dibaca tadi: biarkan putaran berikutnya yang memeriksa lagi.
        if (!['menunggu_bayar', 'pembayaran_diproses'].includes(p.status) || p.bayar_sebelum > sekarang || berjalan?.kunci_idempoten !== (kunciBayar ?? undefined)) return;
        await jadikanBatal(db, p);
      });
    } catch (galat) {
      console.error(`Pesanan ${id} belum bisa ditutup, dicoba lagi nanti:`, galat.message);
    }
  }
}
