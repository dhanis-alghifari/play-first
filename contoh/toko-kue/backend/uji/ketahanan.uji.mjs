import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { after } from 'node:test';
import { buat, periksa, pulihkan } from '../alat/cadangan.mjs';
import { bukaData, semua } from '../sumber/data.mjs';
import { cocokkan } from '../sumber/pekerja.mjs';
import { RAHASIA, SABTU, MINGGU, SENIN, alamatDatabase, databaseBaru, hitung, siapkanToko, tokoUntukTes } from './bantuan.mjs';

const toko = await tokoUntukTes();
const { minta } = toko;
const folder = mkdtempSync(join(tmpdir(), 'kue-cadangan-'));
after(() => rmSync(folder, { recursive: true, force: true }));
const berkas = (nama) => join(folder, nama);
const ramai = (n) => Promise.all(Array.from({ length: n }, () => toko.orangBaru({ cepat: true })));

test('sebagian NFR-1 batas: dari 5.000 kue, backend mengirim 24 lebih dulu', async () => {
  await toko.pool.query("INSERT INTO produk (nama, harga) SELECT 'Kue latihan ' || n, 10000 FROM generate_series(1, 5000) n");
  const awal = performance.now();
  const j = await minta(null, 'GET', '/produk');
  assert.ok(performance.now() - awal < 500);
  assert.equal(j.isi.barang.length, 24);
  assert.ok(j.badan.length < 10_000);
  const lanjut = await minta(null, 'GET', `/produk?sebelum=${j.isi.lanjut_dari}`);
  assert.ok(lanjut.isi.barang[0].id < j.isi.barang.at(-1).id);
});
test('sebagian NFR-3 positif: 100 pembeli membuka rak bersamaan', async () => {
  const awal = performance.now();
  const hasil = await Promise.all(Array.from({ length: 100 }, () => minta(null, 'GET', '/produk')));
  assert.ok(performance.now() - awal < 3000);
  assert.ok(hasil.every((j) => j.status === 200 && j.isi.barang.length === 24));
});
test('NFR-3 negatif: hari yang penuh menolak sepuluh pembeli tanpa menagih', async () => {
  const orang = await ramai(10);
  const pesanan = await Promise.all(orang.map((o) => toko.pesan(o, MINGGU)));
  await toko.pool.query('UPDATE jadwal SET terisi = batas WHERE tanggal = $1', [MINGGU]);
  const hasil = await Promise.all(orang.map((o, i) => toko.bayar(o, pesanan[i].id)));
  assert.ok(hasil.every((j) => j.isi.kode === 'tanggal_penuh'));
  assert.equal(await toko.terisi(MINGGU), 20);
  assert.equal(await hitung(toko, 'pembayaran'), 0);
});
test('NFR-3 batas: 100 pembeli membayar bersamaan, tepat 20 lunas', async () => {
  const orang = await ramai(100);
  const pesanan = await Promise.all(orang.map((o) => toko.pesan(o, SABTU)));
  const hasil = await Promise.all(orang.map((o, i) => toko.bayar(o, pesanan[i].id)));
  const dapat = pesanan.filter((_, i) => hasil[i].status === 200);
  assert.equal(dapat.length, 20);
  assert.ok(hasil.every((j) => j.status === 200 || j.isi.kode === 'tanggal_penuh'));
  await Promise.all(dapat.map(async (p) => toko.layanan.selesaikan(await toko.kunciBayar(p.id), 'berhasil')));
  assert.equal(await hitung(toko, 'pesanan', `untuk_tanggal = '${SABTU}' AND status = 'lunas'`), 20);
  assert.equal(await toko.terisi(SABTU), 20);
});

test('sebagian cadangan-diuji: dikunci, lalu dipulihkan ke database kosong dengan isi yang sama', async () => {
  const file = berkas('uji.kunci');
  await buat({ alamat: alamatDatabase(toko.nama), rahasia: RAHASIA, berkas: file });
  assert.ok(!readFileSync(file).includes('Jalan Contoh'));
  const tujuan = await databaseBaru();
  await assert.rejects(pulihkan({ alamat: alamatDatabase(tujuan), rahasia: 'x'.repeat(40), berkas: file }), /rusak, atau kuncinya salah/);
  await pulihkan({ alamat: alamatDatabase(tujuan), rahasia: RAHASIA, berkas: file });
  await assert.rejects(pulihkan({ alamat: alamatDatabase(tujuan), rahasia: RAHASIA, berkas: file }), /sudah berisi/);
  const baru = await siapkanToko({ database: tujuan });
  try {
    for (const tabel of ['pesanan', 'isi_pesanan', 'pembayaran']) assert.equal(await hitung(baru, tabel), await hitung(toko, tabel));
  } finally { await baru.tutup(); }
});
test('sebagian NFR-4 positif: toko menyala lagi dari cadangan dan bisa dipakai', async () => {
  const file = berkas('malam.kunci');
  const ani = await toko.orangBaru();
  const p = await toko.pesan(ani, SENIN);
  await buat({ alamat: alamatDatabase(toko.nama), rahasia: RAHASIA, berkas: file });
  const tujuan = await databaseBaru();
  await pulihkan({ alamat: alamatDatabase(tujuan), rahasia: RAHASIA, berkas: file });
  const baru = await siapkanToko({ database: tujuan });
  try {
    await baru.minta(ani, 'POST', '/masuk', { email: ani.email, password: 'password-latihan-123' });
    await baru.lunasi(ani, p.id);
    assert.equal(await baru.status(p.id), 'lunas');
  } finally { await baru.tutup(); }
});
test('NFR-4 negatif: cadangan rusak ketahuan dan penjual dikabari', async () => {
  const file = berkas('rusak.kunci');
  await buat({ alamat: alamatDatabase(toko.nama), rahasia: RAHASIA, berkas: file });
  assert.equal(await periksa({ pool: toko.pool, rahasia: RAHASIA, berkas: file, sekarang: toko.app.jam() }), true);
  const isi = readFileSync(file);
  isi[isi.length >> 1] ^= 1;
  writeFileSync(file, isi);
  for (const n of [isi, isi.subarray(0, 1000), Buffer.alloc(0)]) {
    writeFileSync(file, n);
    assert.equal(await periksa({ pool: toko.pool, rahasia: RAHASIA, berkas: file, sekarang: toko.app.jam() }), false);
  }
  await toko.kerjakan();
  assert.equal(toko.kotakSurat.filter((s) => s.judul === 'Cadangan toko rusak').length, 1);
});
test('NFR-4 batas: pesanan yang hilang tidak membuat hari itu kelebihan', async () => {
  const hari = '2027-01-05';
  const file = berkas('kemarin.kunci');
  await toko.aturJadwal(hari, { batas: 4, libur: false });
  const [ani, budi, cici] = await ramai(3);
  // Ani memesan sebelum cadangan dan membayar sesudahnya. Budi dan Cici memesan sesudah cadangan.
  const p = await toko.pesan(ani, hari);
  await buat({ alamat: alamatDatabase(toko.nama), rahasia: RAHASIA, berkas: file });
  const sejak = toko.app.jam();
  await toko.lunasi(ani, p.id);
  await toko.pesanLunas(budi, hari);
  await toko.pesanLunas(cici, hari);

  const tujuan = await databaseBaru();
  await pulihkan({ alamat: alamatDatabase(tujuan), rahasia: RAHASIA, berkas: file });
  const baru = await siapkanToko({ database: tujuan, layananLama: toko.layanan });
  try {
    assert.equal(await baru.terisi(hari), 0);
    for (let i = 0; i < 2; i += 1) await cocokkan(baru.app, sejak); // Dijalankan dua kali pun hasilnya sama.
    assert.equal(await baru.terisi(hari), 3);
    await baru.kerjakan();
    assert.equal(baru.kotakSurat.filter((s) => s.judul === 'Ada pembayaran tanpa pesanan').length, 3);
  } finally { await baru.tutup({ denganLayanan: false }); }
});

test('NFR-6 positif: batas tertulis dalam WIB dan tidak ikut jam pembeli', async () => {
  const j = await minta(null, 'GET', '/tanggal', undefined, { kepala: { 'time-zone': 'Asia/Jayapura' } });
  assert.equal(j.isi.tanggal.find((t) => t.tanggal === SABTU).pesan_paling_lambat, 'Jumat, 2026-12-25, pukul 23.59 WIB');
  const ani = await toko.orangBaru();
  toko.putarJam('2026-12-28T15:30:00Z'); // Di Jayapura sudah hari berikutnya, di toko masih Senin pukul 22.30.
  await toko.pesan(ani, '2026-12-29');
});
test('NFR-6 negatif: jam HP yang dimundurkan tidak dipakai', async () => {
  toko.putarJam('2026-12-29T03:00:00Z');
  const j = await minta(await toko.orangBaru(), 'POST', '/pesanan', toko.isiPesanan('2026-12-29', { sekarang: '2026-12-28T03:00:00Z' }), { kepala: { date: 'Mon, 28 Dec 2026 03:00:00 GMT' } });
  assert.equal(j.isi.kode, 'terlambat');
});
test('NFR-6 batas: di toko sudah hari berikutnya walaupun di server belum', async () => {
  toko.putarJam('2027-01-01T17:01:00Z'); // Jumat di UTC, Sabtu pukul 00.01 di toko.
  assert.equal((await minta(await toko.orangBaru(), 'POST', '/pesanan', toko.isiPesanan('2027-01-02'))).isi.kode, 'terlambat');
});
test('migrasi menghasilkan bentuk database yang sama dengan schema.sql', async () => {
  const pool = bukaData(alamatDatabase(await databaseBaru()), { maks: 1 });
  after(() => pool.end());
  await pool.query(readFileSync(new URL('../../schema.sql', import.meta.url), 'utf8'));
  const bentuk = async (db) => (await semua(db, `SELECT table_name || '.' || column_name || ' ' || data_type || ' ' || is_nullable || ' ' || coalesce(column_default, '') AS isi FROM information_schema.columns WHERE table_schema = 'public' AND table_name <> 'migrasi'
    UNION ALL SELECT indexdef FROM pg_indexes WHERE schemaname = 'public' AND tablename <> 'migrasi'
    UNION ALL SELECT conrelid::regclass || ' ' || pg_get_constraintdef(oid) FROM pg_constraint WHERE connamespace = 'public'::regnamespace AND conrelid::regclass::text <> 'migrasi' ORDER BY 1`)).map((b) => b.isi);
  assert.deepEqual(await bentuk(toko.pool), await bentuk(pool));
});
test('tamu tetap mendapat jawaban sehat atau tidak sehat, tanpa rincian', async () => {
  assert.deepEqual((await minta(null, 'GET', '/sehat')).isi, { keadaan: 'sehat' });
});
