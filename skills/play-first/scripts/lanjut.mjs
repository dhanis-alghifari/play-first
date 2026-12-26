// Menjawab satu pertanyaan: sudah sampai mana, dan apa satu langkah berikutnya?
// Pakai: node lanjut.mjs <folder proyek>
//        node lanjut.mjs <folder proyek> catat <nomor langkah> dikerjakan
//        node lanjut.mjs <folder proyek> catat <nomor langkah> siap
//        node lanjut.mjs <folder proyek> catat <nomor langkah> selesai "<kata pengguna setelah mencoba>"
//
// Langkah membangun ditulis di rancangan/langkah.md setelah pengguna setuju membangun.
// Sebuah langkah baru siap dicoba kalau tiga kasus dari setiap kebutuhannya LULUS di rancangan/hasil-uji.md,
// dan baru selesai setelah pengguna sendiri mencobanya.
// Kode keluar 0 = berhasil, 1 = ada yang harus diperbaiki.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dijalankanLangsung, jalankan } from './galat.mjs';
import { Salah, bacaAplikasi, bacaToko, punyaToko } from './model.mjs';
import { JENIS, daftarKebutuhan, kosong, tabel } from './uji.mjs';

const BERKAS = 'rancangan/langkah.md';
const HASIL = 'rancangan/hasil-uji.md';
const KEADAAN = { belum: '·', dikerjakan: '▶', siap: '▶', selesai: '✓' };
const TULISAN = { dikerjakan: ' (sedang dibuat)', siap: ' (siap kamu coba)' };
const PALING_BANYAK = 3;

const baca = (folder, nama) => (existsSync(join(folder, nama)) ? readFileSync(join(folder, nama), 'utf8') : null);
const kebutuhanDi = (sel) => sel.match(/\bN?FR-\d+\b/g) ?? [];

export function bacaLangkah(teks) {
  return tabel(teks, 'Langkah').map(([nama, kebutuhan = '', coba = '', keadaan = '', kata = '']) => ({ nama, kebutuhan: kebutuhanDi(kebutuhan), coba, keadaan: keadaan.toLowerCase() || 'belum', kata }));
}
export function cekLangkah(langkah, spec) {
  const masalah = [];
  const dipakai = new Map();
  if (!langkah.length) return [`${BERKAS} belum berisi tabel "| Langkah | Kebutuhan | Cara mencoba | Keadaan | Kata pengguna |"`];
  langkah.forEach((l, i) => {
    const sebut = `langkah ${i + 1} (${l.nama})`;
    if (!(l.keadaan in KEADAAN)) masalah.push(`${sebut}: keadaannya harus ${Object.keys(KEADAAN).join(', ')}`);
    if (kosong(l.coba)) masalah.push(`${sebut}: belum menyebut cara mencobanya`);
    if (l.kebutuhan.filter((k) => k.startsWith('FR')).length > PALING_BANYAK) masalah.push(`${sebut}: terlalu besar. Paling banyak ${PALING_BANYAK} FR, supaya cepat bisa dicoba`);
    if (l.keadaan === 'selesai' && kosong(l.kata)) masalah.push(`${sebut}: ditulis selesai, tetapi belum ada kata pengguna setelah mencoba`);
    for (const k of l.kebutuhan) {
      if (dipakai.has(k)) masalah.push(`${k} ada di dua langkah: ${dipakai.get(k)} dan ${l.nama}`);
      dipakai.set(k, l.nama);
    }
  });
  const ada = daftarKebutuhan(spec).map((k) => k.id);
  const tertinggal = ada.filter((k) => k.startsWith('FR') && !dipakai.has(k));
  if (tertinggal.length) masalah.push(`belum masuk langkah mana pun: ${tertinggal.join(', ')}`);
  const asing = [...dipakai.keys()].filter((k) => !ada.includes(k));
  if (asing.length) masalah.push(`tidak ada di SPEC.md: ${asing.join(', ')}`);
  const terbuka = langkah.filter((l) => ['dikerjakan', 'siap'].includes(l.keadaan));
  if (terbuka.length > 1) masalah.push(`hanya satu langkah yang boleh terbuka. Sekarang: ${terbuka.map((l) => l.nama).join(', ')}`);
  return masalah;
}
// Kasus dari kebutuhan langkah ini yang belum terbukti.
export function belumTerbukti({ kebutuhan }, hasil) {
  const status = new Map([...(hasil ?? '').matchAll(/^\| ((?:N?FR)-\d+ \w+) \|.*\| ([A-Z ]+) \|$/gm)].map(([, kunci, s]) => [kunci, s]));
  return kebutuhan.flatMap((k) => JENIS.map((j) => `${k} ${j}`)).filter((kunci) => status.get(kunci) !== 'LULUS').map((kunci) => `${kunci} ${status.get(kunci) ?? 'BELUM DIUJI'}`);
}

const untukClaude = (...baris) => ['', '--- hanya untuk Claude, jangan ditunjukkan ---', ...baris];
function namaAplikasi(folder) {
  try { return (punyaToko(folder) ? bacaToko(folder) : bacaAplikasi(folder)).nama; } catch { return 'Aplikasimu'; }
}

function rancangan(folder) {
  if (baca(folder, 'SPEC.md') === null) {
    if (!existsSync(join(folder, 'play/cepat/index.html'))) return ['Belum ada rancangan di folder ini.', '', 'Berikutnya: ceritakan aplikasi yang kamu mau dalam satu atau dua kalimat.', ...untukClaude('Ikuti Jalan utama di SKILL.md.')];
    return [`${namaAplikasi(folder)}`, 'Permainannya sudah siap, dan menunggu keputusanmu.', '', 'Berikutnya: buka play/cepat/index.html, mainkan lima kejadiannya, tekan "Salin keputusan saya", lalu tempel di chat.', ...untukClaude('Kalau keputusannya sudah ditempel, lanjutkan langkah 3 di panduan jalurnya.')];
  }
  const { status, stdout } = spawnSync(process.execPath, [fileURLToPath(new URL('./check-rancangan.mjs', import.meta.url)), folder], { encoding: 'utf8' });
  if (status === 0) return null;
  const kurang = (stdout ?? '').split('\n').filter((b) => /^(?:DITOLAK|BELUM SELESAI)/.test(b));
  const bagian = /^BELUM SELESAI: .* tahap\. Berikutnya: (.+)$/m.exec(stdout ?? '')?.[1];
  if (status === 2 && bagian) return [namaAplikasi(folder), 'Rancangannya sedang disusun, satu bagian setiap kali.', '', `Berikutnya: mainkan bagian ${bagian}.`, ...untukClaude(...kurang)];
  return [namaAplikasi(folder), 'Rancangannya sedang dilengkapi. Aplikasinya belum mulai dibuat.', '', 'Berikutnya: Claude melengkapi yang masih kurang. Kamu baru perlu menjawab kalau ada pertanyaan.', ...untukClaude(...kurang)];
}

function tunjukkan(folder) {
  const teks = baca(folder, BERKAS);
  if (teks === null) {
    const belum = rancangan(folder);
    if (belum) return { kode: 0, laporan: belum };
    const sudahDibangun = baca(folder, HASIL) !== null;
    return { kode: 0, laporan: sudahDibangun
      ? [namaAplikasi(folder), 'Rancangannya selesai, dan aplikasinya sudah mulai dibuat.', '', 'Berikutnya: Claude menyusun daftar langkahnya dari yang sudah ada.', ...untukClaude(`Tulis ${BERKAS} sesuai references/langkah.md. Yang belum dicoba pengguna tidak boleh ditulis selesai.`)]
      : [namaAplikasi(folder), 'Rancangannya selesai. Aplikasinya belum mulai dibuat.', '', 'Berikutnya: bilang "bangun" kalau rancangannya sudah cocok, atau sebutkan yang mau diganti.', ...untukClaude(`Setelah pengguna setuju, tulis ${BERKAS} sesuai references/langkah.md.`)] };
  }
  const langkah = bacaLangkah(teks);
  const masalah = cekLangkah(langkah, baca(folder, 'SPEC.md'));
  if (masalah.length) throw new Salah(`${BERKAS} perlu diperbaiki:\n- ${masalah.join('\n- ')}`);
  const hasil = baca(folder, HASIL);
  const jadi = langkah.filter((l) => l.keadaan === 'selesai').length;
  const rusak = langkah.filter((l) => ['siap', 'selesai'].includes(l.keadaan)).map((l) => ({ l, kurang: belumTerbukti(l, hasil) })).filter((x) => x.kurang.length);
  const kini = langkah.findIndex((l) => ['dikerjakan', 'siap'].includes(l.keadaan));
  const depan = kini >= 0 ? kini : langkah.findIndex((l) => l.keadaan === 'belum');
  const l = langkah[depan];
  const berikut = rusak.length ? `Berikutnya: Claude memperbaiki dulu "${rusak[0].l.nama}", karena tesnya tidak lagi lulus semua.`
    : !l ? 'Semua yang direncanakan sudah jadi. Berikutnya: coba dari awal sampai akhir seperti pengguna sungguhan, atau sebutkan yang mau ditambah.'
      : l.keadaan === 'siap' ? `Berikutnya: ${l.coba.replace(/\.$/, '')}. Lalu ceritakan hasilnya, termasuk yang terasa aneh.`
        : l.keadaan === 'dikerjakan' ? `Berikutnya: Claude menyelesaikan "${l.nama}", lalu kamu mencobanya.`
          : `Berikutnya: "${l.nama}". Bilang "lanjut" untuk mulai.`;
  const arahan = rusak.length ? rusak.map((x) => `${x.l.nama}: ${x.kurang.join('; ')}`)
    : !l ? ['Bahas yang masih BARU SEBAGIAN dan BELUM DIUJI di rancangan/hasil-uji.md sebelum dibuka untuk orang lain.']
      : [`Langkah ${depan + 1}, kebutuhan: ${l.kebutuhan.join(', ') || 'tidak ada'}. Ikuti references/langkah.md. Jangan mengerjakan langkah lain.`];
  return { kode: rusak.length ? 1 : 0, laporan: [
    namaAplikasi(folder), `Sudah jadi: ${jadi} dari ${langkah.length}`, '',
    ...langkah.map((x) => `${rusak.some((r) => r.l === x) ? '!' : KEADAAN[x.keadaan]} ${x.nama}${rusak.some((r) => r.l === x) ? ' (perlu diperbaiki)' : TULISAN[x.keadaan] ?? ''}`),
    '', berikut, ...untukClaude(...arahan),
  ] };
}

function catat(folder, [nomor, keadaan, ...sisa]) {
  const teks = baca(folder, BERKAS);
  if (teks === null) throw new Salah(`${BERKAS} belum ada`);
  const langkah = bacaLangkah(teks);
  const l = langkah[Number(nomor) - 1];
  if (!l) throw new Salah(`Langkah ${nomor} tidak ada. Pilih 1 sampai ${langkah.length}`);
  if (!['dikerjakan', 'siap', 'selesai'].includes(keadaan)) throw new Salah('Keadaannya: dikerjakan, siap, atau selesai');
  const kata = sisa.join(' ').replace(/\s+/g, ' ').replaceAll('|', '/').trim();
  const kurang = keadaan === 'dikerjakan' ? [] : belumTerbukti(l, baca(folder, HASIL));
  if (kurang.length) throw new Salah(`"${l.nama}" belum boleh ditulis ${keadaan}. Yang belum LULUS:\n- ${kurang.join('\n- ')}`);
  if (keadaan === 'selesai' && l.keadaan !== 'siap') throw new Salah(`"${l.nama}" harus siap dan dicoba pengguna dulu`);
  if (keadaan === 'selesai' && kosong(kata)) throw new Salah('Tulis kata pengguna setelah mencobanya. Kalau pengguna belum mencoba, langkahnya belum selesai');
  if (keadaan === 'siap' && l.keadaan !== 'dikerjakan') throw new Salah(`"${l.nama}" belum dikerjakan`);
  const terlewat = langkah.slice(0, Number(nomor) - 1).find((x) => x.keadaan !== 'selesai');
  if (keadaan === 'dikerjakan' && terlewat) throw new Salah(`Selesaikan "${terlewat.nama}" dulu. Kalau urutannya mau diganti, pindahkan barisnya setelah pengguna setuju`);
  Object.assign(l, { keadaan, kata });
  const masalah = cekLangkah(langkah, baca(folder, 'SPEC.md'));
  if (masalah.length) throw new Salah(`${BERKAS} perlu diperbaiki:\n- ${masalah.join('\n- ')}`);
  let ke = 0;
  let didalam = false;
  writeFileSync(join(folder, BERKAS), teks.split('\n').map((baris) => {
    if (!/^\s*\|/.test(baris)) { didalam = false; return baris; }
    const sel = baris.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((s) => s.trim());
    if (sel[0].toLowerCase() === 'langkah') { didalam = true; return baris; }
    if (!didalam || sel.every((s) => /^:?-+:?$/.test(s))) return baris;
    ke += 1;
    return ke === Number(nomor) ? `| ${sel[0]} | ${sel[1]} | ${sel[2]} | ${keadaan} | ${kata || '-'} |` : baris;
  }).join('\n'));
  return tunjukkan(folder);
}

if (dijalankanLangsung(import.meta.url)) {
  jalankan(([folder, perintah, ...sisa]) => {
    if (!folder || (perintah && (perintah !== 'catat' || sisa.length < 2))) throw new Salah('Pakai: node lanjut.mjs <folder proyek>\n       node lanjut.mjs <folder proyek> catat <nomor> dikerjakan|siap|selesai ["kata pengguna"]');
    return perintah ? catat(folder, sisa) : tunjukkan(folder);
  });
}
