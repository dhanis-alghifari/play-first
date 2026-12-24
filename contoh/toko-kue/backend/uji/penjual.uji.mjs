import assert from 'node:assert/strict';
import test from 'node:test';
import { JUMAT, MINGGU, SABTU, SENIN, hitung, tokoUntukTes } from './bantuan.mjs';

const toko = await tokoUntukTes();
const { minta, penjual, kue } = toko;
const orang = (nama) => toko.orangBaru({ nama });
const ubah = (id, isi) => minta(penjual, 'PATCH', `/penjual/produk/${id}`, isi);
const hargaDiRak = async (id) => (await minta(null, 'GET', '/produk')).isi.barang.find((b) => b.id === id).harga;

test('FR-11 positif: harga baru tampil di rak, pesanan lama tidak berubah', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesan(ani, SABTU, { isi: [{ produk_id: kue.brownies, jumlah: 1 }] });
  assert.equal((await ubah(kue.brownies, { harga: 99_000 })).status, 200);
  assert.equal(await hargaDiRak(kue.brownies), 99_000);
  assert.equal((await minta(ani, 'GET', `/pesanan/${p.id}`)).isi.total, 110_000);
});
test('FR-11 negatif: harga 0 ditolak, harga lama tetap', async () => {
  const lama = await hargaDiRak(kue.nastar);
  for (const harga of [0, -1, 1.5, '1000', null]) assert.equal((await ubah(kue.nastar, { harga })).status, 400);
  assert.equal(await hargaDiRak(kue.nastar), lama);
});
test('FR-11 batas: harga naik sebelum dibayar, Ani membayar harga saat memesan', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesan(ani, SABTU, { isi: [{ produk_id: kue.nastar, jumlah: 2 }] });
  await ubah(kue.nastar, { harga: 100_000 });
  assert.equal((await toko.bayar(ani, p.id)).isi.jumlah, 185_000);
  assert.equal(toko.layanan.tagihan.get(await toko.kunciBayar(p.id)).jumlah, 185_000);
});

test('FR-12 positif: hari libur tidak bisa dipesan lagi', async () => {
  assert.equal((await toko.aturJadwal(MINGGU, { batas: 20, libur: true })).status, 200);
  assert.equal(await toko.keadaan(MINGGU), 'libur');
  assert.equal((await minta(await orang('Ani'), 'POST', '/pesanan', toko.isiPesanan(MINGGU))).isi.kode, 'tanggal_libur');
});
const isi15 = (tanggal) => toko.pool.query('INSERT INTO jadwal (tanggal, batas, terisi) VALUES ($1, 20, 15)', [tanggal]);
test('FR-12 negatif: batas di bawah yang sudah terisi ditolak', async () => {
  await isi15('2027-01-02');
  const j = await toko.aturJadwal('2027-01-02', { batas: 10, libur: false });
  assert.equal(j.status, 409);
  assert.match(j.isi.pesan, /Sudah ada 15 pesanan/);
  assert.equal((await minta(penjual, 'GET', '/penjual/jadwal?bulan=2027-01')).isi.jadwal[1].batas, 20);
});
test('FR-12 batas: batas tepat sama dengan yang terisi, langsung penuh', async () => {
  await isi15('2027-01-09');
  assert.equal((await toko.aturJadwal('2027-01-09', { batas: 15, libur: false })).status, 200);
  assert.equal(await toko.keadaan('2027-01-09'), 'penuh');
  assert.equal((await minta(await orang('Ani'), 'POST', '/pesanan', toko.isiPesanan('2027-01-09'))).isi.kode, 'tanggal_penuh');
});

const dibuat = async (tanggal) => (await minta(penjual, 'GET', `/penjual/yang-dibuat?tanggal=${tanggal}`)).isi;
test('FR-13 positif: dua pesanan lunas dijumlahkan beserta permintaannya', async () => {
  for (const [nama, tulisan] of [['Ani', 'Tanpa kacang'], ['Budi', null]]) {
    await toko.pesanLunas(await orang(nama), JUMAT, { isi: [{ produk_id: kue.brownies, jumlah: 1, permintaan_khusus: tulisan }] });
  }
  const d = await dibuat(JUMAT);
  assert.deepEqual(d.barang, [{ nama: 'Brownies Panggang', jumlah: 2 }]);
  assert.deepEqual(d.permintaan.map((x) => x.permintaan_khusus), ['Tanpa kacang']);
});
test('FR-13 negatif: pesanan yang belum dibayar tidak dihitung', async () => {
  const ani = await orang('Ani');
  await toko.pesan(ani, '2026-12-31');
  await toko.bayar(ani, (await toko.pesan(ani, '2026-12-31')).id);
  assert.deepEqual((await dibuat('2026-12-31')).barang, []);
});
test('FR-13 batas: belum ada pesanan untuk Senin', async () => {
  assert.deepEqual(await dibuat(SENIN), { tanggal: SENIN, barang: [], permintaan: [], pesan: 'Belum ada yang harus dibuat untuk hari ini' });
});

const kirim = (id) => minta(penjual, 'POST', `/penjual/pesanan/${id}/kirim`);
const kabarKirim = (o) => toko.kotakSurat.filter((s) => s.kepada === o.email && s.judul.includes('sedang dikirim')).length;
test('FR-14 positif: status Ani berubah menjadi Dikirim', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesanLunas(ani, SABTU);
  assert.equal((await kirim(p.id)).status, 200);
  assert.equal((await minta(ani, 'GET', `/pesanan/${p.id}`)).isi.tulisan_status, 'Dikirim');
});
test('FR-14 negatif: pesanan yang belum dibayar tidak bisa dikirim', async () => {
  const p = await toko.pesan(await orang('Ani'), SABTU);
  assert.equal((await kirim(p.id)).isi.kode, 'belum_lunas');
  assert.equal(await toko.status(p.id), 'menunggu_bayar');
});
test('FR-14 batas: ditandai dikirim dua kali, kabarnya tetap satu', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesanLunas(ani, SABTU);
  await Promise.all([kirim(p.id), kirim(p.id)]);
  await toko.kerjakan();
  assert.equal((await kirim(p.id)).status, 200);
  await toko.kerjakan();
  assert.deepEqual([await toko.status(p.id), kabarKirim(ani)], ['dikirim', 1]);
});

test('hari yang sudah ada pesanannya: penjual diperingatkan sebelum libur', async () => {
  const hari = '2027-01-15';
  await toko.pesanLunas(await orang('Ani'), hari);
  assert.equal((await toko.aturJadwal(hari, { batas: 20, libur: true })).isi.kode, 'ada_pesanan');
  assert.equal((await toko.aturJadwal(hari, { batas: 20, libur: true, setuju: true })).status, 200);
  assert.equal((await dibuat(hari)).barang.length, 1);
});
test('kue yang disembunyikan tetap dibuat untuk pesanan lama', async () => {
  const hari = '2027-01-16';
  const p = await toko.pesanLunas(await orang('Ani'), hari, { isi: [{ produk_id: kue.brownies, jumlah: 1 }] });
  await ubah(kue.brownies, { disembunyikan: true, nama: 'Brownies Lama' });
  assert.equal((await dibuat(hari)).barang[0].nama, 'Brownies Panggang');
  assert.equal((await kirim(p.id)).status, 200);
  assert.equal(await hitung(toko, 'produk', `id = ${kue.brownies} AND dihapus_pada IS NOT NULL`), 1);
});
