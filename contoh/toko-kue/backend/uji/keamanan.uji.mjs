import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { hashPassword } from '../sumber/akun.mjs';
import { satu } from '../sumber/data.mjs';
import { PINTU } from '../sumber/pintu.mjs';
import { PASSWORD, SABTU, hitung, tokoUntukTes } from './bantuan.mjs';

const toko = await tokoUntukTes();
const { minta, penjual } = toko;
const orang = (nama) => toko.orangBaru({ nama });
const baca = (alamat) => readFileSync(new URL(alamat, import.meta.url), 'utf8');
const masuk = (o, password = PASSWORD, email = o.email) => minta(o, 'POST', '/masuk', { email, password });

test('FR-2 positif: daftar, keluar, lalu masuk lagi', async () => {
  const ani = { email: 'ani-baru@contoh.test', jaringan: '10.9.0.1' };
  assert.equal((await minta(ani, 'POST', '/akun', { nama: 'Ani', email: ani.email, password: PASSWORD })).status, 200);
  assert.equal((await masuk(ani)).isi.nama, 'Ani');
  await minta(ani, 'POST', '/keluar');
  assert.equal((await minta(ani, 'GET', '/pesanan')).status, 401);
  await masuk(ani);
  assert.equal((await minta(ani, 'GET', '/pesanan')).status, 200);
});
test('FR-2 negatif: pesannya sama, baik emailnya ada atau tidak', async () => {
  const ani = await orang('Ani');
  const [salah, tidakAda] = [await masuk(ani, 'password-yang-salah'), await masuk({ jaringan: '10.9.0.2' }, 'password-yang-salah', 'entah@contoh.test')];
  for (const j of [salah, tidakAda]) assert.deepEqual([j.status, j.isi.kode, j.isi.pesan], [401, 'masuk_gagal', 'Email atau password salah']);
  const lagi = await minta({ jaringan: '10.9.0.3' }, 'POST', '/akun', { nama: 'X', email: ani.email.toUpperCase(), password: PASSWORD });
  const baru = await minta({ jaringan: '10.9.0.3' }, 'POST', '/akun', { nama: 'X', email: 'belum-ada@contoh.test', password: PASSWORD });
  assert.deepEqual([lagi.status, lagi.isi], [baru.status, baru.isi]);
});
test('FR-2 batas: huruf besar di email membuka akun yang sama', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesan(ani, SABTU);
  await masuk(ani, PASSWORD, ani.email.toUpperCase());
  assert.equal((await minta(ani, 'GET', '/pesanan')).isi.pesanan[0].id, p.id);
  await minta(ani, 'POST', '/akun', { nama: 'Ani', email: ani.email.toUpperCase(), password: PASSWORD });
  assert.equal(await hitung(toko, 'pengguna', `lower(email) = '${ani.email}'`), 1);
});

async function mintaTautan(o) {
  await minta(o, 'POST', '/lupa-password', { email: o.email });
  await toko.kerjakan();
  return toko.kotakSurat.filter((s) => s.kepada === o.email && s.judul === 'Ganti password').at(-1).isi.match(/#(\S+)/)[1];
}
const ganti = (o, token, password) => minta(o, 'POST', '/password-baru', { token, password });
test('FR-10 positif: password baru berlaku, password dan sesi lama tidak', async () => {
  const ani = await orang('Ani');
  const lama = { ...ani };
  assert.equal((await ganti(ani, await mintaTautan(ani), 'password-yang-baru')).status, 200);
  assert.equal((await minta(lama, 'GET', '/pesanan')).status, 401);
  assert.equal((await masuk(ani)).status, 401);
  assert.equal((await masuk(ani, 'password-yang-baru')).status, 200);
});
test('FR-10 negatif: jawabannya sama untuk email yang tidak terdaftar', async () => {
  const ani = await orang('Ani');
  const [ada, tidak] = [await minta(ani, 'POST', '/lupa-password', { email: ani.email }), await minta(ani, 'POST', '/lupa-password', { email: 'entah2@contoh.test' })];
  assert.deepEqual([ada.status, ada.isi], [tidak.status, tidak.isi]);
  await toko.kerjakan();
  assert.ok(!toko.kotakSurat.some((s) => s.kepada === 'entah2@contoh.test'));
});
test('sebagian FR-10 batas: tautan hanya berlaku sekali dan 30 menit', async () => {
  const ani = await orang('Ani');
  const token = await mintaTautan(ani);
  const hasil = await Promise.all([ganti(ani, token, 'password-nomor-satu'), ganti(ani, token, 'password-nomor-dua')]);
  assert.deepEqual(hasil.map((j) => j.status).sort(), [200, 410]);
  assert.equal((await ganti(ani, token, 'password-nomor-tiga')).isi.bisa_kirim_lagi, true);
  const lain = await mintaTautan(ani);
  toko.majukan(30);
  assert.equal((await ganti(ani, lain, 'password-nomor-tiga')).status, 410);
});

test('NFR-2 positif: penjual melihat isi pesanan dan alamat kirim', async () => {
  const p = await toko.pesan(await orang('Ani'), SABTU);
  const j = await minta(penjual, 'GET', `/pesanan/${p.id}`);
  assert.deepEqual([j.isi.alamat, j.isi.isi.length], ['Jalan Contoh 1', 1]);
  assert.ok((await minta(penjual, 'GET', '/penjual/pesanan')).isi.pesanan.some((x) => x.id === p.id));
});
test('NFR-2 negatif: pembeli tidak bisa mengubah jatah', async () => {
  const j = await minta(await orang('Budi'), 'PUT', `/penjual/jadwal/${SABTU}`, { batas: 500, libur: false });
  assert.equal(j.status, 403);
  assert.equal((await minta(penjual, 'GET', '/penjual/jadwal?bulan=2026-12')).isi.jadwal[25].batas, 20);
});
test('NFR-2 batas: setelah keluar, halaman lama meminta masuk lagi', async () => {
  const ani = await orang('Ani');
  const hpLama = { ...ani };
  const p = await toko.pesan(ani, SABTU);
  const terbuka = await minta(hpLama, 'GET', `/pesanan/${p.id}`);
  assert.equal(terbuka.kepala.get('cache-control'), 'private, no-store');
  await minta(ani, 'POST', '/keluar');
  assert.equal((await minta(hpLama, 'GET', `/pesanan/${p.id}`)).status, 401);
});

test('pintu: daftar di kode sama dengan daftar di rancangan', () => {
  const rancangan = [...baca('../../rancangan/backend.md').matchAll(/^\| `(\w+ \/\S*)` \| ([^|]+) \|/gm)].map(([, pintu, siapa]) => [pintu, siapa.trim()]);
  assert.deepEqual(PINTU.map((p) => `${p.cara} ${p.alamat}`).sort(), rancangan.map(([p]) => p).sort());
  for (const [pintu, siapa] of rancangan) {
    const { siapa: kode } = PINTU.find((p) => `${p.cara} ${p.alamat}` === pintu);
    assert.equal(kode === 'penjual', siapa === 'Penjual', pintu);
    if (/Pembeli|Pemilik pesanan|Pemilik akun/.test(siapa)) assert.equal(kode, 'masuk', pintu);
  }
});

// Enam belas pengaman di rancangan/keamanan.md.
test('akses-milik-sendiri: Budi tidak bisa apa-apa dengan pesanan Ani', async () => {
  const p = await toko.pesan(await orang('Ani'), SABTU);
  const budi = await orang('Budi');
  for (const [cara, ujung, isi] of [['GET', ''], ['POST', '/bayar'], ['POST', '/tanggal', { tanggal: '2026-12-27' }], ['POST', '/batal']]) {
    const j = await minta(budi, cara, `/pesanan/${p.id}${ujung}`, isi);
    assert.deepEqual([j.status, j.isi.pesan], [404, 'Pesanan tidak ditemukan'], ujung);
  }
  assert.equal(await toko.status(p.id), 'menunggu_bayar');
});
test('peran-dicek: setiap pintu penjual menolak tamu dan pembeli', async () => {
  const budi = await orang('Budi');
  const pintu = PINTU.filter((p) => p.alamat.startsWith('/penjual/'));
  assert.ok(pintu.length >= 7);
  for (const p of pintu) {
    const alamat = p.alamat.replace('{id}', '1').replace('{tanggal}', SABTU);
    const isi = p.cara === 'GET' ? undefined : {};
    assert.deepEqual([(await minta(null, p.cara, alamat, isi)).status, (await minta(budi, p.cara, alamat, isi)).status], [401, 403], alamat);
  }
  for (const p of PINTU.filter((x) => x.siapa === 'masuk')) assert.equal((await minta(null, p.cara, p.alamat.replace('{id}', '1'), p.cara === 'GET' ? undefined : {})).status, 401);
  assert.equal((await minta(penjual, 'GET', '/penjual/entah')).status, 404);
});
test('data untuk halaman: hanya nama dan peran, dan tamu tidak mendapat apa-apa', async () => {
  const ani = await orang('Ani');
  assert.deepEqual((await minta(ani, 'GET', '/saya')).isi.orang, { nama: 'Ani', peran: 'pembeli' });
  assert.equal((await minta({}, 'GET', '/saya')).isi.orang, null);
});
test('harga-dari-server: harga dari browser tidak dibaca', async () => {
  const ani = await orang('Ani');
  const p = await toko.pesan(ani, SABTU, { total: 1, ongkir: 0, isi: [{ produk_id: toko.kue.cokelat, jumlah: 1, harga: 1 }] });
  assert.equal(p.total, 265_000);
  for (const jumlah of [0, -1, 11, 1.5, '2']) assert.equal((await minta(ani, 'POST', '/pesanan', toko.isiPesanan(SABTU, { isi: [{ produk_id: toko.kue.cokelat, jumlah }] }))).status, 400);
});
test('login-dibatasi: lima kali salah, lalu yang benar pun ditahan 15 menit', async () => {
  const ani = await orang('Ani');
  // Dikirim bersamaan dan dari jaringan yang berbeda-beda.
  const hasil = await Promise.all(Array.from({ length: 12 }, (_, i) => masuk({ ...ani, jaringan: `10.8.0.${i}` }, 'salah-salah-salah')));
  assert.equal(hasil.filter((j) => j.status === 401).length, 5);
  assert.equal((await masuk(ani)).status, 429);
  toko.majukan(15);
  assert.equal((await masuk(ani)).status, 200);
  // Satu jaringan menebak banyak akun.
  const tebak = [];
  for (let i = 0; i < 22; i += 1) tebak.push((await masuk({ jaringan: '10.8.1.1' }, 'salah-salah-salah', `tebak${i}@contoh.test`)).status);
  assert.equal(tebak.filter((s) => s === 401).length, 20);
});
test('password-di-hash: hash berbeda untuk password yang sama', async () => {
  const [a, b] = await Promise.all([hashPassword(PASSWORD), hashPassword(PASSWORD)]);
  assert.notEqual(a, b);
  assert.match(a, /^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
  assert.equal(await hitung(toko, 'pengguna', "sandi_hash NOT LIKE '$argon2id$%'"), 0);
  assert.equal((await minta({ jaringan: '10.8.2.1' }, 'POST', '/akun', { nama: 'A', email: 'pendek@contoh.test', password: 'sebelas-hrf' })).isi.kolom, 'password');
});
test('sesi-aman: cookie terkunci, berganti saat masuk, dan mati saat keluar', async () => {
  const ani = await orang('Ani');
  const curian = { ...ani };
  const j = await masuk(ani);
  assert.match(j.kepala.get('set-cookie'), /^__Host-sesi=\S{43}; Path=\/; Max-Age=1209600; HttpOnly; Secure; SameSite=Lax$/);
  assert.equal((await minta(curian, 'GET', '/pesanan')).status, 401);
  const salinan = { ...ani };
  await minta(ani, 'POST', '/keluar');
  assert.equal((await minta(salinan, 'GET', '/pesanan')).status, 401);
  await masuk(ani);
  toko.majukan(14 * 24 * 60);
  assert.equal((await minta(ani, 'GET', '/pesanan')).status, 401);
  await masuk(penjual);
});
const hariIni = async () => (await minta(null, 'GET', '/tanggal')).isi.tanggal[1].tanggal;
test('sebagian isian-dicek: potongan kode hanya menjadi tulisan', async () => {
  const kode = `<script>alert(1)</script>'); DROP TABLE pesanan;--`;
  const ani = await orang('Ani');
  const p = await toko.pesan(ani, await hariIni(), { nama_penerima: kode, isi: [{ produk_id: toko.kue.cokelat, jumlah: 1, permintaan_khusus: kode }] });
  const j = await minta(penjual, 'GET', `/pesanan/${p.id}`);
  assert.equal(j.isi.isi[0].permintaan_khusus, kode);
  assert.match(j.kepala.get('content-type'), /^application\/json/);
  assert.equal(j.kepala.get('x-content-type-options'), 'nosniff');
  for (const [mentah, status] of [['{', 400], ['[]', 400], ['null', 400], [`{"nama":"${'a'.repeat(70_000)}"}`, 413]]) assert.equal((await minta(ani, 'POST', '/pesanan', null, { mentah })).status, status);
  for (const aneh of ['a\0b', '\ud83c', { a: 1 }, ['x']]) assert.equal((await minta(ani, 'POST', '/pesanan', toko.isiPesanan(await hariIni(), { alamat: aneh }))).isi.kolom, 'alamat');
});
test('unggahan-dibatasi: hanya gambar asli, dibuat ulang dan diberi nama baru', async () => {
  const tambah = (foto, siapa = penjual) => minta(siapa, 'POST', '/penjual/produk', { nama: 'Kue kue.jpg', harga: 10_000, foto });
  assert.equal((await tambah(Buffer.from('bukan gambar').toString('base64'))).isi.kolom, 'foto');
  assert.equal((await tambah(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>').toString('base64'))).status, 400);
  assert.equal((await tambah(Buffer.alloc(10 * 1024 * 1024 + 1).toString('base64'))).status, 400);
  const besar = await sharp({ create: { width: 2000, height: 1000, channels: 3, background: '#8a2f2b' } }).withExif({ IFD0: { Copyright: 'rahasia-lokasi' } }).jpeg().toBuffer();
  const j = await tambah(besar.toString('base64'));
  assert.equal(j.status, 201);
  assert.match(j.isi.foto_url, /^\/foto\/[0-9a-f-]{36}\.webp$/);
  const foto = await minta(null, 'GET', j.isi.foto_url);
  assert.deepEqual([(await sharp(foto.badan).metadata()).width, foto.kepala.get('content-type')], [800, 'image/webp']);
  assert.ok(!foto.badan.includes('rahasia-lokasi'));
  for (const nama of ['..%2f..%2fpackage.json', '../package.json', 'x.webp']) assert.equal((await minta(null, 'GET', `/foto/${nama}`)).status, 404);
  assert.equal((await tambah(besar.toString('base64'), await orang('Budi'))).status, 403);
});
test('rahasia-di-luar-kode: contoh pengaturan kosong dan toko menolak menyala tanpa kunci', () => {
  for (const [, nama, nilai] of baca('../../.env.example').matchAll(/^([A-Z_]+)=(.*)$/gm)) assert.equal(nilai, '', nama);
  assert.match(baca('../../.gitignore'), /^\.env$/m);
  const { DATABASE_URL: _, ...env } = process.env;
  const hasil = spawnSync(process.execPath, [fileURLToPath(new URL('../sumber/mulai.mjs', import.meta.url))], { env, encoding: 'utf8' });
  assert.equal(hasil.status, 1);
  assert.match(hasil.stderr, /Belum terisi di \.env/);
});
test('data-pribadi-seperlunya: akun dihapus, datanya hilang, angkanya tetap', async () => {
  const ani = await orang('Anindita Unik');
  const hari = await hariIni();
  const p = await toko.pesanLunas(ani, hari, { nama_penerima: 'Dinanti Unik', telepon: '0811-222-333', alamat: 'Jalan Unik 9', isi: [{ produk_id: toko.kue.cokelat, jumlah: 1, permintaan_khusus: 'Untuk Dinanti' }] });
  assert.equal((await minta(ani, 'DELETE', '/akun', { password: PASSWORD })).isi.kode, 'pesanan_berjalan');
  await minta(penjual, 'POST', `/penjual/pesanan/${p.id}/kirim`);
  await toko.kerjakan();
  assert.equal((await minta(ani, 'DELETE', '/akun', { password: 'password-yang-salah' })).status, 401);
  assert.equal((await minta(ani, 'DELETE', '/akun', { password: PASSWORD })).status, 200);
  const { rows } = await toko.pool.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public'");
  for (const { tablename } of rows) {
    const { n } = await satu(toko.pool, `SELECT count(*) AS n FROM "${tablename}" t WHERE t::text ~* $1`, [`Unik|0811-222-333|Dinanti|${ani.email}`]);
    assert.equal(n, 0, tablename);
  }
  assert.equal((await satu(toko.pool, 'SELECT total FROM pesanan WHERE id = $1', [p.id])).total, 265_000);
});
test('catatan-kejadian: siapa, apa, dari berapa ke berapa', async () => {
  const hari = await hariIni();
  await toko.aturJadwal(hari, { batas: 25, libur: false });
  await minta(penjual, 'PATCH', `/penjual/produk/${toko.kue.nastar}`, { harga: 88_000 });
  const c = await satu(toko.pool, "SELECT * FROM catatan_kejadian WHERE tindakan = 'atur_jadwal' ORDER BY id DESC LIMIT 1");
  assert.deepEqual([c.pelaku_id, c.sasaran, c.rincian.dari.batas, c.rincian.ke.batas], [penjual.id, `jadwal:${hari}`, 20, 25]);
  const h = await satu(toko.pool, 'SELECT pelaku_id, rincian::text AS rincian FROM catatan_kejadian WHERE sasaran = $1 ORDER BY id DESC LIMIT 1', [`produk:${toko.kue.nastar}`]);
  assert.equal(h.pelaku_id, penjual.id);
  assert.match(h.rincian, /85000[\s\S]*88000|88000[\s\S]*85000/);
  assert.ok(await hitung(toko, 'catatan_kejadian', `tindakan = 'masuk' AND pelaku_id = ${penjual.id}`) > 0);
});
test('sebagian paket-dicek: semua versi dikunci', () => {
  const paket = JSON.parse(baca('../package.json'));
  for (const [nama, versi] of Object.entries(paket.dependencies)) assert.match(versi, /^\d+\.\d+\.\d+$/, nama);
  const kunci = JSON.parse(baca('../package-lock.json'));
  assert.deepEqual(kunci.packages[''].dependencies, paket.dependencies);
  for (const [nama, p] of Object.entries(kunci.packages)) if (nama) assert.ok(p.integrity, nama);
});
test('sebagian https-dan-header: situs lain ditolak dan semua jawaban membawa pengaman', async () => {
  const ani = await orang('Ani');
  const isi = toko.isiPesanan(await hariIni());
  assert.equal((await minta(ani, 'POST', '/pesanan', isi, { kepala: { origin: 'https://jahat.contoh.test' } })).status, 403);
  assert.equal((await minta(ani, 'POST', '/pesanan', isi, { kepala: { origin: 'https://toko.contoh.test' } })).status, 201);
  assert.equal((await minta(ani, 'POST', '/pesanan', null, { mentah: JSON.stringify(isi), kepala: { 'content-type': 'text/plain' } })).status, 415);
  for (const j of [await minta(null, 'GET', '/produk'), await minta(null, 'GET', '/entah'), await minta(null, 'GET', '/pesanan')]) {
    for (const k of ['strict-transport-security', 'content-security-policy', 'x-frame-options', 'x-content-type-options']) assert.ok(j.kepala.get(k), k);
    assert.equal(j.kepala.get('access-control-allow-origin'), null);
  }
});
test('pesan-error-netral: rincian hanya ada di log, dicari dengan nomornya', async () => {
  await toko.pool.query('ALTER TABLE tarif_ongkir RENAME TO sementara');
  const j = await minta(null, 'GET', '/ongkir');
  await toko.pool.query('ALTER TABLE sementara RENAME TO tarif_ongkir');
  assert.equal(j.status, 500);
  assert.deepEqual(Object.keys(j.isi).sort(), ['kode', 'nomor_kejadian', 'pesan']);
  assert.doesNotMatch(j.badan.toString(), /tarif|relation|\.mjs|node/i);
  assert.match(toko.log.find((l) => l.nomor === j.isi.nomor_kejadian).galat.message, /tarif_ongkir/);
  assert.equal(toko.log.length, 1);
});
