// Memakai toko seperti orang: lewat halaman asli di browser Chrome, bukan lewat pintu backend.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test, { after } from 'node:test';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { HALAMAN, cariHalaman } from '../sumber/halaman.mjs';
import { JUMAT, KAMIS, MINGGU, PASSWORD, SABTU, hitung, tokoUntukTes } from './bantuan.mjs';

// Chrome yang sudah ada di komputer. Tidak ada browser yang diunduh. CHROME bisa diisi letaknya sendiri.
const tempat = [process.env.CHROME, '/opt/pw-browsers/chromium'].find((t) => t && existsSync(t));
const browser = await chromium.launch(tempat ? { executablePath: tempat } : { channel: 'chrome' }).catch(() => null);
const tanpa = browser ? false : 'Chrome tidak ditemukan di komputer ini';
after(() => browser?.close());
const uji = (nama, kerja) => test(nama, { skip: tanpa }, kerja);

const pagi = '2026-12-24T03:00:00Z';
const toko = await tokoUntukTes({ mulai: pagi, layar: true });
const rancangan = (nama) => readFileSync(new URL(`../../rancangan/${nama}`, import.meta.url), 'utf8');
const HP = { width: 390, height: 844 };
const semuaGalat = [];

// Satu HP: browser dengan simpanannya sendiri. Jam HP dibuat sama dengan jam toko, kecuali disebut lain.
async function hp(t, { orang, ukuran = HP, jam = toko.app.jam(), zona = 'Asia/Jakarta' } = {}) {
  const konteks = await browser.newContext({ viewport: ukuran, isMobile: ukuran.width < 600, hasTouch: ukuran.width < 600, locale: 'id-ID', timezoneId: zona });
  t.after(() => konteks.close());
  await konteks.clock.setFixedTime(jam);
  if (orang) {
    const [name, value] = orang.kuki.split('=');
    await konteks.addCookies([{ name, value, url: toko.alamat }]);
  }
  const p = await konteks.newPage();
  p.setDefaultTimeout(5000);
  p.on('pageerror', (g) => semuaGalat.push(g.message));
  p.on('console', (m) => { if (/Content Security Policy|Refused/.test(m.text())) semuaGalat.push(m.text()); });
  return Object.assign(p, {
    ke: (alamat) => p.goto(toko.alamat + alamat),
    lihat: (teks) => p.getByText(teks).first().waitFor(),
    tekan: (nama) => p.getByRole('button', { name: nama, exact: true }).first().click(),
    tautan: (nama) => p.getByRole('link', { name: nama }).first().click(),
  });
}
const pembeli = (nama = 'Ani') => toko.orangBaru({ nama });
const pilih = (p, tanggal) => p.locator(`.tanggal[data-tanggal="${tanggal}"]`).click();
async function isiKeranjang(p, { tanggal = SABTU, kue = 'Kue Ulang Tahun Cokelat', alamat = true } = {}) {
  await p.ke('/');
  await pilih(p, tanggal);
  await p.tekan(`Tambah ${kue} ke keranjang`);
  await p.tautan('Lihat keranjang');
  await p.getByRole('heading', { name: 'Dikirim ke mana?' }).waitFor();
  if (!alamat) return;
  await p.getByLabel('Kota').selectOption('Bandung');
  await p.getByLabel('Nama penerima').fill('Ani');
  await p.getByLabel('Nomor telepon').fill('0800-000-000');
  await p.getByLabel('Alamat lengkap').fill('Jalan Contoh 1');
}
const pesananMilik = (o) => hitung(toko, 'pesanan', `pembeli_id = ${o.id}`);

uji('belanja sampai lunas: tamu memilih kue, mendaftar, memesan, dan membayar', async (t) => {
  const p = await hp(t);
  await isiKeranjang(p);
  await p.getByLabel('Permintaan khusus').fill('Selamat ulang tahun, Dina');
  await p.tekan('Masuk untuk memesan');
  await p.tautan('Belum punya akun');
  await p.getByLabel('Nama').fill('Ani');
  await p.getByLabel('Email').fill('ani-layar@contoh.test');
  await p.getByLabel('Password').fill(PASSWORD);
  await p.tekan('Daftar');
  // Kembali ke keranjang, dan tidak ada tulisan yang hilang.
  await p.waitForURL('**/keranjang');
  assert.equal(await p.getByLabel('Permintaan khusus').inputValue(), 'Selamat ulang tahun, Dina');
  assert.equal(await p.getByLabel('Alamat lengkap').inputValue(), 'Jalan Contoh 1');
  assert.match(await p.locator('.rincian').innerText(), /Rp15\.000[\s\S]*Rp265\.000/);
  await p.tekan('Pesan');
  await p.lihat('Menunggu bayar');
  await p.tekan('Bayar');
  await p.getByRole('heading', { name: 'Bayar Rp265.000' }).waitFor();
  await p.tekan('Bayar');
  await p.lihat('Lunas');
  assert.equal(await toko.terisi(SABTU), 1);
  await p.ke('/keranjang');
  await p.lihat('Keranjang masih kosong');
  const simpanan = await p.evaluate(() => JSON.stringify({ ...localStorage }));
  assert.doesNotMatch(simpanan, new RegExp(`${PASSWORD}|Jalan Contoh|0800|contoh\\.test`));
});

uji('NFR-5 negatif: tanggal penuh dan libur bertanda jelas dan tidak bisa ditekan', async (t) => {
  await toko.pool.query('INSERT INTO jadwal (tanggal, batas, terisi, libur) VALUES ($1, 20, 20, false), ($2, 20, 0, true)', ['2026-12-30', '2026-12-31']);
  const p = await hp(t);
  await p.ke('/');
  for (const [tanggal, tulisan] of [['2026-12-30', 'Penuh'], ['2026-12-31', 'Libur']]) {
    const b = p.locator(`.tanggal[data-tanggal="${tanggal}"]`);
    await b.waitFor();
    assert.match(await b.innerText(), new RegExp(tulisan));
    assert.equal(await b.isDisabled(), true);
  }
});
uji('FR-4 negatif: 201 huruf ditolak, kolomnya ditandai, dan tulisannya masih ada', async (t) => {
  const ani = await pembeli();
  const p = await hp(t, { orang: ani });
  await isiKeranjang(p);
  const kolom = p.getByLabel('Permintaan khusus');
  const tulisan = 'a'.repeat(201);
  await kolom.fill(tulisan);
  await p.tekan('Pesan');
  await p.lihat('Paling panjang 200 huruf. Tulisan Anda 201 huruf.');
  assert.equal(await kolom.getAttribute('aria-invalid'), 'true');
  await p.reload();
  assert.equal(await kolom.inputValue(), tulisan);
  assert.equal(await pesananMilik(ani), 0);
});
uji('FR-5 negatif: tanpa alamat, kolomnya ditandai dan isian lain tidak hilang', async (t) => {
  const ani = await pembeli();
  const p = await hp(t, { orang: ani });
  await isiKeranjang(p);
  await p.getByLabel('Alamat lengkap').fill('');
  await p.tekan('Pesan');
  await p.lihat('Belum diisi');
  assert.equal(await p.getByLabel('Alamat lengkap').getAttribute('aria-invalid'), 'true');
  assert.equal(await p.getByLabel('Nomor telepon').inputValue(), '0800-000-000');
  assert.equal(await pesananMilik(ani), 0);
});
uji('kolom yang hanya bisa dinilai backend juga ditandai di layar', async (t) => {
  const p = await hp(t, { orang: await pembeli() });
  await isiKeranjang(p);
  await p.getByLabel('Nomor telepon').fill('123');
  await p.tekan('Pesan');
  await p.lihat('Telepon paling sedikit 8 huruf');
  assert.equal(await p.getByLabel('Nomor telepon').getAttribute('aria-invalid'), 'true');
});
uji('FR-9 batas: belum pernah memesan, ada tombol Lihat kue', async (t) => {
  const p = await hp(t, { orang: await pembeli() });
  await p.ke('/pesanan-saya');
  await p.lihat('Belum ada pesanan');
  await p.tautan('Lihat kue');
  await p.getByRole('heading', { name: 'Mau dikirim kapan?' }).waitFor();
});
uji('FR-10 batas: tautan yang sudah dipakai ditolak, dan ada tombol Kirim lagi', async (t) => {
  const ani = await pembeli();
  const p = await hp(t);
  await p.ke('/lupa-password');
  await p.getByLabel('Email').fill(ani.email);
  await p.tekan('Kirim tautan');
  await p.lihat('tautannya sudah kami kirim');
  await toko.kerjakan();
  const tautan = new URL(toko.kotakSurat.findLast((s) => s.kepada === ani.email).isi.match(/http\S+/)[0]);
  const pakai = async (password) => {
    await p.ke('/');
    await p.ke(tautan.pathname + tautan.hash);
    await p.getByLabel('Password baru').fill(password);
    await p.tekan('Simpan password');
  };
  await pakai('password-yang-baru');
  await p.getByRole('heading', { name: 'Password sudah diganti' }).waitFor();
  await pakai('password-lain-lagi');
  await p.lihat('Tautan sudah tidak berlaku');
  await p.tautan('Kirim lagi');
  await p.getByRole('heading', { name: 'Lupa password' }).waitFor();
});
uji('NFR-2 batas: keluar di satu tab, tab lama diminta masuk lagi saat dimuat ulang', async (t) => {
  const ani = await pembeli();
  const pesanan = await toko.pesan(ani, SABTU);
  const p = await hp(t, { orang: ani });
  await p.ke(`/pesanan-saya/${pesanan.id}`);
  await p.lihat('Jalan Contoh 1');
  const lain = await p.context().newPage();
  await lain.goto(`${toko.alamat}/akun-saya`);
  await lain.getByRole('button', { name: 'Keluar' }).click();
  await lain.waitForURL(`${toko.alamat}/`);
  await p.reload();
  await p.getByRole('heading', { name: 'Masuk' }).waitFor();
  assert.equal(await p.getByText('Jalan Contoh 1').count(), 0);
});
uji('waktu masuk habis: masuk lagi, lalu kembali ke pesanan yang tadi', async (t) => {
  const ani = await pembeli();
  const pesanan = await toko.pesan(ani, SABTU);
  const p = await hp(t);
  await p.ke(`/pesanan-saya/${pesanan.id}`);
  await p.getByLabel('Email').fill(ani.email);
  await p.getByLabel('Password').fill(PASSWORD);
  await p.tekan('Masuk');
  await p.waitForURL(`**/pesanan-saya/${pesanan.id}`);
  await p.lihat('Jalan Contoh 1');
});
uji('tautan masuk tidak bisa dipakai untuk membawa pembeli ke situs lain', async (t) => {
  for (const tujuan of ['https://jahat.contoh.test/', '//jahat.contoh.test', '/\\jahat.contoh.test', 'javascript:alert(1)', '/%09/jahat.contoh.test']) {
    const ani = await pembeli();
    const p = await hp(t);
    await p.ke(`/masuk?kembali=${encodeURIComponent(decodeURIComponent(tujuan))}`);
    await p.getByLabel('Email').fill(ani.email);
    await p.getByLabel('Password').fill(PASSWORD);
    await p.tekan('Masuk');
    await p.getByRole('link', { name: 'Akun' }).waitFor();
    assert.equal(new URL(p.url()).origin, toko.alamat, tujuan);
  }
});
uji('pesanan orang lain: Budi hanya melihat bahwa pesanannya tidak ditemukan', async (t) => {
  const pesanan = await toko.pesan(await pembeli(), SABTU);
  const p = await hp(t, { orang: await pembeli('Budi') });
  await p.ke(`/pesanan-saya/${pesanan.id}`);
  await p.lihat('Pesanan tidak ditemukan');
  assert.equal(await p.getByText('Jalan Contoh').count(), 0);
});

uji('internet putus setelah menekan Pesan: ditekan lagi, tetap satu pesanan', async (t) => {
  const ani = await pembeli();
  const p = await hp(t, { orang: ani });
  await isiKeranjang(p);
  let putus = true;
  await p.route('**/pesanan', async (r) => {
    if (r.request().method() !== 'POST' || !putus) return r.fallback();
    putus = false;
    await r.fetch(); // Sampai ke toko, tetapi jawabannya hilang di jalan.
    return r.abort();
  });
  await p.tekan('Pesan');
  await p.lihat('Tidak tersambung ke toko');
  await p.reload();
  await p.tekan('Pesan');
  await p.lihat('Menunggu bayar');
  assert.equal(await pesananMilik(ani), 1);
});
uji('harga berubah saat keranjang terbuka: harga lama dan baru terlihat, lalu disetujui', async (t) => {
  const ani = await pembeli();
  const p = await hp(t, { orang: ani });
  await isiKeranjang(p, { kue: 'Nastar 1 toples' });
  const ubah = (harga) => toko.pool.query('UPDATE produk SET harga = $2 WHERE id = $1', [toko.kue.nastar, harga]);
  await ubah(90_000);
  await p.tekan('Pesan');
  const tanya = p.getByRole('dialog');
  await tanya.waitFor();
  assert.match(await tanya.innerText(), /Rp100\.000[\s\S]*Rp105\.000/);
  assert.equal(await pesananMilik(ani), 0);
  await tanya.getByRole('button', { name: 'Kembali' }).click();
  await p.lihat('Harga Nastar 1 toples berubah dari Rp85.000 menjadi Rp90.000.');
  await ubah(95_000);
  await p.tekan('Pesan');
  await p.tekan('Setuju, pesan');
  await p.lihat('Menunggu bayar');
  await p.lihat('Rp110.000');
  await ubah(85_000);
});
uji('tanggal penuh saat membayar: tanggal terdekat ditawarkan, dan sekali tekan sudah pindah', async (t) => {
  const hari = '2027-01-04';
  const ani = await pembeli();
  const p = await hp(t, { orang: ani });
  await isiKeranjang(p, { tanggal: hari });
  await p.tekan('Pesan');
  await p.lihat('Menunggu bayar');
  await toko.pool.query('UPDATE jadwal SET terisi = batas WHERE tanggal = $1', [hari]);
  await p.tekan('Bayar');
  await p.lihat('sudah penuh. Pilih tanggal lain');
  await p.tekan('Jumat, 25 Desember');
  await p.lihat('Tanggalnya sudah diganti menjadi Jumat, 25 Desember.');
  await p.getByRole('heading', { name: 'Jumat, 25 Desember', level: 1 }).waitFor();
});
uji('tanggal penuh saat keranjang terbuka: layar tidak bilang berhasil', async (t) => {
  const hari = '2027-01-05';
  const ani = await pembeli();
  const p = await hp(t, { orang: ani });
  await isiKeranjang(p, { tanggal: hari });
  await toko.pool.query('INSERT INTO jadwal (tanggal, batas, terisi) VALUES ($1, 20, 20)', [hari]);
  await p.tekan('Pesan');
  await p.lihat('sudah penuh. Pilih tanggal lain');
  await p.tekan('Minggu, 27 Desember');
  await p.tekan('Pesan');
  await p.lihat('Menunggu bayar');
  assert.equal(await pesananMilik(ani), 1);
});
uji('layar jujur: tombol mati selama menunggu, dan batal baru tertulis setelah backend menjawab', async (t) => {
  const ani = await pembeli();
  const pesanan = await toko.pesan(ani, SABTU);
  const p = await hp(t, { orang: ani });
  let lepas;
  const tahan = new Promise((r) => { lepas = r; });
  await p.route('**/batal', async (r) => { await tahan; await r.fallback(); });
  await p.ke(`/pesanan-saya/${pesanan.id}`);
  await p.tekan('Batalkan');
  await p.tekan('Batalkan pesanan');
  const tunggu = p.getByRole('button', { name: 'Membatalkan...' });
  await tunggu.waitFor();
  assert.equal(await tunggu.isDisabled(), true);
  assert.equal(await p.locator('.status').innerText(), 'Menunggu bayar');
  lepas();
  await p.locator('.status.batal').waitFor();
  assert.equal(await toko.status(pesanan.id), 'batal');
});
uji('lunas di HP lain: layar lama ditolak dan pesanannya tidak batal', async (t) => {
  const ani = await pembeli();
  const pesanan = await toko.pesan(ani, SABTU);
  const p = await hp(t, { orang: ani });
  await p.ke(`/pesanan-saya/${pesanan.id}`);
  await p.lihat('Menunggu bayar');
  await toko.lunasi(ani, pesanan.id);
  await p.tekan('Batalkan');
  await p.tekan('Batalkan pesanan');
  await p.lihat('Pesanan sudah lunas');
  assert.equal(await p.locator('.status.batal').count(), 0);
  assert.equal(await toko.status(pesanan.id), 'lunas');
});
uji('kabar pembayaran terlambat: halaman berubah sendiri tanpa dimuat ulang', async (t) => {
  const ani = await pembeli();
  const pesanan = await toko.pesan(ani, SABTU);
  await toko.bayar(ani, pesanan.id);
  const p = await hp(t, { orang: ani });
  await p.ke(`/pesanan-saya/${pesanan.id}`);
  await p.lihat('Pembayaran diproses');
  await toko.layanan.selesaikan(await toko.kunciBayar(pesanan.id), 'berhasil');
  await p.lihat('Pembayaran sudah kami terima');
});

uji('isian-dicek: potongan kode tampil sebagai tulisan di halaman penjual', async (t) => {
  const kode = '<img src=x onerror="document.title=\'KENA\'"><script>document.title="KENA"</script>';
  await toko.pesan(await pembeli(), JUMAT, { nama_penerima: kode, isi: [{ produk_id: toko.kue.cokelat, jumlah: 1, permintaan_khusus: kode }] });
  const p = await hp(t, { orang: toko.penjual });
  await p.ke('/atur/pesanan');
  await p.getByText(kode, { exact: true }).first().waitFor();
  assert.doesNotMatch(await p.title(), /KENA/);
  assert.equal(await p.locator('main img[src="x"]').count(), 0);
});
uji('penjual: menandai dikirim, melihat yang harus dibuat, mengatur hari libur', async (t) => {
  const hari = '2027-01-11';
  const pesanan = await toko.pesanLunas(await pembeli(), hari, { isi: [{ produk_id: toko.kue.brownies, jumlah: 2, permintaan_khusus: 'Tanpa kacang' }] });
  const p = await hp(t, { orang: toko.penjual });
  await p.ke(`/atur/yang-dibuat?tanggal=${hari}`);
  await p.lihat('Tanpa kacang');
  assert.match(await p.locator('.harus-dibuat').innerText(), /2\s+Brownies Panggang/);

  await p.ke('/atur/jadwal?bulan=2027-01');
  await p.locator(`[data-tanggal="${hari}"]`).click();
  await p.getByLabel('Batas pesanan').fill('0');
  await p.tekan('Simpan');
  await p.lihat('Sudah ada 1 pesanan');
  assert.equal(await p.getByLabel('Batas pesanan').inputValue(), '20');
  await p.getByLabel('Hari libur').check();
  await p.tekan('Simpan');
  await p.tekan('Jadikan libur');
  await p.lihat('Tersimpan.');
  assert.match(await p.locator(`[data-tanggal="${hari}"]`).innerText(), /Libur/);

  await p.ke('/atur/pesanan');
  const kotak = p.locator(`[data-pesanan="${pesanan.id}"]`);
  await kotak.getByRole('button', { name: 'Tandai dikirim' }).click();
  await kotak.locator('.status.dikirim').waitFor();
});
uji('penjual: menambah kue dengan foto, mengubah harga, dan menyembunyikan', async (t) => {
  const p = await hp(t, { orang: toko.penjual, ukuran: { width: 1280, height: 800 } });
  await p.ke('/atur/kue');
  await p.tekan('Tambah kue');
  await p.getByLabel('Nama kue').fill('Kue Uji');
  await p.getByLabel('Harga').fill('0');
  await p.getByLabel('Kategori').fill('Uji');
  await p.tekan('Simpan');
  await p.lihat('Harga harus angka bulat dari 1');
  await p.getByLabel('Harga').fill('12000');
  await p.getByLabel('Foto').setInputFiles({ name: 'kue.png', mimeType: 'image/png', buffer: await sharp({ create: { width: 900, height: 900, channels: 3, background: '#d9942f' } }).png().toBuffer() });
  await p.tekan('Simpan');
  const baris = p.locator('[data-kue]').filter({ hasText: 'Kue Uji' });
  await baris.locator('img').waitFor();
  await baris.getByRole('button', { name: 'Ubah' }).click();
  await p.getByLabel('Harga').fill('13000');
  await p.tekan('Simpan');
  await baris.getByText('Rp13.000').waitFor();
  const tamu = await hp(t);
  await tamu.ke('/?kategori=Uji');
  await tamu.lihat('Kue Uji');
  await baris.getByRole('button', { name: 'Sembunyikan' }).click();
  await baris.getByText('Disembunyikan dari toko').waitFor();
  await tamu.ke('/?cari=Kue+Uji');
  await tamu.lihat('Tidak ada kue bernama "Kue Uji"');
});
uji('pembeli yang membuka halaman penjual hanya melihat penolakan', async (t) => {
  const p = await hp(t, { orang: await pembeli('Budi') });
  for (const alamat of ['/atur/pesanan', '/atur/yang-dibuat', '/atur/jadwal', '/atur/kue']) {
    await p.ke(alamat);
    await p.lihat('Bagian ini hanya untuk penjual');
  }
});
uji('hapus akun: password salah dijelaskan, yang benar mengeluarkan pembeli', async (t) => {
  const ani = await pembeli();
  const p = await hp(t, { orang: ani });
  await p.ke('/akun-saya');
  await p.tekan('Hapus akun');
  const tanya = p.getByRole('dialog');
  await tanya.getByLabel('Password').fill('password-yang-salah');
  await tanya.getByRole('button', { name: 'Hapus akun' }).click();
  await tanya.getByText('Password salah').waitFor();
  await tanya.getByLabel('Password').fill(PASSWORD);
  await tanya.getByRole('button', { name: 'Hapus akun' }).click();
  await p.getByRole('link', { name: 'Masuk' }).waitFor();
  assert.equal(await hitung(toko, 'pengguna', `id = ${ani.id} AND nama = 'Akun dihapus'`), 1);
});

uji('daftar kue gagal dibuka: ada penjelasan dan tombol Coba lagi', async (t) => {
  const p = await hp(t);
  let rusak = true;
  await p.route('**/produk?*', (r) => (rusak ? r.abort() : r.fallback()));
  await p.ke('/');
  await p.lihat('Daftar kue belum bisa dibuka');
  rusak = false;
  await p.tekan('Coba lagi');
  await p.getByRole('heading', { name: 'Brownies Panggang' }).waitFor();
});
uji('tombol kembali di browser membuka halaman sebelumnya', async (t) => {
  const p = await hp(t);
  await isiKeranjang(p, { alamat: false });
  await p.goBack();
  await p.getByRole('heading', { name: 'Mau dikirim kapan?' }).waitFor();
  await p.goForward();
  await p.getByRole('heading', { name: 'Dikirim ke mana?' }).waitFor();
});
uji('jam HP dan zona waktu pembeli tidak menggeser tanggal', async (t) => {
  const p = await hp(t, { zona: 'Pacific/Honolulu', jam: new Date('2026-12-20T03:00:00Z') });
  await p.ke('/');
  await p.locator('.tanggal').first().waitFor();
  assert.equal(await p.locator('.tanggal').first().getAttribute('data-tanggal'), JUMAT);
  assert.match(await p.locator('.tanggal').first().innerText(), /Jum\s+25/);
  const pesanan = await toko.pesan(await pembeli(), MINGGU);
  assert.equal(pesanan.untuk_tanggal > KAMIS, true);
});

// Kontras seperti yang benar-benar tampil: warna tulisan dibandingkan dengan semua lapisan di belakangnya.
// Tombol mati yang dipudarkan tidak dihitung, tetapi tombol yang sedang menunggu tetap dihitung.
const sulitDibaca = (p) => p.evaluate(() => {
  const angka = (c) => { const [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number); return [r, g, b, a]; };
  const campur = ([r, g, b, a], bawah) => [r, g, b].map((x, i) => x * a + bawah[i] * (1 - a));
  const terang = (c) => { const [r, g, b] = c.map((x) => { const v = x / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const hasil = new Set();
  const jalan = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (jalan.nextNode()) {
    const e = jalan.currentNode.parentElement;
    if (!jalan.currentNode.data.trim() || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('noscript, .lompat, option')) continue;
    const mati = e.closest(':disabled:not([aria-busy])');
    if (mati && getComputedStyle(mati).opacity !== '1') continue;
    const lapisan = [];
    let pudar = 1;
    for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); lapisan.unshift(angka(s.backgroundColor)); pudar *= Number(s.opacity); }
    const latar = lapisan.reduce((bawah, w) => campur(w, bawah), [255, 255, 255]);
    const s = getComputedStyle(e);
    const [r, g, b, a] = angka(s.color);
    const [x, y] = [terang(campur([r, g, b, a * pudar], latar)), terang(latar)].sort((m, n) => n - m);
    const nilai = (x + 0.05) / (y + 0.05);
    const besar = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700);
    if (nilai < (besar ? 3 : 4.5)) hasil.add(`"${jalan.currentNode.data.trim().slice(0, 30)}" kontrasnya ${nilai.toFixed(2)}`);
  }
  return [...hasil];
});

uji('lembar komponen: isinya sama dengan rancangan, mudah dibaca, dan muat di HP', async (t) => {
  const p = await hp(t, { ukuran: { width: 320, height: 800 } });
  await p.ke('/layar/komponen.html');
  await p.locator('[data-komponen]').first().waitFor();
  const lembar = await p.evaluate(() => [...document.querySelectorAll('[data-komponen]')].map((k) => [k.dataset.komponen, ...[...k.querySelectorAll('[data-keadaan]')].map((x) => x.dataset.keadaan)]));
  const tabel = rancangan('design-system.md').split('| Komponen |')[1].split('\n').slice(2).filter((b) => b.startsWith('|')).map((b) => { const [, nama, , keadaan] = b.split('|').map((x) => x.trim()); return [nama, ...keadaan.split(', ')]; });
  assert.deepEqual(lembar, tabel);
  assert.deepEqual(await sulitDibaca(p), []);
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'melebar');
  await p.tekan('Buka contohnya');
  await p.lihat('Batalkan pesanan ini?');
  assert.deepEqual(await sulitDibaca(p), []);
});
uji('ditekan, fokus, menunggu, dan mati terlihat berbeda dari biasa', async (t) => {
  const p = await hp(t);
  await p.ke('/layar/komponen.html');
  await p.locator('[data-komponen]').first().waitFor();
  const sama = await p.evaluate(() => [...document.querySelectorAll('[data-komponen]')].flatMap((k) => {
    const rupa = (keadaan) => {
      const e = k.querySelector(`[data-keadaan="${keadaan}"] :is(button, input)`);
      if (!e) return null;
      const s = getComputedStyle(e);
      return [s.backgroundColor, s.color, s.borderColor, s.opacity, s.outlineStyle, s.outlineWidth].join();
    };
    const biasa = rupa('biasa') ?? rupa('kosong');
    return ['ditekan', 'fokus', 'menunggu', 'mati', 'dipilih', 'penuh', 'libur', 'salah'].filter((n) => rupa(n) && rupa(n) === biasa).map((n) => `${k.dataset.komponen}: ${n}`);
  }));
  assert.deepEqual(sama, []);
  // Yang ditekan jari sungguhan juga berubah, bukan hanya gambarnya di lembar.
  const tombolnya = p.locator('[data-komponen="Tombol utama"] [data-keadaan="biasa"] button');
  const warna = () => tombolnya.evaluate((e) => getComputedStyle(e).backgroundColor);
  const sebelum = await warna();
  await tombolnya.scrollIntoViewIfNeeded();
  const k = await tombolnya.boundingBox();
  await p.mouse.move(k.x + 9, k.y + 9);
  await p.mouse.down();
  await p.waitForFunction(([e, w]) => getComputedStyle(e).backgroundColor !== w, [await tombolnya.elementHandle(), sebelum]);
  await p.mouse.up();
});
test('warna di ikon dan bilah browser sama dengan warna toko, dan lembar komponen tertutup di toko sungguhan', () => {
  const utama = JSON.parse(rancangan('tokens.json')).color.utama.$value;
  const layar = (nama) => readFileSync(new URL(`../../layar/${nama}`, import.meta.url), 'utf8');
  assert.deepEqual(new Set(layar('ikon.svg').match(/#[0-9a-f]{6}/g)), new Set([utama]));
  assert.match(layar('index.html'), new RegExp(`theme-color" content="${utama}"`));
  for (const nama of ['komponen.html', 'komponen.js', 'komponen.css']) {
    const minta = { method: 'GET', url: `/layar/${nama}`, headers: {} };
    assert.equal(cariHalaman(minta), null);
    assert.equal(cariHalaman(minta, { latihan: true }).status, 200);
  }
});

uji('semua halaman muat di HP kecil, HP biasa, dan laptop, dengan tombol yang cukup besar', async (t) => {
  const ani = await pembeli('Anindita Putri Kusumawardhani');
  const pesanan = await toko.pesan(ani, SABTU, { alamat: `Jalan ${'Panjang'.repeat(30)}` });
  const alamat = (o) => HALAMAN.filter((h) => h.startsWith('/atur') === (o === toko.penjual)).map((h) => h.replace('{id}', pesanan.id));
  await Promise.all([320, 360, 390, 1280].flatMap((lebar) => [ani, toko.penjual].map(async (o) => {
    const p = await hp(t, { orang: o, ukuran: { width: lebar, height: 800 } });
    if (o === ani) await isiKeranjang(p, { alamat: false });
    for (const a of alamat(o)) {
      await p.ke(a);
      await p.locator('main h1').waitFor();
      await p.waitForFunction(() => !document.querySelector('[aria-busy]'));
      const masalah = await p.evaluate(() => {
        const daftar = [];
        if (document.documentElement.scrollWidth > innerWidth) daftar.push(`melebar ${document.documentElement.scrollWidth}`);
        const menu = [...document.querySelectorAll('#kepala nav:not(.menu-penjual) a')].at(-1)?.getBoundingClientRect();
        if (menu?.right > document.querySelector('main').getBoundingClientRect().right - 8) daftar.push(`menu atas sampai tepi layar ${menu.right}`);
        if (document.querySelectorAll('h1').length !== 1) daftar.push('judul utama tidak satu');
        if (document.body.innerText.includes('[object')) daftar.push('ada [object');
        for (const e of document.querySelectorAll('button, .tombol, nav a, input:not([type=checkbox]), select, textarea')) {
          const k = e.getBoundingClientRect();
          if (k.height && k.height < 44) daftar.push(`${e.textContent || e.name} tingginya ${k.height}`);
        }
        for (const e of document.querySelectorAll('input, select, textarea')) if (!e.labels?.length && !e.getAttribute('aria-label')) daftar.push(`${e.name} tanpa nama`);
        return daftar;
      });
      if (lebar === 390) masalah.push(...await sulitDibaca(p));
      assert.deepEqual(masalah, [], `${a} di lebar ${lebar}`);
    }
  })));
});

test('halaman: alamat di kode sama dengan rancangan/frontend.md, dan file lain tidak terbuka', async () => {
  const rancangan = [...readFileSync(new URL('../../rancangan/frontend.md', import.meta.url), 'utf8').matchAll(/^\| `(\/[^`]*)` \|/gm)].map((m) => m[1]);
  assert.deepEqual([...HALAMAN].sort(), rancangan.sort());
  const { minta } = toko;
  for (const a of ['/layar/../backend/package.json', '/layar/%2e%2e/schema.sql', '/layar/entah.js', '/atur', '/keranjang/1', '//', '/pesanan-saya/1/2']) assert.equal((await minta(null, 'GET', a)).status, 404, a);
  const satu = await minta(null, 'GET', '/');
  assert.match(satu.kepala.get('content-security-policy'), /script-src 'self';/);
  assert.equal((await minta(null, 'GET', '/', undefined, { kepala: { 'if-none-match': satu.kepala.get('etag') } })).status, 304);
});

// HP tiruan: internet 9 Mbps dengan jeda 165 ms, dan prosesor yang dibuat empat kali lebih lambat.
async function lamaMembuka(t) {
  const p = await hp(t);
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 165, downloadThroughput: (9e6 / 8), uploadThroughput: (1.5e6 / 8) });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const awal = process.hrtime.bigint();
  await p.ke('/');
  await p.locator('.kartu h3').first().waitFor();
  const daftar = Number(process.hrtime.bigint() - awal) / 1e6;
  await p.waitForFunction(() => { const f = [...document.querySelectorAll('.kartu img')].filter((g) => g.getBoundingClientRect().top < innerHeight); return f.length && f.every((g) => g.complete && g.naturalWidth); });
  const denganFoto = Number(process.hrtime.bigint() - awal) / 1e6;
  t.diagnostic(`daftar ${Math.round(daftar)} ms, dengan foto ${Math.round(denganFoto)} ms`);
  return { p, daftar, denganFoto };
}
async function isiRak(jumlah, denganFoto) {
  await toko.pool.query('UPDATE produk SET dihapus_pada = now()');
  await mkdir(toko.app.folderFoto, { recursive: true });
  // Foto berbintik lebih berat daripada foto biasa, jadi hasilnya tidak tampak lebih cepat dari kenyataan.
  const foto = await sharp({ create: { width: 800, height: 800, channels: 3, noise: { type: 'gaussian', mean: 150, sigma: 40 }, background: '#fff' } }).blur(0.8).webp({ quality: 75 }).toBuffer();
  assert.ok(foto.length > 60_000);
  for (let i = 0; i < jumlah; i += 1) {
    const nama = `00000000-0000-4000-8000-${String(i).padStart(12, '0')}.webp`;
    if (i >= jumlah - denganFoto) await writeFile(join(toko.app.folderFoto, nama), foto);
  }
  await toko.pool.query("INSERT INTO produk (nama, harga, foto_url) SELECT 'Kue ' || n, 50000, '/foto/00000000-0000-4000-8000-' || lpad(n::text, 12, '0') || '.webp' FROM generate_series(0, $1::int - 1) n", [jumlah]);
}
uji('sebagian NFR-1 positif: 20 kue tampil dalam 3 detik di HP tiruan dengan 4G', async (t) => {
  await isiRak(20, 20);
  const { p, denganFoto } = await lamaMembuka(t);
  assert.equal(await p.locator('.kartu').count(), 20);
  assert.ok(denganFoto < 3000, `${denganFoto} ms`);
});
uji('NFR-1 negatif: satu foto gagal, kue lain tetap tampil dengan kotak polos di tempatnya', async (t) => {
  const p = await hp(t);
  await p.route('**/foto/*0019.webp', (r) => r.abort());
  await p.ke('/');
  await p.waitForFunction(() => document.querySelectorAll('.kartu').length === 20 && [...document.querySelectorAll('.kartu img')].slice(0, 3).every((g) => g.complete && g.naturalWidth) && !document.querySelector('.kartu').querySelector('img'));
  const [gagal, baik] = await Promise.all([0, 1].map((n) => p.locator('.kartu .foto').nth(n).boundingBox()));
  assert.equal(Math.round(gagal.height), Math.round(baik.height));
  assert.equal(await p.locator('.kartu').first().getByRole('button').count(), 1);
});
uji('sebagian NFR-1 batas: dari 5.000 kue, 24 pertama tampil dalam 3 detik di HP tiruan', async (t) => {
  await isiRak(5000, 48);
  const { p, denganFoto } = await lamaMembuka(t);
  assert.equal(await p.locator('.kartu').count(), 24);
  assert.ok(denganFoto < 3000, `${denganFoto} ms`);
  await p.tekan('Muat lagi');
  await p.locator('.kartu').nth(47).waitFor();
});
test('tidak ada galat atau aturan keamanan halaman yang dilanggar selama semua tes di atas', () => assert.deepEqual(semuaGalat, []));
