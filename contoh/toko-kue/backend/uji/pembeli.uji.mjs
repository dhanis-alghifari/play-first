import assert from 'node:assert/strict';
import test from 'node:test';
import { JUMAT, KAMIS, MINGGU, SABTU, hitung, tokoUntukTes } from './bantuan.mjs';

const toko = await tokoUntukTes();
const { minta } = toko;
const pagi = '2026-12-24T03:00:00Z'; // Kamis pukul 10.00 WIB
const orang = (nama) => toko.orangBaru({ nama });

test('FR-1 positif: rak menampilkan kue, harga, dan tanggal yang penuh', async () => {
  await toko.aturJadwal(JUMAT, { batas: 1, libur: false });
  await toko.pesanLunas(await orang('Budi'), JUMAT);
  const rak = await minta(null, 'GET', '/produk');
  assert.deepEqual(rak.isi.barang.map((b) => [b.nama, b.harga]), [['Brownies Panggang', 95_000], ['Nastar 1 toples', 85_000], ['Kue Ulang Tahun Cokelat', 250_000]]);
  assert.equal(await toko.keadaan(JUMAT), 'penuh');
  assert.equal(await toko.keadaan(SABTU), 'masih bisa');
});
test('FR-1 negatif: nastar yang disembunyikan hilang dari rak dan tidak bisa dipesan', async () => {
  await minta(toko.penjual, 'PATCH', `/penjual/produk/${toko.kue.nastar}`, { disembunyikan: true });
  assert.ok(!(await minta(null, 'GET', '/produk')).isi.barang.some((b) => b.id === toko.kue.nastar));
  const j = await minta(await orang('Ani'), 'POST', '/pesanan', toko.isiPesanan(SABTU, { isi: [{ produk_id: toko.kue.nastar, jumlah: 1 }] }));
  assert.equal(j.status, 409);
  assert.equal(j.isi.kode, 'barang_tidak_dijual');
  await minta(toko.penjual, 'PATCH', `/penjual/produk/${toko.kue.nastar}`, { disembunyikan: false });
});
test('FR-1 batas: tersisa tepat satu jatah masih bisa dipilih', async () => {
  const hari = '2026-12-29';
  await toko.aturJadwal(hari, { batas: 2, libur: false });
  await toko.pesanLunas(await orang('Budi'), hari);
  assert.equal(await toko.keadaan(hari), 'masih bisa');
  await toko.pesanLunas(await orang('Ani'), hari);
  assert.equal(await toko.keadaan(hari), 'penuh');
});

test('FR-3 positif: tanggal Sabtu tersimpan di pesanan', async () => {
  const ani = await orang('Ani');
  assert.equal((await toko.pesan(ani, SABTU)).untuk_tanggal, SABTU);
  const tanpa = await minta(ani, 'POST', '/pesanan', toko.isiPesanan(undefined));
  assert.equal(tanpa.status, 400);
  assert.equal(tanpa.isi.kolom, 'tanggal');
});
test('FR-3 negatif: pesanan untuk hari ini ditolak walaupun tidak lewat tombol', async () => {
  toko.putarJam('2026-12-26T03:00:00Z');
  const j = await minta(await orang('Ani'), 'POST', '/pesanan', toko.isiPesanan(SABTU));
  assert.equal(j.isi.kode, 'terlambat');
  assert.match(j.isi.pesan, /paling lambat 1 hari sebelumnya/);
  assert.equal(j.isi.tanggal_terdekat[0], MINGGU);
  toko.putarJam(pagi);
});
test('FR-3 batas: Jumat pukul 23.59 masih bisa memesan untuk Sabtu', async () => {
  const ani = await orang('Ani');
  toko.putarJam('2026-12-25T16:59:59.999Z');
  await toko.pesan(ani, SABTU);
  toko.putarJam('2026-12-25T17:00:00Z');
  assert.equal((await minta(ani, 'POST', '/pesanan', toko.isiPesanan(SABTU))).isi.kode, 'terlambat');
  toko.putarJam(pagi);
});

const denganPermintaan = (permintaan) => ({ isi: [{ produk_id: toko.kue.cokelat, jumlah: 1, permintaan_khusus: permintaan }] });
test('FR-4 positif: permintaan khusus terlihat di pesanan dan di daftar penjual', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesanLunas(ani, '2026-12-30', denganPermintaan('Selamat ulang tahun, Dina'));
  assert.equal((await minta(ani, 'GET', `/pesanan/${p.id}`)).isi.isi[0].permintaan_khusus, 'Selamat ulang tahun, Dina');
  assert.equal((await minta(toko.penjual, 'GET', '/penjual/yang-dibuat?tanggal=2026-12-30')).isi.permintaan[0].permintaan_khusus, 'Selamat ulang tahun, Dina');
});
test('sebagian FR-4 negatif: 201 huruf ditolak, kolomnya disebut, dan tidak ada pesanan yang dibuat', async () => {
  const sebelum = await hitung(toko, 'pesanan');
  const j = await minta(await orang('Ani'), 'POST', '/pesanan', toko.isiPesanan(SABTU, denganPermintaan('a'.repeat(201))));
  assert.equal(j.status, 400);
  assert.equal(j.isi.kolom, 'permintaan_khusus');
  assert.equal(await hitung(toko, 'pesanan'), sebelum);
});
test('FR-4 batas: tepat 200 huruf dengan emoji tersimpan lengkap', async () => {
  const tulisan = `${'🎂'.repeat(100)}${'a'.repeat(100)}`;
  const p = await toko.pesan(await orang('Ani'), SABTU, denganPermintaan(tulisan));
  assert.equal(p.isi[0].permintaan_khusus, tulisan);
});

test('FR-5 positif: ongkir terlihat sebelum membayar dan totalnya sama', async () => {
  const { ongkir } = (await minta(null, 'GET', '/ongkir')).isi.kota.find((k) => k.kota === 'Bandung');
  const p = await toko.pesan(await orang('Ani'), SABTU, { total_terlihat: 250_000 + ongkir });
  assert.equal(p.total, 265_000);
  assert.equal(p.ongkir, 15_000);
});
test('sebagian FR-5 negatif: tanpa alamat ditolak dan kolomnya disebut', async () => {
  const j = await minta(await orang('Ani'), 'POST', '/pesanan', toko.isiPesanan(SABTU, { alamat: '  ' }));
  assert.equal(j.status, 400);
  assert.equal(j.isi.kolom, 'alamat');
});
test('FR-5 batas: pesanan yang dikirim ulang tetap satu', async () => {
  const ani = await orang('Ani');
  const isi = toko.isiPesanan(SABTU);
  const hasil = await Promise.all(Array.from({ length: 8 }, () => minta(ani, 'POST', '/pesanan', isi)));
  assert.equal(new Set(hasil.map((j) => j.isi.id)).size, 1);
  assert.deepEqual(hasil.map((j) => j.status).sort(), [200, 200, 200, 200, 200, 200, 200, 201]);
  assert.equal((await minta(ani, 'GET', '/pesanan')).isi.pesanan.length, 1);
});

test('FR-9 positif: semua pesanan sendiri tampil dengan tanggal dan statusnya', async () => {
  const ani = await orang('Ani');
  await toko.pesanLunas(ani, SABTU);
  await toko.pesan(ani, MINGGU);
  assert.deepEqual((await minta(ani, 'GET', '/pesanan')).isi.pesanan.map((p) => [p.untuk_tanggal, p.tulisan_status]), [[MINGGU, 'Menunggu bayar'], [SABTU, 'Lunas']]);
});
test('FR-9 negatif: Budi membuka alamat web pesanan Ani', async () => {
  const p = await toko.pesan(await orang('Ani'), SABTU);
  const j = await minta(await orang('Budi'), 'GET', `/pesanan/${p.id}`);
  assert.equal(j.status, 404);
  assert.equal(j.isi.pesan, 'Pesanan tidak ditemukan');
  assert.doesNotMatch(j.badan.toString(), /Jalan Contoh|0800/);
});
test('sebagian FR-9 batas: belum pernah memesan', async () => {
  const j = await minta(await orang('Ani'), 'GET', '/pesanan');
  assert.equal(j.status, 200);
  assert.deepEqual(j.isi, { pesanan: [], pesan: 'Belum ada pesanan' });
});

test('daftar pesanan yang panjang dibuka per 20 tanpa ada yang terlewat', async () => {
  const ani = await orang('Ani');
  for (let i = 0; i < 23; i += 1) await toko.pesan(ani, SABTU);
  const satu = (await minta(ani, 'GET', '/pesanan')).isi.pesanan;
  const dua = (await minta(ani, 'GET', `/pesanan?sebelum=${satu.at(-1).id}`)).isi.pesanan;
  assert.deepEqual([satu.length, dua.length], [20, 3]);
});
test('harga yang berubah sejak halaman dibuka harus disetujui dulu', async () => {
  const j = await minta(await orang('Ani'), 'POST', '/pesanan', toko.isiPesanan(SABTU, { total_terlihat: 200_000 }));
  assert.equal(j.isi.kode, 'harga_berubah');
  assert.deepEqual([j.isi.total_lama, j.isi.total_baru], [200_000, 265_000]);
});
test('tanggal terlalu jauh, tanggal ngawur, dan nomor ngawur ditolak dengan rapi', async () => {
  const ani = await orang('Ani');
  assert.equal((await minta(ani, 'POST', '/pesanan', toko.isiPesanan('2027-02-22'))).status, 201);
  assert.equal((await minta(ani, 'POST', '/pesanan', toko.isiPesanan('2027-02-23'))).isi.kode, 'terlalu_jauh');
  for (const t of ['2026-02-30', '26-12-2026', 'besok', 5, null]) assert.equal((await minta(ani, 'POST', '/pesanan', toko.isiPesanan(t))).status, 400);
  for (const n of ['abc', '0', '-1', '1.5', '99999999999999999999', '%00', '%E0%A4%A']) assert.equal((await minta(ani, 'GET', `/pesanan/${n}`)).status, 404, n);
  assert.equal((await minta(ani, 'POST', '/pesanan', toko.isiPesanan(KAMIS))).isi.kode, 'terlambat');
});
test('cari dan halaman berikutnya di rak', async () => {
  assert.deepEqual((await minta(null, 'GET', '/produk?cari=NASTAR')).isi.barang.map((b) => b.nama), ['Nastar 1 toples']);
  assert.equal((await minta(null, 'GET', '/produk?cari=%25')).isi.barang.length, 0);
});
