// Keputusan yang belum dibuat pengguna, diisi dengan saran. Dipakai jalur "Cepat jadi".
// Aturan wajib tetap ditulis "aturan wajib", sisanya "ikut saran", supaya jelas mana yang bukan pilihan pengguna.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { ASET, buatModel, buatModelCepat } from './model.mjs';
import { NAMA_LANJUTAN, TAHAP, folderTahap, idHalaman } from './tahap.mjs';

const POLA = /^[-*]\s+([^\s:]+):\s*(?:dipilih pengguna|ikut saran|aturan wajib|chosen by the user|recommendation used|mandatory rule)(?!\w)(.*)$/gim;
export function keputusan(spec) {
  return new Map([...(spec ?? '').matchAll(POLA)].map((c) => [c[1], c[2]]));
}
// Kartu yang harus ada sekarang: kartu pokok, dan kartu yang ditandai wajib di SPEC.md.
export const wajibSekarang = (kartu, tercatat) => kartu.pokok || /^\.?\s*(?:Wajib sekarang|Must have now)\b/i.test(tercatat.get(kartu.id) ?? '');

const TEMPAT = { wajib: 'Wajib sekarang', nanti: 'Nanti', tidak: 'Tidak perlu' };
const disarankan = (daftar) => daftar?.find((x) => x.saran);

// Model milik proyek dipakai kalau sudah ada, karena isinya mungkin sudah disesuaikan.
function model(folder, toko, tahap, berkas, pilihan) {
  const lokasi = join(folder, folderTahap(tahap.id), berkas);
  const konteks = vm.createContext({});
  vm.runInContext(existsSync(lokasi) ? readFileSync(lokasi, 'utf8') : buatModel(toko, tahap, pilihan), konteks, { filename: lokasi, timeout: 5000 });
  return konteks.PlayModel ?? konteks.PlayPilihan ?? konteks.PlayPilah ?? konteks.PlayDesain ?? konteks.PlayRancang;
}

// Setiap baris berisi [cara, kalimat]. T menerjemahkan potongannya, sama seperti di halaman permainan.
function barisKejadian(k, T) {
  const saran = disarankan(k.pilihan);
  if (!k.wajib) return ['ikut saran', saran ? `${T(saran.judul)}.` : T(k.aturan)];
  return ['aturan wajib', T(k.aturan) + (saran ? ` ${T('Pilihan: ')}${T(saran.judul)} (${T('ikut saran')}).` : '')];
}
// jawaban: pilihan untuk pertanyaan sebelumnya, karena sebagian saran bergantung padanya.
function barisPertanyaan(p, T, jawaban, tercatat) {
  const id = typeof p.saran === 'function' ? p.saran(jawaban) : p.saran;
  const pilihan = p.opsi.find((o) => o.id === id);
  jawaban[p.id] = (p.opsi.find((o) => [o.judul, T(o.judul)].some((judul) => tercatat.get(p.id)?.includes(judul))) ?? pilihan).id;
  return ['ikut saran', `${T(pilihan.judul)}${p.warna ? ` (${pilihan.id})` : ''}.`];
}

// Mengembalikan [{ tahap, id, cara, kalimat }] untuk sepuluh tahap inti.
function semuaSaran(folder, toko, tercatat) {
  const T = penerjemah(toko);
  const hasil = [];
  let kartu = [];
  for (const tahap of TAHAP.filter((t) => !t.tambahan)) {
    const tambah = (id, [cara, kalimat]) => hasil.push({ tahap: T(tahap.nama), id, cara: T(cara), kalimat });
    const utama = model(folder, toko, tahap, 'model.js');
    utama.kejadian?.forEach((k) => tambah(k.id, barisKejadian(k, T)));
    const jawaban = {};
    utama.pertanyaan?.forEach((p) => tambah(p.id, barisPertanyaan(p, T, jawaban, tercatat)));
    utama.langkah?.filter((l) => l.id).forEach((l) => tambah(l.id, barisKejadian(l, T)));
    if (!tahap.lanjutan) continue;
    const isi = tahap.isiLanjutan ?? tahap.lanjutan;
    const dua = model(folder, toko, tahap, `${tahap.lanjutan}.js`, { isi, nama: NAMA_LANJUTAN[tahap.lanjutan] });
    if (isi === 'pilah') {
      ({ kartu } = dua);
      for (const k of kartu) tambah(k.id, [k.pokok ? 'aturan wajib' : 'ikut saran', `${T(TEMPAT[k.pokok ? 'wajib' : k.saran])}. ${T(k.oleh)}: ${T(k.judul)}.`]);
      for (const u of dua.ukuran) tambah(u.id, [u.wajib ? 'aturan wajib' : 'ikut saran', `${T(u.wajib ? u.kalimat : disarankan(u.opsi).kalimat)}.`]);
    } else if (dua.langkah) {
      dua.langkah.filter((l) => l.id).forEach((l) => tambah(l.id, barisKejadian(l, T)));
    } else if (isi === 'galeri') {
      // Kartu yang belum tercatat mengikuti sarannya, jadi halamannya juga.
      const perlu = kartu.filter((k) => (tercatat.has(k.id) ? wajibSekarang(k, tercatat) : k.pokok || k.saran === 'wajib'));
      for (const nama of new Set(perlu.map((k) => k.halaman))) tambah(idHalaman(nama), ['ikut saran', `${T(nama)}: ${T('isi dan urutannya memakai saran')}.`]);
    } else {
      for (const k of dua.kejadian) tambah(k.id, ['ikut saran', `${T(k.komponen)}: ${T(disarankan(k.opsi).judul)}.`]);
    }
  }
  return hasil;
}

// Toko berbahasa Inggris mendapat baris berbahasa Inggris, dengan kamus yang sama seperti halamannya.
function penerjemah(toko) {
  if (toko.bahasa !== 'en') return (teks) => teks;
  const konteks = vm.createContext({ location: { search: '?lang=en' } });
  vm.runInContext(readFileSync(join(ASET, 'bahasa.js'), 'utf8'), konteks);
  return konteks.Bahasa.T;
}

// Aplikasi yang bukan toko: kejadian yang tidak dimainkan, mutu, dan awal design system. Semuanya dari play/aplikasi.json.
const GAYA = [['huruf', 'Bersih'], ['sudut', 'Lembut'], ['jarak', 'Lega']];
function saranAplikasi(aplikasi) {
  const T = penerjemah(aplikasi);
  const konteks = vm.createContext({});
  vm.runInContext(buatModelCepat(aplikasi, true), konteks, { timeout: 5000 });
  const { lainnya, mutu } = konteks.PlayModel;
  const baris = (tahap, id, cara, kalimat) => ({ tahap: T(tahap), id, cara: T(cara), kalimat });
  const kejadian = (awalan) => lainnya.filter((k) => k.id.startsWith('aman-') === awalan);
  return [
    ...mutu.map((m) => baris('Kebutuhan', m.id, m.wajib ? 'aturan wajib' : 'ikut saran', `${T(m.kalimat)}.`)),
    baris('Design system', 'warna-utama', 'ikut saran', `${aplikasi.warna}.`),
    ...GAYA.map(([id, isi]) => baris('Design system', id, 'ikut saran', `${T(isi)}.`)),
    baris('Design system', 'gaya-kebiasaan', 'aturan wajib', T('Cari dulu di design system, tambahkan kalau belum ada, baru susun halamannya.')),
    ...kejadian(false).map((k) => baris('Database', k.id, ...barisKejadian(k, T))),
    ...kejadian(true).map((k) => baris('Backend', k.id, ...barisKejadian(k, T))),
  ];
}

const bacaSpec = (folder) => (existsSync(join(folder, 'SPEC.md')) ? readFileSync(join(folder, 'SPEC.md'), 'utf8') : '');
export function belumDicatat(folder, toko, umum, spec = bacaSpec(folder)) {
  const tercatat = keputusan(spec);
  return (umum ? saranAplikasi(toko) : semuaSaran(folder, toko, tercatat)).filter((s) => !tercatat.has(s.id));
}

export function saranBelumDicatat(folder, toko, umum) {
  const baris = [];
  let tahap = '';
  for (const s of belumDicatat(folder, toko, umum)) {
    if (s.tahap !== tahap) baris.push(...(tahap ? [''] : []), `**${s.tahap}**`);
    tahap = s.tahap;
    baris.push(`- ${s.id}: ${s.cara}. ${s.kalimat}`);
  }
  return baris.length ? baris : ['Semua keputusan sudah tercatat di SPEC.md'];
}
