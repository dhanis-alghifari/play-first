// Satu-satunya jalan ke database.
import { readFileSync, readdirSync } from 'node:fs';
import pg from 'pg';

// Uang dan nomor dibaca sebagai angka. Tanggal kirim tetap tulisan "2026-12-26", supaya tidak bergeser karena zona waktu.
const JENIS = new Map([[20, Number], [1082, (nilai) => nilai]]);
const types = { getTypeParser: (oid, bentuk) => JENIS.get(oid) ?? pg.types.getTypeParser(oid, bentuk) };

export function bukaData(alamat, { maks = 20 } = {}) {
  const pool = new pg.Pool({ connectionString: alamat, max: maks, types, statement_timeout: 10_000, idle_in_transaction_session_timeout: 15_000 });
  // Sambungan yang putus saat menganggur tidak boleh mematikan toko. Pool membuat sambungan baru sendiri.
  pool.on('error', (galat) => console.error('Sambungan database putus:', galat.message));
  return pool;
}
// Semua langkah di dalamnya jadi semuanya, atau batal semuanya.
export async function transaksi(pool, kerja) {
  const db = await pool.connect();
  let rusak;
  try {
    await db.query('BEGIN');
    const hasil = await kerja(db);
    await db.query('COMMIT');
    return hasil;
  } catch (galat) {
    await db.query('ROLLBACK').catch((g) => { rusak = g; });
    throw galat;
  } finally {
    db.release(rusak);
  }
}
export async function satu(db, sql, isi) { return (await db.query(sql, isi)).rows[0]; }
export async function semua(db, sql, isi) { return (await db.query(sql, isi)).rows; }

// Migrasi yang sudah pernah dijalankan dilewati.
export async function migrasi(pool) {
  const folder = new URL('../migrasi/', import.meta.url);
  const db = await pool.connect();
  try {
    // Dua server yang menyala bersamaan bergantian di sini.
    await db.query("SELECT pg_advisory_lock(hashtext('migrasi'))");
    await db.query('CREATE TABLE IF NOT EXISTS migrasi (nama text PRIMARY KEY, dijalankan_pada timestamptz NOT NULL DEFAULT now())');
    for (const nama of readdirSync(folder).filter((n) => n.endsWith('.sql')).sort()) {
      if (await satu(db, 'SELECT 1 FROM migrasi WHERE nama = $1', [nama])) continue;
      const isi = readFileSync(new URL(nama, folder), 'utf8').replace(/^(BEGIN|COMMIT);$/gm, '');
      await db.query('BEGIN');
      await db.query(isi);
      await db.query('INSERT INTO migrasi (nama) VALUES ($1)', [nama]);
      await db.query('COMMIT');
    }
    await db.query('INSERT INTO pengaturan_toko DEFAULT VALUES ON CONFLICT DO NOTHING');
  } finally {
    db.release(true); // Menutup sambungannya sekaligus melepas gilirannya.
  }
}
export function catat(db, { pelaku = null, tindakan, sasaran, rincian = {}, sekarang }) {
  return db.query('INSERT INTO catatan_kejadian (pelaku_id, tindakan, sasaran, rincian, terjadi_pada) VALUES ($1, $2, $3, $4, $5)', [pelaku, tindakan, sasaran, rincian, sekarang]);
}
// Kunci yang sama tidak pernah menjadi dua tugas.
export function jadwalkan(db, { jenis, kunci, isi = {}, pada }) {
  return db.query('INSERT INTO tugas_belakang (jenis, kunci, isi, jalankan_pada) VALUES ($1, $2, $3, $4) ON CONFLICT (kunci) DO NOTHING', [jenis, kunci, isi, pada]);
}
