// Tes pintu masuk: satu jalan utama, README pendek, dan semua tautan di panduan benar-benar ada.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bukaHalaman, mainSampaiSelesai, simpananBaru } from './bantuan/browser-kecil.mjs';

const AKAR = fileURLToPath(new URL('..', import.meta.url));
const baca = (nama) => readFileSync(join(AKAR, nama), 'utf8');
const kata = (teks) => teks.split(/\s+/).length;
const jangkar = (teks) => new Set([...teks.matchAll(/^#{1,6} (.+)$/gm)].map((m) => m[1].toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s/g, '-')));

test('README tetap pendek, dan yang panjang ada di panduan', () => {
  for (const nama of ['README.md', 'README.id.md']) assert.ok(kata(baca(nama)) <= 1000, `${nama}: ${kata(baca(nama))} kata`);
});

test('tautan di README, panduan, dan skill menuju file dan judul yang ada', () => {
  const panduan = readdirSync(join(AKAR, 'skills/play-first/references')).map((x) => `skills/play-first/references/${x}`);
  for (const nama of ['README.md', 'README.id.md', 'docs/en/guide.md', 'docs/id/panduan.md', 'skills/play-first/SKILL.md', ...panduan]) {
    // Contoh di dalam kode bukan tautan.
    const teks = baca(nama).replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*\]\([^`\n]*`/g, '');
    for (const [, tujuan] of teks.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^https?:/.test(tujuan)) continue;
      const [file, judul] = tujuan.split('#');
      const lokasi = file ? join(AKAR, dirname(nama), file) : join(AKAR, nama);
      assert.ok(existsSync(lokasi), `${nama}: ${tujuan}`);
      if (judul) assert.ok(jangkar(readFileSync(lokasi, 'utf8')).has(judul), `${nama}: judul ${tujuan}`);
    }
  }
});

test('SKILL.md langsung ke Cepat jadi, dan tahap lain tetap bisa dicapai', () => {
  const skill = baca('skills/play-first/SKILL.md');
  assert.match(skill, /\| Selain itu \| Langsung ke jalan utama/);
  assert.match(skill, /Jangan menanyakan jalur, dan jangan menunjukkan daftar tahap di awal/);
  const tahap = baca('skills/play-first/references/per-tahap.md');
  for (const id of ['kebutuhan', 'tampilan', 'design-system', 'database', 'backend', 'frontend', 'sistem', 'tech-stack', 'kode', 'infra', 'operasional', 'asisten']) assert.ok(tahap.includes(`\`${id}\``), id);
});

test('peta: daftar tahap terlipat untuk pemula, dan terbuka untuk yang sudah belajar per tahap', () => {
  const PLAY = join(AKAR, 'contoh/toko-baju-lengkap/play');
  const simpanan = simpananBaru();
  const buka = () => bukaHalaman(PLAY, simpanan, 'peta.html').id.dalami.open;
  assert.equal(buka(), false);
  mainSampaiSelesai(bukaHalaman(join(PLAY, 'sistem'), simpanan), 0);
  assert.equal(buka(), true);
});
