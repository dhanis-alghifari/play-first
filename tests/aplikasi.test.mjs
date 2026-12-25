// Tes jalan utama untuk aplikasi yang bukan toko: kejadiannya dari cerita pengguna, dan rancangannya ikut diperiksa.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JENIS_APLIKASI, KEJADIAN_UMUM, POLA_KHAS } from '../skills/play-first/scripts/model.mjs';
import { APLIKASI } from './bantuan/aplikasi.mjs';
import { bukaHalaman, mainSampaiSelesai, simpananBaru } from './bantuan/browser-kecil.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const CONTOH = jalur('contoh/jadwal-servis');
const INDONESIA = /(^|[^\p{L}])(yang|dan|di|ke|dari|untuk|tidak|belum|sudah|ini|itu|dengan|pada|kalau|supaya|saat|lagi|anda|orang|catatan|baris|satu|dua|semua|kejadian|keputusan|pilihan|milik|riwayat|buka|simpan|waktu|ubah|kirim|pekerjaan|percobaan|selesai|berhasil|batas|terpakai|keadaan|jumlah|alasan|kabar|harga|nomor|alamat|akun|peran|langkah|masuk|angka|biaya|sisa|bukan|menunggu|boleh|ditolak|tulisan|halaman|pemilik|isi|oleh|menjadi|tersedia|pengguna|pengelola|permintaan|aplikasi)(?=[^\p{L}]|$)/iu;
const BAHASA_TOKO = /\btoko\b|pembeli|penjual|belanja/i;

function skrip(nama, ...argumen) {
  const hasil = spawnSync(process.execPath, [jalur(`skills/play-first/scripts/${nama}`), ...argumen], { encoding: 'utf8', timeout: 30_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
}
function proyek(t, isi) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  mkdirSync(join(folder, 'play'));
  writeFileSync(join(folder, 'play', 'aplikasi.json'), JSON.stringify(isi));
  return folder;
}
const daftarId = (teks) => Array.from(teks.matchAll(/^- ([a-z0-9-]+): /gm), (m) => m[1]);
// Bermain sampai selesai, dan mengumpulkan semua tulisan yang pernah terlihat.
function main(folder, halaman, bahasa, pilih) {
  const simpanan = simpananBaru();
  simpanan.setItem('play-first:bahasa', bahasa);
  const buka = bukaHalaman(join(folder, 'play', halaman), simpanan);
  const terlihat = new Set();
  const lihat = () => { for (const e of buka.semuaElemen()) for (const x of e.anak) if (typeof x === 'string') terlihat.add(x); };
  const maju = buka.maju;
  buka.maju = (p) => { lihat(); maju(p); };
  const salinan = mainSampaiSelesai(buka, pilih);
  lihat();
  return { salinan, terlihat: [...terlihat] };
}

for (const [nama, isi] of Object.entries(APLIKASI)) {
  test(`${nama}: lima kejadian, yang khas dulu, dan semua keputusannya tercatat`, (t) => {
    const folder = proyek(t, isi);
    const siap = skrip('siapkan.mjs', folder, 'cepat');
    assert.equal(siap.kode, 0, siap.keluaran);
    for (const pilih of ['saran', 0, 1]) {
      const { salinan, terlihat } = main(folder, 'cepat', isi.bahasa ?? 'id', pilih);
      const id = daftarId(salinan);
      assert.equal(id[0], 'jalur');
      assert.equal(id.length, 6);
      assert.deepEqual(id.slice(1, 1 + isi.khas.length), isi.khas.map((k) => k.id));
      for (const k of isi.khas) for (const kalimat of [k.cerita, k.akibat, k.aturan]) assert.ok(terlihat.some((x) => x.includes(kalimat)), kalimat);
      for (const x of terlihat) assert.doesNotMatch(x.replace('papan nama toko yang tutup', ''), BAHASA_TOKO, x);
      if (isi.bahasa === 'en') for (const x of terlihat) assert.doesNotMatch(x, INDONESIA, `Belum diterjemahkan: ${x}`);

      writeFileSync(join(folder, 'SPEC.md'), `## Keputusan\n${salinan}\n`);
      const saran = skrip('siapkan.mjs', folder, 'saran').keluaran;
      for (const baris of saran.split('\n')) {
        assert.doesNotMatch(baris, BAHASA_TOKO);
        if (isi.bahasa === 'en') assert.doesNotMatch(baris.replace(/^- [^:]+:/, ''), INDONESIA);
      }
      assert.ok(daftarId(saran).every((x) => !id.includes(x)), 'yang sudah diputuskan tidak disarankan lagi');
      writeFileSync(join(folder, 'SPEC.md'), `## Keputusan\n${salinan}\n${saran}\n`);
      assert.match(skrip('siapkan.mjs', folder, 'saran').keluaran, /Semua keputusan sudah tercatat/);
      assert.equal(skrip('check-play.mjs', folder, 'cepat').kode, 0);
    }
  });
}
test('contoh aplikasinya mencakup semua pola', () => {
  assert.deepEqual([...new Set(Object.values(APLIKASI).flatMap((a) => a.khas.map((k) => k.pola)))].sort(), Object.keys(POLA_KHAS).sort());
});

for (const jenis of JENIS_APLIKASI) {
  test(`${jenis}: permainan backend selesai dalam dua bahasa`, (t) => {
    const folder = proyek(t, { nama: 'Contoh', warna: '#17663f', jenis, ciri: { uang: true } });
    assert.equal(skrip('siapkan.mjs', folder, 'aman').kode, 0);
    for (const pilih of [0, 1]) {
      const { salinan } = main(folder, 'aman', 'id', pilih);
      assert.deepEqual(daftarId(salinan), KEJADIAN_UMUM.filter((id) => id.startsWith('aman-')));
      writeFileSync(join(folder, 'SPEC.md'), salinan);
      const cek = skrip('check-play.mjs', folder, 'aman');
      assert.equal(cek.kode, 0, cek.keluaran);
      for (const x of main(folder, 'aman', 'en', pilih).terlihat) assert.doesNotMatch(x, INDONESIA, `Belum diterjemahkan: ${x}`);
    }
  });
}

test('kejadian yang tidak berlaku untuk aplikasinya tidak ditanyakan dan tidak disarankan', (t) => {
  const semuaId = (isi) => {
    const folder = proyek(t, isi);
    skrip('siapkan.mjs', folder, 'cepat');
    return [...daftarId(main(folder, 'cepat', 'id', 0).salinan), ...daftarId(skrip('siapkan.mjs', folder, 'saran').keluaran)];
  };
  const pribadi = semuaId(APLIKASI['catatan pribadi']);
  for (const id of ['aman-milik-orang', 'aman-peran', 'aman-tebak-password', 'aman-password-bocor', 'aman-kabar-bayar-palsu', 'data-rebutan', 'nfr-aman', 'nfr-ramai']) assert.ok(!pribadi.includes(id), id);
  assert.ok(!semuaId(APLIKASI['cuti kantor']).includes('aman-kabar-bayar-palsu'));
  const klinik = semuaId(APLIKASI['klinik gigi']);
  assert.ok(klinik.includes('aman-kabar-bayar-palsu'));
  assert.ok(!klinik.includes('data-rebutan'), 'rebutan sudah diceritakan dengan cerita pengguna');
});
test('aplikasi yang tidak menerima uang tidak bercerita tentang harga', (t) => {
  for (const jenis of JENIS_APLIKASI) {
    const folder = proyek(t, { nama: 'Contoh', warna: '#17663f', jenis, ciri: { uang: false } });
    skrip('siapkan.mjs', folder, 'aman');
    for (const x of main(folder, 'aman', 'id', 0).terlihat) assert.doesNotMatch(x, /\bRp\s?\d|\bharga\b|\bbiaya\b/i);
  }
});
test('"utama" mendahulukan kejadian yang risikonya lebih besar di aplikasi itu', (t) => {
  const folder = proyek(t, { ...APLIKASI['cuti kantor'], utama: ['cepat-laporan', 'aman-tanpa-jejak'] });
  skrip('siapkan.mjs', folder, 'cepat');
  assert.deepEqual(daftarId(main(folder, 'cepat', 'id', 0).salinan).slice(3, 5), ['cepat-laporan', 'aman-tanpa-jejak']);
});
test('keputusan di Cepat jadi ikut tercatat di halaman aman dan data', (t) => {
  const folder = proyek(t, APLIKASI['cuti kantor']);
  for (const tujuan of ['cepat', 'aman']) skrip('siapkan.mjs', folder, tujuan);
  const simpanan = simpananBaru();
  mainSampaiSelesai(bukaHalaman(join(folder, 'play/cepat'), simpanan), 0);
  const aman = bukaHalaman(join(folder, 'play/aman'), simpanan);
  let teks = '';
  const maju = aman.maju;
  aman.maju = (p) => { teks += aman.teks(); maju(p); };
  assert.ok(daftarId(mainSampaiSelesai(aman, 0)).includes('aman-milik-orang'));
  assert.doesNotMatch(teks, /Budi membuka milik Ani/);
});

test('cerita yang kurang atau keliru ditolak dengan penjelasan', (t) => {
  const dasar = APLIKASI['cuti kantor'];
  const [batas] = dasar.khas;
  const tolak = (isi, pola) => {
    const { kode, keluaran } = skrip('siapkan.mjs', proyek(t, isi), 'cepat');
    assert.equal(kode, 1);
    assert.match(keluaran, pola);
  };
  const khas = (ubah, asal = batas) => ({ ...dasar, khas: [{ ...asal, ...ubah }] });
  tolak({ ...dasar, khas: undefined }, /belum punya "khas"/);
  tolak({ ...dasar, khas: [] }, /belum punya "khas"/);
  tolak({ ...dasar, khas: [batas, batas] }, /tidak boleh kembar/);
  tolak({ ...dasar, khas: Array(4).fill(batas) }, /paling banyak tiga/);
  tolak({ ...dasar, khas: [null] }, /harus berisi satu cerita/);
  tolak(khas({ id: 'cuti' }), /harus diawali "khas-"/);
  tolak(khas({ pola: 'constructor' }), /pola harus salah satu dari/);
  tolak(khas({ cerita: '' }), /cerita harus diisi/);
  tolak(khas({ judul: '<img src=x>' }), /judul harus diisi/);
  tolak(khas({ minta: 3 }), /harus melewatinya/);
  tolak(khas({ sudah: 13 }), /masih di dalam batas/);
  tolak(khas({ batas: 'dua' }), /harus angka bulat/);
  tolak(khas({ pilihan: [{ id: 'a', judul: 'A', akibat: 'x' }, { id: 'b', judul: 'B', akibat: 'y' }] }), /tepat satu bertanda "saran"/);
  tolak(khas({ pola: 'rebutan', orang: ['Ani', 'Ani'] }), /nama yang berbeda/);
  tolak(khas({ dari: '85', menjadi: '85' }, APLIKASI['nilai sekolah'].khas[0]), /harus berbeda/);
  tolak({ ...dasar, ciri: { uang: 'ya', entah: true } }, /ciri\.uang harus true atau false[\s\S]*ciri\.entah tidak dikenal/);
  tolak({ ...dasar, utama: ['stok-terakhir'] }, /utama harus berisi ID/);
  tolak({ ...dasar, kata: { angkaAsli: '3 hari' } }, /diisi dua-duanya/);
  assert.match(skrip('siapkan.mjs', proyek(t, dasar), 'kebutuhan').keluaran, /bercerita tentang toko/);
});

// ---------- Pengecek rancangan ----------
function salinContoh(t, ubah = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  cpSync(CONTOH, folder, { recursive: true });
  for (const [nama, ganti] of Object.entries(ubah)) {
    const lama = readFileSync(join(folder, nama), 'utf8');
    const baru = ganti(lama);
    assert.notEqual(baru, lama, `${nama} tidak berubah`);
    writeFileSync(join(folder, nama), baru);
  }
  return folder;
}
const cek = (folder, ...pilihan) => skrip('check-rancangan.mjs', folder, ...pilihan);

test('contoh jadwal servis diterima, dan halamannya sesuai dengan ceritanya', (t) => {
  const { kode, keluaran } = cek(CONTOH);
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /OK Cerita aplikasi/);
  const folder = salinContoh(t);
  for (const tujuan of ['cepat', 'uji']) assert.equal(skrip('siapkan.mjs', folder, tujuan).kode, 0);
  for (const nama of ['cepat/index.html', 'cepat/model.js', 'uji/index.html', 'uji/uji.js', 'bahasa.js']) assert.equal(readFileSync(join(folder, 'play', nama), 'utf8'), readFileSync(join(CONTOH, 'play', nama), 'utf8'), nama);
});
test('pengecek menolak rancangan yang tidak mengikuti cerita pengguna', (t) => {
  const tolak = (ubah, pola) => {
    const { kode, keluaran } = cek(salinContoh(t, ubah));
    assert.equal(kode, 1, keluaran);
    assert.match(keluaran, pola);
  };
  tolak({ 'PLAN.md': (x) => x.replaceAll('`khas-teknisi-penuh`', 'batas teknisi') }, /khas-teknisi-penuh` belum disebut di peta kebutuhan/);
  tolak({ 'play/aplikasi.json': (x) => x.replace('"batas": 4', '"batas": 5').replace('"sudah": 4', '"sudah": 5') }, /berubah setelah halamannya disiapkan/);
  tolak({ 'SPEC.md': (x) => x.replace('- FR-6: Melihat laporan', '- FR-6: Membayar servis dan melihat laporan') }, /FR-6 bercerita tentang pembayaran/);
  tolak({ 'SPEC.md': (x) => x.replace(/^- aman-tanpa-jejak: .*\n/m, '') }, /belum tercatat di SPEC\.md: aman-tanpa-jejak/);
  tolak({ 'SPEC.md': (x) => x.replace(/^- khas-selesai-tanpa-foto: .*\n/m, '') }, /khas-selesai-tanpa-foto/);
  tolak({ 'rancangan/keamanan.md': (x) => x.replace(/^\| akses-milik-sendiri .*$/m, '| akses-milik-sendiri | tidak ada | tidak ada | tidak berlaku: repot |') }, /akses-milik-sendiri wajib/);
});
test('pengaman hanya boleh dilewati kalau cirinya memang tidak ada', (t) => {
  const siapkan = (ciri, ubah) => {
    const folder = salinContoh(t, { 'play/aplikasi.json': (x) => { const isi = JSON.parse(x); isi.ciri = ciri; return JSON.stringify(isi); }, ...ubah });
    skrip('siapkan.mjs', folder, 'cepat');
    return cek(folder).keluaran;
  };
  assert.match(siapkan({ akun: true, pengelola: true, uang: true, rebutan: true }), /kabar-pembayaran-asli wajib/);
  assert.match(siapkan({ akun: false, pengelola: false }), /menyimpan password, tetapi ciri "akun"/);
  const lewati = (x) => x.replace(/^\| (akses-milik-sendiri|login-dibatasi|password-di-hash|sesi-aman|peran-dicek) .*$/gm, '| $1 | tidak ada | tidak ada | tidak berlaku: dipakai satu orang |');
  assert.doesNotMatch(siapkan({ akun: false, pengelola: false }, { 'rancangan/keamanan.md': lewati }), /wajib, tidak bisa/);
});
test('jalur yang hanya untuk toko ditolak, dan aplikasi yang belum disiapkan diberi tahu langkahnya', (t) => {
  assert.match(cek(CONTOH, '--jalur', 'lengkap').keluaran, /hanya untuk toko/);
  const { kode, keluaran } = cek(proyek(t, APLIKASI['cuti kantor']));
  assert.equal(kode, 2);
  assert.match(keluaran, /siapkan\.mjs <folder proyek> cepat/);
});
