// Tes untuk dua jalur: "Cepat jadi" (satu halaman, satu kali salin) dan "Belajar pelan-pelan".

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bukaHalaman, mainSampaiSelesai, simpananBaru } from './bantuan/browser-kecil.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const CONTOH = jalur('contoh/toko-baju-lengkap');
const LIMA = ['stok-terakhir', 'bayar-dua-kali', 'harga-berubah', 'pesanan-orang-lain', 'kabar-bayar-palsu'];
const jalankan = (skrip, ...argumen) => {
  const hasil = spawnSync(process.execPath, [jalur(`skills/play-first/scripts/${skrip}`), ...argumen], { encoding: 'utf8', timeout: 60_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
};
const siapkan = (folder, apa) => {
  const hasil = jalankan('siapkan.mjs', folder, apa);
  assert.equal(hasil.kode, 0, hasil.keluaran);
  return hasil.keluaran;
};
const cek = (folder, ...lagi) => jalankan('check-rancangan.mjs', folder, ...lagi);
const daftarId = (teks) => Array.from(teks.matchAll(/^- ([a-z0-9-]+): /gm), (m) => m[1]);
const buka = (folder, isi, simpanan, halaman) => bukaHalaman(join(folder, 'play', isi), simpanan, halaman);

function sementara(t) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  return folder;
}
function proyekBaru(t, tambahan = {}) {
  const folder = sementara(t);
  mkdirSync(join(folder, 'play'));
  const toko = JSON.parse(readFileSync(join(CONTOH, 'play/toko.json'), 'utf8'));
  writeFileSync(join(folder, 'play/toko.json'), JSON.stringify({ ...toko, ...tambahan }));
  return folder;
}
// Proyek yang hanya pernah memakai jalur cepat: tidak ada halaman tahap dan tidak ada kasus yang dimainkan.
function proyekCepat(t, pilih = 0, bahasa = 'id') {
  const folder = sementara(t);
  cpSync(CONTOH, folder, { recursive: true });
  rmSync(join(folder, 'play'), { recursive: true });
  for (const nama of readdirSync(join(folder, 'rancangan'))) {
    if (!['backend.md', 'keamanan.md', 'uji.md', 'struktur-kode.md'].includes(nama)) rmSync(join(folder, 'rancangan', nama), { recursive: true });
  }
  mkdirSync(join(folder, 'play'));
  const toko = JSON.parse(readFileSync(join(CONTOH, 'play/toko.json'), 'utf8'));
  writeFileSync(join(folder, 'play/toko.json'), JSON.stringify({ ...toko, bahasa }));
  siapkan(folder, 'cepat');
  const salinan = mainSampaiSelesai(buka(folder, 'cepat', simpananBaru()), pilih);
  const spec = join(folder, 'SPEC.md');
  const tanpaKeputusan = readFileSync(spec, 'utf8').split('\n').filter((b) => !/^- [a-z][a-z0-9-]*: (?:dipilih pengguna|ikut saran|aturan wajib)/.test(b)).join('\n');
  writeFileSync(spec, `${tanpaKeputusan}\n## Keputusan\n${salinan}\n`);
  const uji = join(folder, 'rancangan/uji.md');
  writeFileSync(uji, readFileSync(uji, 'utf8').split('\n').filter((b) => !b.startsWith('- uji-')).join('\n'));
  return { folder, salinan, spec, uji };
}
function isiSaran({ folder, spec }) {
  const saran = siapkan(folder, 'saran');
  writeFileSync(spec, `${readFileSync(spec, 'utf8')}\n${saran}`);
  return saran;
}
function ubah(lokasi, fungsi) {
  const asli = readFileSync(lokasi, 'utf8');
  const baru = fungsi(asli);
  assert.notEqual(baru, asli, 'perubahannya harus benar-benar terjadi');
  writeFileSync(lokasi, baru);
}

for (const [bahasa, pilih] of [['id', 0], ['id', 'saran'], ['en', 1]]) {
  test(`satu kali main dan satu kali salin sampai DITERIMA (${bahasa}, pilihan ${pilih})`, (t) => {
    const proyek = proyekCepat(t, pilih, bahasa);
    assert.deepEqual(daftarId(proyek.salinan), ['jalur', ...LIMA]);
    // Keputusan lain belum diisi, jadi harus ditolak dengan menyebut caranya.
    const awal = cek(proyek.folder);
    assert.equal(awal.kode, 1, awal.keluaran);
    assert.match(awal.keluaran, /DITOLAK Keputusan lain: belum tercatat di SPEC\.md: .*nfr-cepat.*siapkan\.mjs <folder proyek> saran/);
    const saran = isiSaran(proyek);
    assert.doesNotMatch(saran, /dipilih pengguna|chosen by the user/);
    for (const id of LIMA) assert.ok(!daftarId(saran).includes(id), `${id} sudah diputuskan, jangan ditulis lagi`);
    const akhir = cek(proyek.folder);
    assert.equal(akhir.kode, 0, akhir.keluaran);
    assert.match(akhir.keluaran, /Belum dimainkan, jadi semuanya harus menjadi tes[\s\S]*BELUM DIUJI Uji desain[\s\S]*DITERIMA: jalur cepat jadi\. \d+ keputusan memakai saran/);
    assert.match(siapkan(proyek.folder, 'saran'), /Semua keputusan sudah tercatat/);
  });
}

test('saran sama dengan yang dipilih tombol "Belum tahu, ikut saran saja" di setiap halaman', (t) => {
  const folder = proyekBaru(t);
  const baris = new Set(siapkan(folder, 'saran').split('\n'));
  siapkan(folder, 'semua');
  for (const tahap of ['kebutuhan', 'tampilan', 'design-system', '', 'backend', 'frontend', 'sistem', 'tech-stack', 'kode', 'infra']) {
    const halaman = bukaHalaman(join(folder, 'play', tahap), simpananBaru());
    const salinan = mainSampaiSelesai(halaman, 'saran');
    for (const b of salinan.split('\n').filter((x) => x.startsWith('- '))) {
      // Kejadian tanpa pilihan ditulis "dipilih pengguna" karena pengguna menekan "Pakai aturan ini".
      if (!b.includes(': dipilih pengguna.')) assert.ok(baris.has(b), `tidak ada di saran: ${b}`);
    }
  }
});

test('aturan wajib dan pengaman tetap ditagih di jalur cepat', (t) => {
  const proyek = proyekCepat(t);
  isiSaran(proyek);
  const struktur = join(proyek.folder, 'rancangan/struktur-kode.md');
  const isiStruktur = readFileSync(struktur, 'utf8');
  rmSync(struktur);
  assert.match(cek(proyek.folder).keluaran, /DITOLAK .*struktur-kode\.md belum ada\. Buat dengan susunan\.mjs/);
  writeFileSync(struktur, isiStruktur);
  const harusDitolak = (lokasi, fungsi, alasan) => {
    const asli = readFileSync(lokasi, 'utf8');
    ubah(lokasi, fungsi);
    const { kode, keluaran } = cek(proyek.folder);
    assert.equal(kode, 1, keluaran);
    assert.match(keluaran, alasan);
    writeFileSync(lokasi, asli);
  };
  const tanpa = (pola) => (teks) => teks.split('\n').filter((b) => !pola.test(b)).join('\n');
  harusDitolak(join(proyek.folder, 'rancangan/keamanan.md'), tanpa(/login-dibatasi/), /pengaman login-dibatasi belum ada/);
  harusDitolak(proyek.uji, tanpa(/^\| FR-4 \| batas/), /DITOLAK Uji kebutuhan: .*FR-4/);
  harusDitolak(proyek.spec, tanpa(/^- bayar-dua-kali:/), /DITOLAK Kejadian yang dimainkan: bayar-dua-kali/);
  harusDitolak(proyek.spec, tanpa(/^- kunci-bocor:/), /belum tercatat di SPEC\.md: kunci-bocor/);
  harusDitolak(join(proyek.folder, '.gitignore'), tanpa(/^\.env$/), /\.gitignore belum berisi \.env/);
  harusDitolak(join(proyek.folder, 'PLAN.md'), (x) => x.replace('## Urutan membangun', '## Nanti'), /Urutan membangun/);
});

test('jalur bisa disebut sendiri, dan jalur lengkap tidak menjadi lebih longgar', (t) => {
  const proyek = proyekCepat(t);
  isiSaran(proyek);
  assert.equal(cek(proyek.folder, '--jalur', 'cepat').kode, 0);
  assert.equal(cek(proyek.folder, '--jalur', 'lengkap').kode, 1);
  assert.equal(cek(proyek.folder, '--jalur', 'asal').kode, 1);
  ubah(proyek.spec, (x) => x.replace('- jalur: dipilih pengguna. Cepat jadi.', '- jalur: dipilih pengguna. Belajar pelan-pelan.'));
  assert.match(cek(proyek.folder).keluaran, /BELUM 1 Kebutuhan/);
});

test('pindah ke jalur pelan: kejadian yang sudah diputuskan dilewati', (t) => {
  const folder = proyekBaru(t);
  siapkan(folder, 'semua');
  const simpanan = simpananBaru();
  const cepat = mainSampaiSelesai(buka(folder, 'cepat', simpanan), 1);
  const halaman = buka(folder, '', simpanan);
  const terlihat = new Set();
  const maju = halaman.maju;
  halaman.maju = (p) => { const n = /Kejadian (\d) dari/.exec(halaman.teks()); if (n) terlihat.add(n[1]); maju(p); };
  const salinan = mainSampaiSelesai(halaman, 0);
  // Urutan di database: 1 stok, 2 bayar dua kali, 3 setelah batal, 4 harga, 5 dihapus, 6 orang lain, 7 katalog, 8 kolom.
  assert.deepEqual([...terlihat], ['3', '5', '7', '8']);
  const baris = (teks, id) => teks.split('\n').find((b) => b.startsWith(`- ${id}:`));
  for (const id of LIMA.slice(0, 4)) assert.equal(baris(salinan, id), baris(cepat, id));
  // Setelah dimuat ulang, letaknya tetap di ringkasan.
  assert.match(buka(folder, '', simpanan).teks(), /Ini keputusan untuk toko Anda/);
  assert.match(mainSampaiSelesai(buka(folder, 'backend', simpanan), 0), /^- kabar-bayar-palsu: /m);
});

test('pindah ke jalur cepat: yang sudah dimainkan di tahapnya tidak ditanyakan lagi', (t) => {
  const folder = proyekBaru(t);
  siapkan(folder, 'semua');
  const simpanan = simpananBaru();
  mainSampaiSelesai(buka(folder, '', simpanan), 0);
  const halaman = buka(folder, 'cepat', simpanan);
  while (!/Kejadian \d dari/.test(halaman.teks())) halaman.maju(0);
  assert.match(halaman.teks(), /Kejadian 5 dari 5/);
  assert.deepEqual(daftarId(mainSampaiSelesai(halaman, 0)), ['jalur', ...LIMA]);
});

test('keputusan sendiri di sebuah tahap tidak ditimpa jalur cepat, dan mulai dari awal menghapus titipannya', (t) => {
  const folder = proyekBaru(t);
  siapkan(folder, 'semua');
  const simpanan = simpananBaru();
  const kunci = `play-first:${join(folder, 'play')}/index.html`;
  const stok = () => JSON.parse(simpanan.getItem(kunci) ?? '{}')['stok-terakhir'];
  const halaman = buka(folder, 'cepat', simpanan);
  mainSampaiSelesai(halaman, 1);
  assert.equal(stok().titipan, true);
  halaman.id.ulang.onclick();
  assert.equal(stok(), undefined);
  mainSampaiSelesai(buka(folder, '', simpanan), 0);
  const sendiri = stok();
  assert.ok(!sendiri.titipan);
  const lagi = buka(folder, 'cepat', simpanan);
  lagi.id.ulang?.onclick?.();
  mainSampaiSelesai(lagi, 1);
  assert.deepEqual(stok(), sendiri);
});

test('jalur cepat yang ditinggalkan di tengah bisa dilanjutkan, dan Kembali tetap berfungsi', (t) => {
  const folder = proyekBaru(t);
  siapkan(folder, 'cepat');
  const simpanan = simpananBaru();
  const halaman = buka(folder, 'cepat', simpanan);
  while (!halaman.teks().includes('Kejadian 3 dari 5')) halaman.maju(0);
  const lanjut = buka(folder, 'cepat', simpanan);
  assert.match(lanjut.teks(), /Kejadian 3 dari 5: lihat masalahnya/);
  lanjut.id.kembali.onclick();
  assert.match(lanjut.teks(), /Kejadian 2 dari 5: lihat hasilnya/);
});

test('peta menampilkan dua jalur, dan kemajuannya ikut berubah', (t) => {
  const folder = proyekBaru(t);
  siapkan(folder, 'cepat');
  assert.ok(!existsSync(join(folder, 'play/kebutuhan')), 'jalur cepat tidak menyiapkan tahap lain');
  const simpanan = simpananBaru();
  const peta = () => buka(folder, '', simpanan, 'peta.html').teksSemua();
  assert.match(peta(), /Cepat jadiDisarankan[\s\S]*0 dari 5 kejadian sudah dimainkan[\s\S]*Belajar pelan-pelan[\s\S]*Belum disiapkan\. Minta Claude di chat/);
  mainSampaiSelesai(buka(folder, 'cepat', simpanan), 0);
  assert.match(peta(), /Semua kejadian sudah dimainkan/);
  siapkan(folder, 'kebutuhan');
  assert.doesNotMatch(peta(), /Minta Claude di chat/);
});
