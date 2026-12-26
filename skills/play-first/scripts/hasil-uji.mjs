#!/usr/bin/env node
// Mencocokkan hasil tes aplikasi asli dengan kasus di rancangan/uji.md, kejadian di SPEC.md, dan pengaman di rancangan/keamanan.md.
//   node hasil-uji.mjs <folder proyek> <file hasil tes>
// Hasil tesnya berbentuk TAP atau JUnit XML, dua bentuk yang bisa dibuat hampir semua alat tes.
// Skrip ini tidak menjalankan tes. Ia hanya membaca hasilnya, lalu menulis rancangan/hasil-uji.md.

import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dijalankanLangsung, jalankan } from './galat.mjs';
import { Salah } from './model.mjs';
import { JENIS, bacaKasus, tabel } from './uji.mjs';

const JENIS_INGGRIS = { positive: 'positif', negative: 'negatif', edge: 'batas' };
const dariXml = (s) => s.replace(/&(lt|gt|quot|apos|#39|amp);/g, (_, n) => ({ lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", amp: '&' })[n]);

export function bacaHasil(teks) {
  if (/^\s*<(\?xml|testsuite)/.test(teks)) {
    return [...teks.matchAll(/<testcase\b((?:"[^"]*"|'[^']*'|[^>"'])*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g)].map(([, sifat, isi = '']) => ({
      nama: dariXml(/\bname="([^"]*)"/.exec(sifat)?.[1] ?? ''),
      hasil: /<(failure|error)\b/.test(isi) ? 'gagal' : /<skipped\b/.test(isi) ? 'dilewati' : 'lulus',
    }));
  }
  return [...teks.matchAll(/^\s*(not )?ok\b(?: \d+)?(?: -)? (.*?)(?:\s+(?<!\\)#\s*(SKIP|TODO)\b.*)?$/gim)].map(([, tidak, nama, lewat]) => ({ nama: nama.replaceAll('\\#', '#'), hasil: lewat ? 'dilewati' : tidak ? 'gagal' : 'lulus' }));
}
// "FR-14 batas: ..." menjadi "FR-14 batas", dan "bayar-dua-kali: ..." menjadi "bayar-dua-kali".
// Awalan "sebagian" berarti tes itu belum membuktikan semuanya, misalnya karena layarnya belum ada.
export function kunciTes(nama) {
  const [, sebagian, sisa] = /^\s*(sebagian\s+|partial\s+)?(.*)$/is.exec(nama);
  const kasus = /^(N?FR-\d+)\s+(\w+)\s*:/i.exec(sisa);
  if (kasus) {
    const jenis = kasus[2].toLowerCase();
    return { kunci: `${kasus[1].toUpperCase()} ${JENIS_INGGRIS[jenis] ?? jenis}`, sebagian: Boolean(sebagian) };
  }
  return { kunci: /^([a-z0-9]+(?:-[a-z0-9]+)+)\s*:/.exec(sisa)?.[1] ?? null, sebagian: Boolean(sebagian) };
}
export function statusUntuk(kunci, tes) {
  const punya = tes.filter((t) => t.kunci === kunci);
  if (punya.some((t) => t.hasil === 'gagal')) return 'GAGAL';
  const lulus = punya.filter((t) => t.hasil === 'lulus');
  if (!lulus.length) return 'BELUM DIUJI';
  // LULUS hanya kalau ada tes yang membuktikan semuanya, dan tidak ada satu pun yang dilewati.
  return lulus.length < punya.length || lulus.every((t) => t.sebagian) ? 'BARU SEBAGIAN' : 'LULUS';
}
export function cocokkan({ spec, uji, keamanan, hasil }) {
  const tes = hasil.map((t) => ({ ...t, ...kunciTes(t.nama) }));
  const kode = (sel) => sel.replace(/[*`]/g, '').trim();
  const bagian = {
    kebutuhan: bacaKasus(uji).filter((k) => JENIS.includes(k.jenis)).map((k) => ({ kunci: `${k.id} ${k.jenis}`, isi: k.harus })),
    kejadian: tabel(spec, 'Kejadian').map((s) => ({ kunci: kode(s[0]), isi: s.at(-1) })),
    pengaman: tabel(keamanan, 'Pengaman').map((s) => ({ kunci: kode(s[0]), isi: s[2] ?? '', ditulis: kode(s.at(-1)) })),
  };
  for (const daftar of Object.values(bagian)) for (const b of daftar) b.status = statusUntuk(b.kunci, tes);
  const semua = Object.values(bagian).flat();
  const dikenal = new Set(semua.map((b) => b.kunci));
  return {
    ...bagian,
    semua,
    // Nomor yang salah ketik membuat sebuah kasus tampak belum diuji, jadi disebutkan.
    salahNama: tes.filter((t) => /^N?FR-/.test(t.kunci ?? '') && !dikenal.has(t.kunci)).map((t) => t.nama),
    gagalLain: tes.filter((t) => t.hasil === 'gagal' && !dikenal.has(t.kunci)).map((t) => t.nama),
    mengaku: bagian.pengaman.filter((p) => p.ditulis === 'LULUS' && p.status !== 'LULUS').map((p) => p.kunci),
  };
}

const URUTAN = ['LULUS', 'BARU SEBAGIAN', 'BELUM DIUJI', 'GAGAL'];
const hitung = (daftar) => URUTAN.map((s) => [s, daftar.filter((b) => b.status === s).length]);
export function tulis(h, { berkas, waktu }) {
  const baris = (nama, daftar) => `| ${nama} | ${hitung(daftar).map(([, n]) => n).join(' | ')} |`;
  const rinci = (judul, daftar) => `## ${judul}\n\n| Yang diuji | Harus terjadi | Hasil |\n|---|---|---|\n${daftar.map((b) => `| ${b.kunci} | ${b.isi.replaceAll('|', '\\|')} | ${b.status} |`).join('\n')}\n`;
  return `# Hasil uji aplikasi asli

Ditulis oleh play-first dari \`${berkas}\`, hasil tes ${waktu}. Jangan diubah dengan tangan. Jalankan tesnya lagi, lalu buat ulang file ini.

| | ${URUTAN.join(' | ')} |
|---|${URUTAN.map(() => '---').join('|')}|
${baris('Kasus kebutuhan', h.kebutuhan)}
${baris('Kejadian yang dimainkan', h.kejadian)}
${baris('Pengaman', h.pengaman)}

- **BARU SEBAGIAN:** ada bagian yang sudah dites, tetapi belum semuanya.
- **BELUM DIUJI:** belum ada tesnya, atau tesnya dilewati.

${rinci('Kasus kebutuhan', h.kebutuhan)}
${rinci('Kejadian yang dimainkan', h.kejadian)}
${rinci('Pengaman', h.pengaman)}`;
}

function utama([folder, berkas]) {
  const baca = (nama) => (existsSync(join(folder, nama)) ? readFileSync(join(folder, nama), 'utf8') : '');
  const berhenti = (pesan) => { throw new Salah(pesan, 2); };
  if (!folder || !berkas) berhenti('Pakai: node hasil-uji.mjs <folder proyek> <file hasil tes TAP atau JUnit XML>');
  if (!existsSync(berkas)) berhenti(`File hasil tes tidak ada: ${berkas}. Jalankan tesnya dulu.`);
  const hasil = bacaHasil(readFileSync(berkas, 'utf8'));
  if (!hasil.length) berhenti('Tidak ada satu tes pun di file itu. Bentuknya harus TAP atau JUnit XML.');
  if (!bacaKasus(baca('rancangan/uji.md')).length) berhenti('rancangan/uji.md belum ada atau belum berisi kasus.');

  const h = cocokkan({ spec: baca('SPEC.md'), uji: baca('rancangan/uji.md'), keamanan: baca('rancangan/keamanan.md'), hasil });
  const waktu = new Date(statSync(berkas).mtimeMs + 7 * 3_600_000).toISOString().slice(0, 16).replace('T', ' pukul ').replace(':', '.');
  writeFileSync(join(folder, 'rancangan/hasil-uji.md'), tulis(h, { berkas: berkas.split(/[\\/]/).at(-1), waktu: `${waktu} WIB` }));

  const laporan = [`${h.semua.length} hal yang harus dibuktikan: ${hitung(h.semua).map(([s, n]) => `${n} ${s}`).join(', ')}.`];
  const sebut = (judul, daftar) => daftar.length && laporan.push(`\n${judul}\n${daftar.map((x) => `- ${x}`).join('\n')}`);
  for (const s of ['GAGAL', 'BELUM DIUJI', 'BARU SEBAGIAN']) sebut(`${s}:`, h.semua.filter((b) => b.status === s).map((b) => `${b.kunci}: ${b.isi}`));
  sebut('Tes lain yang gagal:', h.gagalLain);
  sebut('Nama tes ini tidak cocok dengan kasus mana pun di rancangan/uji.md:', h.salahNama);
  sebut('Tertulis LULUS di rancangan/keamanan.md, tetapi tesnya tidak membuktikannya:', h.mengaku);
  laporan.push('\nTersimpan di rancangan/hasil-uji.md');
  const buruk = h.semua.some((b) => b.status === 'GAGAL') || h.gagalLain.length || h.salahNama.length || h.mengaku.length;
  return { kode: buruk ? 1 : 0, laporan };
}

if (dijalankanLangsung(import.meta.url)) jalankan(utama);
