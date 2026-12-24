// Lima kasus tes untuk pengecek (lihat IDE.md).
//
// Kesepakatan yang harus dipenuhi pengecek nanti:
// - Dipanggil dengan: node check-play.mjs <folder proyek>
// - Membaca <folder>/play/model.js (skrip biasa yang mengisi globalThis.PlayModel)
//   dan <folder>/SPEC.md.
// - Diterima: kode keluar 0, mencetak "DITERIMA".
// - Ditolak: kode keluar 1, mencetak satu baris per masalah:
//   "DITOLAK <id kejadian>: <alasan>", atau "DITOLAK: <alasan>" kalau tidak ada kejadian.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PENGECEK = fileURLToPath(
  new URL('../skills/play-first/scripts/check-play.mjs', import.meta.url),
);

// Dua orang melihat stok terakhir, lalu keduanya membayar.
// Stok aman hanya kalau dicek lagi saat membayar. Dua pilihan di bawah menentukan
// apakah pengecekan itu terjadi tanpa aturan dan dengan aturan.
function kejadian(id, { amanTanpaAturan = false, amanDenganAturan = true } = {}) {
  return `{
    id: ${JSON.stringify(id)},
    awal: { stok: 1, melihat: {}, pesanan: [] },
    aksi: [
      { jenis: 'lihat', pembeli: 'Ani' },
      { jenis: 'lihat', pembeli: 'Budi' },
      { jenis: 'bayar', pembeli: 'Ani' },
      { jenis: 'bayar', pembeli: 'Budi' },
    ],
    jalankan: function (kondisi, aksi, aturanAktif) {
      if (aksi.jenis === 'lihat') {
        kondisi.melihat[aksi.pembeli] = kondisi.stok;
        return;
      }
      var cekUlang = aturanAktif ? ${amanDenganAturan} : ${amanTanpaAturan};
      var stokTerlihat = cekUlang ? kondisi.stok : kondisi.melihat[aksi.pembeli];
      if (stokTerlihat < 1) return;
      kondisi.stok -= 1;
      kondisi.pesanan.push(aksi.pembeli);
    },
    hasilWajib: function (kondisi) {
      return kondisi.stok === 0 && kondisi.pesanan.length === 1;
    },
  }`;
}

function periksa(t, { daftarKejadian, idTercatat }) {
  const folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));

  mkdirSync(join(folder, 'play'));
  writeFileSync(
    join(folder, 'play', 'model.js'),
    `globalThis.PlayModel = { kejadian: [${daftarKejadian.join(',\n')}] };\n`,
  );
  const keputusan = idTercatat.map((id) => `- ${id}: dipilih pengguna`).join('\n');
  writeFileSync(join(folder, 'SPEC.md'), `# SPEC\n\n## Keputusan\n${keputusan}\n`);

  const hasil = spawnSync(process.execPath, [PENGECEK, folder], {
    encoding: 'utf8',
    timeout: 10_000,
  });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
}

// Alasan diperiksa sebelum kode keluar. Node juga keluar dengan kode 1 kalau file
// pengecek tidak ada, jadi kode 1 saja tidak membuktikan penolakan yang benar.
function harusDitolak({ kode, keluaran }, alasan) {
  assert.match(keluaran, alasan);
  assert.equal(kode, 1, keluaran);
  assert.doesNotMatch(keluaran, /DITERIMA/);
}

test('1. gagal tanpa aturan dan berhasil dengan aturan: diterima', (t) => {
  const { kode, keluaran } = periksa(t, {
    daftarKejadian: [kejadian('stok-terakhir')],
    idTercatat: ['stok-terakhir'],
  });
  assert.equal(kode, 0, keluaran);
  assert.match(keluaran, /DITERIMA/);
  assert.doesNotMatch(keluaran, /DITOLAK/);
});

test('2. sudah berhasil tanpa aturan: ditolak', (t) => {
  const hasil = periksa(t, {
    daftarKejadian: [kejadian('stok-terakhir', { amanTanpaAturan: true })],
    idTercatat: ['stok-terakhir'],
  });
  harusDitolak(hasil, /DITOLAK stok-terakhir: sudah berhasil tanpa aturan/);
});

test('3. masih gagal dengan aturan: ditolak', (t) => {
  const hasil = periksa(t, {
    daftarKejadian: [kejadian('stok-terakhir', { amanDenganAturan: false })],
    idTercatat: ['stok-terakhir'],
  });
  harusDitolak(hasil, /DITOLAK stok-terakhir: masih gagal dengan aturan/);
});

test('4. keputusan tidak tercatat di SPEC.md: ditolak dan ID disebut', (t) => {
  const hasil = periksa(t, {
    daftarKejadian: [kejadian('stok-terakhir'), kejadian('stok-terakhir-promo')],
    idTercatat: ['stok-terakhir-promo'],
  });
  harusDitolak(hasil, /DITOLAK stok-terakhir: keputusan tidak tercatat di SPEC\.md/);
  // Kejadian yang sudah tercatat tidak boleh ikut ditolak.
  assert.doesNotMatch(hasil.keluaran, /DITOLAK stok-terakhir-promo/);
});

test('5. tidak ada kejadian sama sekali: ditolak', (t) => {
  const hasil = periksa(t, { daftarKejadian: [], idTercatat: [] });
  harusDitolak(hasil, /DITOLAK: tidak ada kejadian/);
});
