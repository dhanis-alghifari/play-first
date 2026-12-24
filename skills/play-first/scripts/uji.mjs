// Membaca kebutuhan di SPEC.md dan kasus uji di rancangan/uji.md.
// Dipakai siapkan.mjs untuk membuat halaman uji, dan check-rancangan.mjs untuk memeriksa cakupannya.

import { createHash } from 'node:crypto';

export const JENIS = ['positif', 'negatif', 'batas'];
const NAMA_LAIN = { positive: 'positif', negative: 'negatif', edge: 'batas', 'edge case': 'batas', 'kasus batas': 'batas' };

export const kosong = (sel) => !sel || /^(?:-|–|—|\.{3}|…|\?|todo|tbd|belum(?: diisi)?)$/i.test(sel);

// Tabel Markdown yang kolom pertamanya berjudul tertentu. Hasilnya baris berisi sel.
export function tabel(teks, kolomPertama) {
  const hasil = [];
  let aktif = false;
  for (const baris of (teks ?? '').split('\n')) {
    if (!/^\s*\|/.test(baris)) { aktif = false; continue; }
    const sel = baris.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((s) => s.trim());
    if (sel[0].toLowerCase() === kolomPertama.toLowerCase()) { aktif = true; continue; }
    if (aktif && !sel.every((s) => /^:?-+:?$/.test(s))) hasil.push(sel);
  }
  return hasil;
}

// Setiap baris "- FR-1: ..." atau "- NFR-4 Cepat: ...", dengan kalimatnya.
export function daftarKebutuhan(spec) {
  return [...(spec ?? '').matchAll(/^\s*[-*]\s+\**((?:N?FR)-\d+)\b\**\s*:?\s*(.*)$/gm)].map(([, id, teks]) => ({ id, teks: teks.replaceAll('**', '').trim() }));
}

const sidik = (isi) => createHash('sha256').update(JSON.stringify(isi)).digest('hex').slice(0, 6);

// Setiap kasus punya kode dari isinya. Kalau isinya diubah, kodenya ikut berubah dan kasusnya harus dimainkan lagi.
export function bacaKasus(teks) {
  return tabel(teks, 'Kebutuhan').map((sel) => {
    const [id, tulisan = '', keadaan = '', aksi = '', harus = '', jangan = ''] = sel.map((s) => s.replaceAll('\\|', '|'));
    const jenis = tulisan.toLowerCase();
    const isi = { id: id.replace(/[*`]/g, ''), jenis: NAMA_LAIN[jenis] ?? jenis, keadaan, aksi, harus, jangan };
    return { ...isi, kode: sidik(Object.values(isi)) };
  });
}
export const kodeKebutuhan = (kasus) => sidik(JENIS.map((j) => kasus.find((k) => k.jenis === j)?.kode));

// "Berhasil" atau "ditolak" saja belum bisa dicek. Hasilnya harus menyebut apa yang terlihat.
const terlaluPendek = (teks) => teks.split(/\s+/).length < 3;
const samakan = (teks) => teks.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export function cekKasus(kebutuhan, kasus) {
  const masalah = [];
  const dikenal = new Set(kebutuhan.map((k) => k.id));
  for (const k of kasus) {
    const nama = `${k.id || '(tanpa kebutuhan)'} ${k.jenis}`;
    if (!dikenal.has(k.id)) { masalah.push(`${nama}: kebutuhan itu tidak ada di SPEC.md`); continue; }
    if (!JENIS.includes(k.jenis)) { masalah.push(`${nama}: jenisnya harus positif, negatif, atau batas`); continue; }
    if ([k.keadaan, k.aksi, k.harus, k.jangan].some(kosong)) { masalah.push(`${nama}: masih ada kolom yang kosong`); continue; }
    if (terlaluPendek(k.harus)) masalah.push(`${nama}: "${k.harus}" belum bisa dicek. Sebutkan apa yang terlihat atau berubah`);
    if (samakan(k.harus) === samakan(k.jangan)) masalah.push(`${nama}: yang harus terjadi sama dengan yang tidak boleh terjadi`);
  }
  for (const { id } of kebutuhan) {
    const punya = kasus.filter((k) => k.id === id && JENIS.includes(k.jenis));
    const kurang = JENIS.filter((j) => !punya.some((k) => k.jenis === j));
    if (kurang.length) masalah.push(`${id} belum punya kasus ${kurang.join(', ')}`);
    for (const j of JENIS) if (punya.filter((k) => k.jenis === j).length > 1) masalah.push(`${id} punya lebih dari satu kasus ${j}. Sisakan yang paling penting, atau pecah kebutuhannya`);
    if (new Set(punya.map((k) => samakan(`${k.keadaan} ${k.aksi}`))).size < punya.length) masalah.push(`${id}: ada dua jenis kasus dengan keadaan dan langkah yang sama`);
  }
  return masalah;
}

// Baris yang disalin dari halaman uji: "- uji-FR-1: dimainkan positif, negatif, batas. (kode 1a2b3c)"
export function belumDimainkan(teks, kebutuhan, kasus) {
  const tercatat = new Map([...(teks ?? '').matchAll(/^[-*]\s+uji-(N?FR-\d+):\s*(?:dimainkan|played)\b.*\((?:kode|code)\s+([0-9a-f]{6})\)\s*$/gm)].map(([, id, kode]) => [id, kode]));
  return kebutuhan.map((k) => k.id).filter((id) => tercatat.get(id) !== kodeKebutuhan(kasus.filter((k) => k.id === id)));
}
