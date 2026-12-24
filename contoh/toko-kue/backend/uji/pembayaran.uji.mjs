import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';
import { satu } from '../sumber/data.mjs';
import { JUMAT, MINGGU, SABTU, hitung, tokoUntukTes } from './bantuan.mjs';

const toko = await tokoUntukTes();
const { layanan, minta } = toko;
const pagi = '2026-12-24T03:00:00Z';
const orang = (nama) => toko.orangBaru({ nama });
const surat = (o, kata) => toko.kotakSurat.filter((s) => s.kepada === o.email && s.judul.includes(kata)).length;
const pengembalian = (id) => hitung(toko, 'pengembalian_uang u JOIN pembayaran b ON b.id = u.pembayaran_id', `b.pesanan_id = ${id}`);
const penuhi = (tanggal) => toko.pool.query('INSERT INTO jadwal (tanggal, batas, terisi) VALUES ($1, 20, 20) ON CONFLICT (tanggal) DO UPDATE SET terisi = jadwal.batas', [tanggal]);
beforeEach(async () => {
  toko.putarJam(pagi);
  Object.assign(layanan.keadaan, { mati: false, tahanKabar: false, kabar: [] });
  toko.surat.mati = false;
});
// Setiap tes memakai hari sendiri supaya jatahnya tidak bercampur.
let hariKe = 0;
const hariBaru = () => { hariKe += 1; return new Date(Date.parse('2026-12-27') + hariKe * 86_400_000).toISOString().slice(0, 10); };

test('FR-6 positif: pesanan lunas dan jatah berkurang satu', async () => {
  const [ani, hari] = [await orang('Ani'), hariBaru()];
  const p = await toko.pesan(ani, hari);
  assert.equal(await toko.terisi(hari), 0);
  await toko.lunasi(ani, p.id);
  assert.deepEqual([await toko.status(p.id), await toko.terisi(hari)], ['lunas', 1]);
});
test('FR-6 negatif: batas memesan sudah lewat, uang tidak ditarik', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesan(ani, SABTU);
  toko.putarJam('2026-12-25T17:00:01Z');
  const j = await toko.bayar(ani, p.id);
  assert.equal(j.status, 409);
  assert.equal(j.isi.tanggal_terdekat[0], MINGGU);
  assert.equal(await hitung(toko, 'pembayaran', `pesanan_id = ${p.id}`), 0);
});
test('FR-6 batas: tombol Bayar ditekan dua kali', async () => {
  const [ani, hari] = [await orang('Ani'), hariBaru()];
  const p = await toko.pesan(ani, hari);
  const hasil = await Promise.all([toko.bayar(ani, p.id), toko.bayar(ani, p.id)]);
  assert.equal(new Set(hasil.map((j) => j.isi.bayar_di)).size, 1);
  assert.equal(await toko.terisi(hari), 1);
});

test('FR-7 positif: pindah dari hari penuh, lalu dibayar', async () => {
  const [ani, penuh, kosong] = [await orang('Ani'), hariBaru(), hariBaru()];
  const p = await toko.pesan(ani, penuh);
  await penuhi(penuh);
  assert.equal((await toko.bayar(ani, p.id)).isi.kode, 'tanggal_penuh');
  assert.equal((await minta(ani, 'POST', `/pesanan/${p.id}/tanggal`, { tanggal: kosong })).isi.untuk_tanggal, kosong);
  await toko.lunasi(ani, p.id);
  assert.deepEqual([await toko.status(p.id), await toko.terisi(kosong), await toko.terisi(penuh)], ['lunas', 1, 20]);
});
test('FR-7 negatif: pindah ke hari libur ditolak, tanggal lama tetap', async () => {
  const [ani, lama, libur] = [await orang('Ani'), hariBaru(), hariBaru()];
  const p = await toko.pesan(ani, lama);
  await toko.aturJadwal(libur, { batas: 20, libur: true });
  assert.equal((await minta(ani, 'POST', `/pesanan/${p.id}/tanggal`, { tanggal: libur })).isi.kode, 'tanggal_libur');
  assert.equal((await minta(ani, 'GET', `/pesanan/${p.id}`)).isi.untuk_tanggal, lama);
});
test('FR-7 batas: dibayar dan dipindah bersamaan tidak memakai jatah di dua tanggal', async () => {
  const [ani, a, b] = [await orang('Ani'), hariBaru(), hariBaru()];
  const p = await toko.pesan(ani, a);
  await toko.lunasi(ani, p.id);
  assert.equal((await minta(ani, 'POST', `/pesanan/${p.id}/tanggal`, { tanggal: b })).status, 409);
  assert.deepEqual([await toko.terisi(a), await toko.terisi(b)], [1, 0]);
  for (let i = 0; i < 6; i += 1) {
    const [dari, ke] = [hariBaru(), hariBaru()];
    const q = await toko.pesan(ani, dari);
    await Promise.all([toko.bayar(ani, q.id), minta(ani, 'POST', `/pesanan/${q.id}/tanggal`, { tanggal: ke })]);
    const tanggal = (await minta(ani, 'GET', `/pesanan/${q.id}`)).isi.untuk_tanggal;
    assert.deepEqual([await toko.terisi(dari), await toko.terisi(ke)], tanggal === dari ? [1, 0] : [0, 1]);
  }
});

test('FR-8 positif: pesanan yang dibatalkan tetap terlihat di daftar', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesan(ani, SABTU);
  assert.equal((await minta(ani, 'POST', `/pesanan/${p.id}/batal`)).status, 200);
  assert.deepEqual((await minta(ani, 'GET', '/pesanan')).isi.pesanan.map((x) => [x.id, x.status]), [[p.id, 'batal']]);
});
test('FR-8 negatif: pesanan lunas tidak bisa dibatalkan sendiri', async () => {
  const [ani, hari] = [await orang('Ani'), hariBaru()];
  const p = await toko.pesanLunas(ani, hari);
  const j = await minta(ani, 'POST', `/pesanan/${p.id}/batal`);
  assert.equal(j.status, 409);
  assert.match(j.isi.pesan, /hubungi penjual: WhatsApp/);
  assert.deepEqual([await toko.status(p.id), await toko.terisi(hari)], ['lunas', 1]);
});
test('FR-8 batas: dibatalkan dari dua HP, jatah dibuka sekali', async () => {
  const [ani, hari] = [await orang('Ani'), hariBaru()];
  await toko.pesanLunas(ani, hari); // Kalau jatahnya dibuka dua kali, jatah pesanan ini ikut hilang.
  const p = await toko.pesan(ani, hari);
  await toko.bayar(ani, p.id);
  assert.equal(await toko.terisi(hari), 2);
  const hasil = await Promise.all([1, 2].map(() => minta(ani, 'POST', `/pesanan/${p.id}/batal`)));
  assert.deepEqual(hasil.map((j) => j.status), [200, 200]);
  assert.equal(await toko.terisi(hari), 1);
  assert.equal(layanan.tagihan.get(await toko.kunciBayar(p.id)).status, 'ditutup');
});

test('FR-15 positif: kabar lunas mengubah pesanan dan mengirim dua email', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesanLunas(ani, hariBaru());
  await toko.kerjakan();
  await toko.kerjakan();
  assert.equal(await toko.status(p.id), 'lunas');
  assert.equal(surat(ani, `Pesanan ${p.id} sudah lunas`), 1);
  assert.ok(toko.kotakSurat.some((s) => s.kepada === toko.penjual.email && s.isi.includes(`Pesanan ${p.id} sudah lunas`)));
});
async function kirimPalsu(id, ubahan = {}, tandaTangan = 'ab'.repeat(32)) {
  const kunci = await toko.kunciBayar(id);
  const isi = JSON.stringify({ id_kabar: `palsu-${Math.random()}`, kunci, jenis: 'berhasil', jumlah: layanan.tagihan.get(kunci).jumlah, ...ubahan });
  return minta(null, 'POST', '/kabar-pembayaran', null, { mentah: isi, kepala: tandaTangan ? { 'x-tanda-tangan': tandaTangan } : {} });
}
test('FR-15 negatif: kabar palsu ditolak, lalu toko bertanya ke layanan', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesan(ani, hariBaru());
  await toko.bayar(ani, p.id);
  assert.equal((await kirimPalsu(p.id)).status, 401);
  assert.equal(await hitung(toko, 'tugas_belakang', "jenis = 'tanya_status_bayar' AND isi ? 'sekali' AND selesai_pada IS NULL"), 1);
  await toko.kerjakan();
  assert.equal(await toko.status(p.id), 'pembayaran_diproses');
});
test('FR-15 batas: dibayar Jumat 23.58, kabarnya tiba Sabtu 00.03', async () => {
  const [ani, budi] = [await orang('Ani'), await orang('Budi')];
  layanan.keadaan.tahanKabar = true;
  toko.putarJam('2026-12-25T16:58:00Z');
  const pesanan = [];
  for (const o of [ani, budi]) { const p = await toko.pesan(o, SABTU); await toko.lunasi(o, p.id); pesanan.push(p.id); }
  toko.putarJam('2026-12-25T17:03:00Z');
  // Pesanan pertama: kabarnya tiba lebih dulu. Pesanan kedua: toko lebih dulu membersihkan pesanan yang lewat.
  assert.equal(await layanan.kirimKabar(layanan.keadaan.kabar[0]), 200);
  await toko.kerjakan();
  assert.equal(await layanan.kirimKabar(layanan.keadaan.kabar[1]), 200);
  for (const id of pesanan) assert.deepEqual([await toko.status(id), await pengembalian(id)], ['lunas', 0]);
});

async function batalLaluDibayar(ani, hari) {
  layanan.keadaan.tahanKabar = true;
  const p = await toko.pesan(ani, hari);
  await toko.lunasi(ani, p.id); // Sudah dibayar di layanan, tetapi kabarnya belum sampai.
  await minta(ani, 'POST', `/pesanan/${p.id}/batal`);
  return p;
}
test('FR-16 positif: uang yang masuk untuk pesanan batal dikembalikan', async () => {
  const [ani, hari] = [await orang('Ani'), hariBaru()];
  const p = await batalLaluDibayar(ani, hari);
  await layanan.kirimKabar(layanan.keadaan.kabar[0]);
  await toko.kerjakan();
  assert.deepEqual([await toko.status(p.id), await pengembalian(p.id), await toko.terisi(hari)], ['batal', 1, 0]);
  assert.equal([...layanan.pengembalian.values()].filter((u) => u.tagihan === layanan.keadaan.kabar[0].isi.match(/"kunci":"([^"]+)/)[1]).length, 1);
  assert.equal(surat(ani, 'dikembalikan'), 1);
});
test('FR-16 negatif: pembayaran gagal tidak membuat pengembalian', async () => {
  const [ani, hari] = [await orang('Ani'), hariBaru()];
  const p = await toko.pesan(ani, hari);
  await toko.bayar(ani, p.id);
  await layanan.selesaikan(await toko.kunciBayar(p.id), 'gagal');
  assert.deepEqual([await toko.status(p.id), await pengembalian(p.id), await toko.terisi(hari)], ['menunggu_bayar', 0, 0]);
  await toko.lunasi(ani, p.id);
  assert.equal(await toko.status(p.id), 'lunas');
});
test('FR-16 batas: kabar terlambat tiba berkali-kali, uang kembali sekali', async () => {
  const ani = await orang('Ani');
  const p = await batalLaluDibayar(ani, hariBaru());
  const [kabar] = layanan.keadaan.kabar;
  const kunci = await toko.kunciBayar(p.id);
  // Lima kali kabar yang sama, ditambah satu kabar dengan nomor lain untuk pembayaran yang sama.
  await Promise.all([...Array(5).fill(kabar), layanan.buatKabar(layanan.tagihan.get(kunci), 'berhasil')].map((k) => layanan.kirimKabar(k)));
  await toko.kerjakan();
  assert.equal(await pengembalian(p.id), 1);
  assert.equal([...layanan.pengembalian.values()].filter((u) => u.tagihan === kunci).length, 1);
});

test('FR-17 positif: 24 jam belum dibayar, pesanan batal sendiri', async () => {
  const p = await toko.pesan(await orang('Ani'), hariBaru());
  toko.majukan(24 * 60 - 1);
  await toko.kerjakan();
  assert.equal(await toko.status(p.id), 'menunggu_bayar');
  toko.majukan(1);
  await toko.kerjakan();
  assert.equal(await toko.status(p.id), 'batal');
});
test('FR-17 negatif: pesanan lunas tidak ikut batal', async () => {
  const p = await toko.pesanLunas(await orang('Ani'), hariBaru());
  toko.majukan(48 * 60);
  await toko.kerjakan();
  assert.equal(await toko.status(p.id), 'lunas');
});
test('FR-17 batas: dipesan Jumat 20.00 untuk Sabtu, batal saat harinya berganti', async () => {
  const [ani, budi] = [await orang('Ani'), await orang('Budi')];
  toko.putarJam('2026-12-25T13:00:00Z');
  const [p, q] = [await toko.pesan(ani, SABTU), await toko.pesan(budi, SABTU)];
  await toko.bayar(budi, q.id); // Budi membuka halaman bayar, lalu ditinggal.
  const terisi = await toko.terisi(SABTU);
  toko.putarJam('2026-12-25T16:59:59Z');
  await toko.kerjakan();
  assert.equal(await toko.status(p.id), 'menunggu_bayar');
  toko.putarJam('2026-12-25T17:00:00Z');
  await toko.kerjakan();
  assert.deepEqual([await toko.status(p.id), await toko.status(q.id), await toko.terisi(SABTU)], ['batal', 'batal', terisi - 1]);
  assert.equal(await layanan.selesaikan(await toko.kunciBayar(q.id), 'berhasil'), false);
});

// Lima kejadian yang dimainkan.
test('jatah-terakhir: dua orang membayar jatah terakhir bersamaan', async () => {
  for (let i = 0; i < 10; i += 1) {
    const [ani, budi, hari] = [await orang('Ani'), await orang('Budi'), hariBaru()];
    await toko.aturJadwal(hari, { batas: 1, libur: false });
    const [p, q] = [await toko.pesan(ani, hari), await toko.pesan(budi, hari)];
    const hasil = await Promise.all([toko.bayar(ani, p.id), toko.bayar(budi, q.id)]);
    assert.deepEqual(hasil.map((j) => j.status).sort(), [200, 409]);
    const kalah = hasil.find((j) => j.status === 409);
    assert.equal(kalah.isi.kode, 'tanggal_penuh');
    assert.ok(kalah.isi.tanggal_terdekat.length > 0);
    assert.equal(await toko.terisi(hari), 1);
    assert.equal(await hitung(toko, 'pembayaran', `pesanan_id IN (${p.id}, ${q.id})`), 1);
  }
});
test('bayar-dua-kali: sepuluh permintaan bayar sekaligus menjadi satu tagihan', async () => {
  const [ani, hari] = [await orang('Ani'), hariBaru()];
  const p = await toko.pesan(ani, hari);
  await Promise.all(Array.from({ length: 10 }, () => toko.bayar(ani, p.id)));
  await layanan.selesaikan(await toko.kunciBayar(p.id), 'berhasil');
  assert.equal((await toko.bayar(ani, p.id)).isi.kode, 'sudah_dibayar');
  assert.equal([...layanan.tagihan.values()].filter((t) => t.pesanan === p.id).length, 1);
  assert.equal(await toko.terisi(hari), 1);
});
test('tanggal-mepet: dibayar setelah batasnya lewat', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesan(ani, JUMAT);
  toko.putarJam('2026-12-24T17:00:00Z');
  const j = await toko.bayar(ani, p.id);
  assert.deepEqual([j.status, j.isi.tanggal_terdekat[0]], [409, SABTU]);
  assert.equal([...layanan.tagihan.values()].filter((t) => t.pesanan === p.id).length, 0);
});
test('pesanan-orang-lain: Budi membuka pesanan Ani', async () => {
  const p = await toko.pesan(await orang('Ani'), SABTU);
  const j = await minta(await orang('Budi'), 'GET', `/pesanan/${p.id}`);
  assert.deepEqual([j.status, j.isi.pesan], [404, 'Pesanan tidak ditemukan']);
});
test('kabar-bayar-palsu: kabar tanpa tanda tangan yang benar', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesan(ani, hariBaru());
  await toko.bayar(ani, p.id);
  for (const tanda of [null, 'salah', 'ab'.repeat(32)]) assert.equal((await kirimPalsu(p.id, {}, tanda)).status, 401);
  assert.equal(await toko.status(p.id), 'pembayaran_diproses');
});

test('kabar-pembayaran-asli: jumlah berbeda ditolak dan kabar yang sama hanya dikerjakan sekali', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesan(ani, hariBaru());
  await toko.bayar(ani, p.id);
  const tagihan = layanan.tagihan.get(await toko.kunciBayar(p.id));
  assert.equal(await layanan.kirimKabar(layanan.buatKabar({ ...tagihan, jumlah: 1 }, 'berhasil')), 401);
  assert.equal(await layanan.kirimKabar(layanan.buatKabar({ ...tagihan, kunci: '00000000-0000-4000-8000-000000000000' }, 'berhasil')), 200);
  assert.equal(await toko.status(p.id), 'pembayaran_diproses');
  assert.equal(await hitung(toko, 'catatan_kejadian', "tindakan = 'kabar_ditolak' AND rincian->>'sebab' = 'jumlah_beda'"), 1);
  const kabar = layanan.buatKabar(tagihan, 'berhasil');
  await layanan.kirimKabar(kabar);
  await layanan.kirimKabar(kabar);
  await toko.kerjakan();
  assert.equal(surat(ani, 'sudah lunas'), 1);
});
test('layanan pembayaran mati: pesanan tersimpan, jatah tidak tertahan selamanya', async () => {
  const [ani, hari] = [await orang('Ani'), hariBaru()];
  const p = await toko.pesan(ani, hari);
  layanan.keadaan.mati = true;
  const j = await toko.bayar(ani, p.id);
  assert.deepEqual([j.status, j.isi.kode], [503, 'pembayaran_gangguan']);
  toko.majukan(10);
  await toko.kerjakan();
  assert.equal(await toko.terisi(hari), 1); // Belum jelas, jadi belum dibuka.
  layanan.keadaan.mati = false;
  toko.majukan(10);
  await toko.kerjakan();
  assert.deepEqual([await toko.status(p.id), await toko.terisi(hari)], ['menunggu_bayar', 0]);
  await toko.lunasi(ani, p.id);
  assert.equal(await toko.status(p.id), 'lunas');
});
test('kabar yang tidak pernah sampai: toko bertanya sendiri setelah 10 menit', async () => {
  const ani = await orang('Ani');
  layanan.keadaan.tahanKabar = true;
  const p = await toko.pesan(ani, hariBaru());
  await toko.lunasi(ani, p.id);
  assert.equal(await toko.status(p.id), 'pembayaran_diproses');
  toko.majukan(10);
  await toko.kerjakan();
  assert.equal(await toko.status(p.id), 'lunas');
  // Kabar aslinya akhirnya datang juga. Tidak ada yang dikerjakan dua kali.
  await layanan.kirimKabar(layanan.keadaan.kabar[0]);
  await toko.kerjakan();
  assert.deepEqual([await pengembalian(p.id), surat(ani, 'sudah lunas')], [0, 1]);
});
test('email mati: dicoba lagi, dicatat setelah lima kali, dan pesanan tetap lunas', async () => {
  const ani = await orang('Ani');
  await toko.kerjakan();
  toko.surat.mati = true;
  const p = await toko.pesanLunas(ani, hariBaru());
  for (let i = 0; i < 6; i += 1) { await toko.kerjakan(); toko.majukan(40); }
  assert.equal(await toko.status(p.id), 'lunas');
  assert.ok(await hitung(toko, 'catatan_kejadian', "tindakan = 'tugas_macet'") >= 1);
  toko.surat.mati = false;
  toko.majukan(60);
  await toko.kerjakan();
  assert.equal(surat(ani, 'sudah lunas'), 1);
});
test('gagal lalu dibayar bersamaan dengan pembatalan: jatah selalu sama dengan pesanan yang memakainya', async () => {
  const [ani, hari] = [await orang('Ani'), hariBaru()];
  for (let i = 0; i < 12; i += 1) {
    const p = await toko.pesan(ani, hari);
    await toko.bayar(ani, p.id);
    const kunci = await toko.kunciBayar(p.id);
    await Promise.all([layanan.selesaikan(kunci, i % 3 ? 'berhasil' : 'gagal'), minta(ani, 'POST', `/pesanan/${p.id}/batal`)]);
  }
  await toko.kerjakan();
  const { n } = await satu(toko.pool, 'SELECT count(*) AS n FROM pesanan WHERE untuk_tanggal = $1 AND jatah_terpakai', [hari]);
  assert.equal(await toko.terisi(hari), n);
  // Setiap uang yang masuk berakhir sebagai pesanan lunas atau pengembalian uang.
  const { rows } = await toko.pool.query(`SELECT b.kunci_idempoten AS kunci, p.status, (SELECT count(*) FROM pengembalian_uang u WHERE u.pembayaran_id = b.id) AS kembali
    FROM pembayaran b JOIN pesanan p ON p.id = b.pesanan_id WHERE p.untuk_tanggal = $1`, [hari]);
  for (const r of rows.filter((x) => layanan.tagihan.get(x.kunci).status === 'berhasil')) assert.equal((r.status === 'lunas') + r.kembali, 1);
});
