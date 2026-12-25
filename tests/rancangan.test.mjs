// Tes untuk check-rancangan.mjs: contoh lengkap diterima, dan setiap bagian yang dirusak ditolak dengan alasannya.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TAHAP, folderTahap } from '../skills/play-first/scripts/tahap.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const CONTOH = jalur('contoh/toko-baju-lengkap');
const ASET = jalur('skills/play-first/assets');

function cek(folder, ...pilihan) {
  const hasil = spawnSync(process.execPath, [jalur('skills/play-first/scripts/check-rancangan.mjs'), folder, ...pilihan], { encoding: 'utf8', timeout: 60_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
}
function salinan(t) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  cpSync(CONTOH, folder, { recursive: true });
  return folder;
}
// Mengubah satu file, lalu pengecek harus menolak dengan alasan yang tepat.
function harusDitolak(t, nama, ubah, alasan) {
  const folder = salinan(t);
  const lokasi = join(folder, nama);
  const asli = readFileSync(lokasi, 'utf8');
  const baru = ubah(asli);
  assert.notEqual(baru, asli, 'perubahannya harus benar-benar terjadi');
  writeFileSync(lokasi, baru);
  const { kode, keluaran } = cek(folder);
  assert.equal(kode, 1, keluaran);
  assert.match(keluaran, alasan);
  assert.doesNotMatch(keluaran, /DITERIMA/);
}
const tanpaBaris = (awal) => (teks) => teks.split('\n').filter((baris) => !baris.startsWith(awal)).join('\n');

test('contoh lengkap diterima untuk semua tahap, termasuk dua tahap tambahan', () => {
  const { kode, keluaran } = cek(CONTOH);
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /DITERIMA: 12 tahap/);
  assert.doesNotMatch(keluaran, /belum diceritakan balik/);
});

test('mesin permainan di contoh sama persis dengan mesin di folder skill', () => {
  for (const tahap of TAHAP) {
    assert.equal(readFileSync(join(CONTOH, folderTahap(tahap.id), 'index.html'), 'utf8'), readFileSync(join(ASET, tahap.mesin), 'utf8'), tahap.id);
  }
});

test('tahap yang belum dimulai disebut belum selesai, bukan ditolak', (t) => {
  const folder = salinan(t);
  rmSync(join(folder, 'play', 'infra'), { recursive: true });
  const { kode, keluaran } = cek(folder);
  assert.equal(kode, 2, keluaran);
  assert.match(keluaran, /BELUM 10 Infra[\s\S]*BELUM SELESAI: 11 dari 12 tahap\. Berikutnya: Infra/);
});

test('tahap tambahan yang tidak dipakai dilewati, bukan ditagih', (t) => {
  const folder = salinan(t);
  for (const id of ['operasional', 'asisten']) rmSync(join(folder, 'play', id), { recursive: true });
  const { kode, keluaran } = cek(folder);
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /LEWATI 11 Kasir, gudang, dan tim[\s\S]*LEWATI 12 Asisten AI[\s\S]*DITERIMA: 10 tahap/);
});

test('asisten tanpa tugas terjadwal boleh menulis "Tidak ada"', (t) => {
  const folder = salinan(t);
  const lokasi = join(folder, 'rancangan', 'asisten-ai.md');
  writeFileSync(lokasi, readFileSync(lokasi, 'utf8').replace(/## Tugas terjadwal\n[\s\S]*?(?=## Batas biaya)/, '## Tugas terjadwal\n\nTidak ada.\n\n'));
  const { kode, keluaran } = cek(folder);
  assert.equal(kode, 0, keluaran);
});

test('jalur coba dulu hanya memeriksa tiga tahap', (t) => {
  const folder = salinan(t);
  for (const id of ['design-system', 'backend', 'frontend', 'sistem', 'tech-stack', 'kode', 'infra']) rmSync(join(folder, 'play', id), { recursive: true });
  const { kode, keluaran } = cek(folder, '--jalur', 'coba-dulu');
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /DITERIMA: 3 tahap/);
});

const KASUS = [
  ['kebutuhan mutu tanpa ukuran', 'SPEC.md', (s) => s.replace(/^- NFR-4 .*$/m, '- NFR-4 Cepat: tokonya harus cepat.'), /NFR-4 belum punya ukuran yang bisa dicek/],
  ['kartu kebutuhan yang belum dipilah', 'SPEC.md', tanpaBaris('- pilah-lupa-password'), /pilah\.html\) belum tercatat di SPEC\.md: pilah-lupa-password/],
  ['ukuran mutu yang belum dipilih', 'SPEC.md', tanpaBaris('- nfr-pulih'), /belum tercatat di SPEC\.md: nfr-pulih/],
  ['pengaman yang hilang', 'rancangan/keamanan.md', tanpaBaris('| login-dibatasi'), /login-dibatasi belum ada/],
  ['pengaman pokok ditandai tidak berlaku', 'rancangan/keamanan.md', (s) => s.replace(/(\| password-di-hash .*\| )dirancang \|/, '$1tidak berlaku: malas |'), /password-di-hash wajib/],
  ['pengaman yang masih gagal', 'rancangan/keamanan.md', (s) => s.replace(/(\| harga-dari-server .*\| )dirancang \|/, '$1GAGAL |'), /harga-dari-server masih GAGAL/],
  ['pengaman tanpa cara uji', 'rancangan/keamanan.md', (s) => s.replace(/(\| sesi-aman \|[^|]*\|)[^|]*\|/, '$1 - |'), /sesi-aman belum punya rancangan atau cara uji/],
  ['rencana kebocoran kosong', 'rancangan/keamanan.md', (s) => s.slice(0, s.indexOf('## Kalau bocor')), /Kalau bocor/],
  ['keputusan backend yang tidak tercatat', 'SPEC.md', tanpaBaris('- tebak-password'), /tebak-password/],
  ['pilihan tampilan yang tidak tercatat', 'SPEC.md', tanpaBaris('- cara-mencari'), /cara-mencari: keputusan tidak tercatat/],
  ['kebutuhan yang tidak ada di peta', 'PLAN.md', tanpaBaris('| FR-7 '), /FR-7 belum ada di peta kebutuhan/],
  ['peta menunjuk pintu yang tidak ada', 'rancangan/backend.md', tanpaBaris('| `POST /pesanan/{id}/bayar`'), /FR-4 menunjuk POST \/pesanan\/\{id\}\/bayar/],
  ['peta menunjuk catatan yang tidak ada', 'schema.sql', (s) => s.replace('CREATE TABLE daftar_tunggu', 'CREATE TABLE antrean'), /FR-7 menunjuk catatan daftar_tunggu/],
  ['relasi tanpa index dan tanpa alasan', 'schema.sql', (s) => s.replace('CREATE INDEX pembayaran_per_pesanan ON pembayaran (pesanan_id);\n', ''), /pembayaran\.pesanan_id menunjuk ke pesanan, tetapi belum punya index/],
  ['password disimpan sebagai tulisan', 'schema.sql', (s) => s.replace('sandi_hash    text', 'password text'), /password harus disimpan sebagai hash/],
  ['warna yang sulit dibaca', 'rancangan/tokens.json', (s) => s.replaceAll('#27408b', '#f2c230'), /kontrasnya 1\.\d, minimal 4\.5/],
  ['warna berbeda dari keputusan', 'rancangan/tokens.json', (s) => s.replaceAll('#27408b', '#17663f'), /berbeda dari keputusan warna-utama/],
  ['halaman galeri yang belum dinilai', 'SPEC.md', tanpaBaris('- galeri-pesanan-saya'), /desain\.html\) belum tercatat di SPEC\.md: galeri-pesanan-saya/],
  ['keadaan komponen yang belum dipilih', 'SPEC.md', tanpaBaris('- keadaan-kosong'), /desain\.html\) belum tercatat di SPEC\.md: keadaan-kosong/],
  ['huruf berupa daftar', 'rancangan/tokens.json', (s) => s.replace('"$value": "Inter"', '"$value": ["Inter", "sans-serif"]'), /harus satu nama huruf/],
  ['ukuran yang tidak dibaca Figma', 'rancangan/tokens.json', (s) => s.replace('"16px"', '"1rem"'), /harus berbentuk seperti "16px"/],
  ['referensi tanpa tautan', 'rancangan/tampilan.md', (s) => s.replace('[COTTONINK](https://www.cottonink.co.id/)', 'COTTONINK'), /COTTONINK" belum punya tautan/],
  ['halaman tanpa keadaan gagal', 'rancangan/tampilan.md', (s) => s.replace(/(\| Pesanan saya \|(?:[^|]*\|){4})[^|]*\|/, '$1 |'), /Pesanan saya" belum lengkap/],
  ['keputusan frontend yang tidak tercatat', 'SPEC.md', tanpaBaris('- layar-keranjang'), /Frontend: layar-keranjang: keputusan tidak tercatat/],
  ['halaman yang belum disambungkan', 'rancangan/frontend.md', tanpaBaris('| Lupa password |'), /halaman "Lupa password" dari rancangan\/tampilan\.md belum disambungkan/],
  ['halaman memakai pintu yang tidak ada', 'rancangan/frontend.md', (s) => s.replace('`GET /ongkir`', '`GET /ongkos`'), /memakai GET \/ongkos, tetapi pintu itu tidak ada/],
  ['data tanpa tempat yang jelas', 'rancangan/frontend.md', (s) => s.replace('ditagih adalah hitungan backend', 'ditagih').replace('| Harga, ongkir, dan total | Backend |', '| Harga, ongkir, dan total | Di mana saja |'), /harus disimpan di layar, perangkat, atau backend/],
  ['password di perangkat pembeli', 'rancangan/frontend.md', (s) => s.replace('| Tanda sudah masuk | Backend |', '| Password | Perangkat |'), /"Password" tidak boleh disimpan di perangkat/],
  ['tech stack tanpa alasan', 'rancangan/tech-stack.md', (s) => s.replace(/## Alasan\n[\s\S]*?(?=## Yang tidak)/, '## Alasan\n\n'), /## Alasan/],
  ['AI boleh membaca .env', '.claude/settings.json', (s) => s.replace('"Read(.env)",', ''), /belum melarang AI membaca \.env/],
  ['.env ikut Git', '.gitignore', tanpaBaris('.env'), /\.gitignore belum berisi \.env/],
  ['isi kunci di .env.example', '.env.example', (s) => s.replace('EMAIL_KUNCI=', 'EMAIL_KUNCI=abc123'), /EMAIL_KUNCI harus kosong/],
  ['stok berubah tanpa bukti', 'rancangan/operasional.md', (s) => s.replace(/(\| Rusak \|[^|]*\|)[^|]*\|/, '$1 - |'), /Rusak" belum lengkap/],
  ['kios tanpa rencana saat internet mati', 'rancangan/operasional.md', (s) => s.replace('## Kalau internet mati', '## Lain-lain'), /Kalau internet mati/],
  ['asisten mengerjakan semuanya', 'rancangan/asisten-ai.md', (s) => s.replaceAll('| orang saja |', '| asisten sendiri |'), /belum ada pekerjaan yang tetap "orang saja"/],
  ['pekerjaan asisten tanpa pelaku yang jelas', 'rancangan/asisten-ai.md', (s) => s.replace('| Mengembalikan uang | asisten menyiapkan |', '| Mengembalikan uang | tergantung |'), /"Mengembalikan uang" harus dikerjakan oleh/],
  ['alat asisten tanpa pintu backend', 'rancangan/asisten-ai.md', (s) => s.replace('| Lihat stok dan ukuran | `GET /produk/{id}` |', '| Lihat stok dan ukuran | langsung ke database |'), /"Lihat stok dan ukuran" belum menyebut pintu backend/],
  ['alat asisten memakai pintu yang tidak ada', 'rancangan/asisten-ai.md', (s) => s.replace('| Lihat ongkir | `GET /ongkir` |', '| Lihat ongkir | `GET /tarif` |'), /"Lihat ongkir" memakai GET \/tarif/],
  ['alat asisten mengubah data tanpa persetujuan', 'rancangan/asisten-ai.md', (s) => s.replace(/(\| Buat usulan .*\| )penjual \|/, '$1tidak perlu |'), /"Buat usulan" mengubah data tanpa persetujuan/],
  ['asisten tanpa cukup pesan uji', 'rancangan/asisten-ai.md', (s) => s.slice(0, s.indexOf('| "Penjual bilang')), /"Pesan uji" perlu minimal 6 baris/],
  ['tugas terjadwal tanpa rencana gagal', 'rancangan/asisten-ai.md', (s) => s.replace(/(\| Laporan penjualan \| 06\.00 \|)[^|]*\|/, '$1 - |'), /"Laporan penjualan" belum lengkap/],
  ['aturan bukti dihapus', 'CLAUDE.md', (s) => s.replace('## Bukti sebelum bilang selesai', '## Lain-lain'), /Bukti sebelum bilang selesai/],
];
for (const [nama, berkas, ubah, alasan] of KASUS) test(`ditolak: ${nama}`, (t) => harusDitolak(t, berkas, ubah, alasan));

test('kunci rahasia yang tercecer ditolak tanpa ikut tercetak', (t) => {
  const folder = salinan(t);
  const kunci = ['sk', 'live', 'Ab12Cd34Ef56Gh78Ij90'].join('_');
  writeFileSync(join(folder, 'catatan.md'), `Kunci pembayaran: ${kunci}`);
  const { kode, keluaran } = cek(folder);
  assert.equal(kode, 1);
  assert.match(keluaran, /DITOLAK rahasia: catatan\.md/);
  assert.ok(!keluaran.includes(kunci));
});

test('isi .env tidak dibuka pengecek', (t) => {
  const folder = salinan(t);
  writeFileSync(join(folder, '.env'), `KUNCI=${['sk', 'live', 'Ab12Cd34Ef56Gh78Ij90'].join('_')}`);
  assert.equal(cek(folder).kode, 0);
});

test('folder yang tidak ada ditolak dengan petunjuk', () => {
  const { kode, keluaran } = cek('/tidak/ada');
  assert.equal(kode, 1);
  assert.match(keluaran, /pakai node check-rancangan\.mjs/);
});
