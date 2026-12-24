// Memeriksa isian dari luar. Yang tidak dikenal diabaikan, yang salah disebut nama kolomnya.
import { Tolak } from './galat.mjs';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Dihitung per huruf, jadi satu emoji sederhana dihitung satu. Database menghitung dengan cara yang sama.
const panjang = (teks) => [...teks].length;
const salah = (kolom, pesan) => new Tolak(400, 'isian_salah', pesan, { kolom });

export function teks(isi, kolom, { nama = kolom, maks = 200, min = 1, wajib = true } = {}) {
  const nilai = isi?.[kolom];
  if (nilai === undefined || nilai === null || (typeof nilai === 'string' && !nilai.trim())) {
    if (wajib) throw salah(kolom, `${nama} belum diisi`);
    return null;
  }
  // Database tidak bisa menyimpan huruf kosong (kode 0) dan emoji yang terpotong setengah.
  if (typeof nilai !== 'string' || nilai.includes('\0') || !nilai.isWellFormed()) throw salah(kolom, `${nama} tidak bisa dibaca`);
  const bersih = nilai.trim();
  if (panjang(bersih) < min) throw salah(kolom, `${nama} paling sedikit ${min} huruf`);
  if (panjang(bersih) > maks) throw salah(kolom, `${nama} paling panjang ${maks} huruf`);
  return bersih;
}
export function angka(isi, kolom, { nama = kolom, min = 0, maks = 1_000_000_000 } = {}) {
  const nilai = isi?.[kolom];
  if (!Number.isInteger(nilai) || nilai < min || nilai > maks) throw salah(kolom, `${nama} harus angka bulat dari ${min} sampai ${maks}`);
  return nilai;
}
export function yaTidak(isi, kolom, { nama = kolom } = {}) {
  if (typeof isi?.[kolom] !== 'boolean') throw salah(kolom, `${nama} harus ya atau tidak`);
  return isi[kolom];
}
export function email(isi) {
  const nilai = teks(isi, 'email', { nama: 'Email', maks: 254 });
  if (!/^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(nilai)) throw salah('email', 'Email belum lengkap');
  return nilai.toLowerCase();
}
// Password tidak dipangkas: spasi di ujungnya memang bagian dari password.
export function password(isi, { baru = false } = {}) {
  const nilai = isi?.password;
  if (typeof nilai !== 'string' || !nilai) throw salah('password', 'Password belum diisi');
  if (panjang(nilai) > 200) throw salah('password', 'Password paling panjang 200 huruf');
  if (baru && panjang(nilai) < 12) throw salah('password', 'Password paling sedikit 12 huruf');
  return nilai;
}
export function tanggal(isi, kolom = 'tanggal') {
  const nilai = isi?.[kolom];
  const cocok = typeof nilai === 'string' && /^20\d\d-\d\d-\d\d$/.test(nilai) && !Number.isNaN(Date.parse(nilai)) && new Date(nilai).toISOString().startsWith(nilai);
  if (!cocok) throw salah(kolom, 'Tanggal harus seperti 2026-12-31');
  return nilai;
}
export function kunci(isi, kolom) {
  if (typeof isi?.[kolom] !== 'string' || !UUID.test(isi[kolom])) throw salah(kolom, 'Tanda permintaan belum ada. Muat ulang halamannya');
  return isi[kolom].toLowerCase();
}
export function nomor(nilai, apa) {
  if (typeof nilai !== 'string' || !/^[1-9]\d{0,14}$/.test(nilai)) throw new Tolak(404, 'tidak_ditemukan', `${apa} tidak ditemukan`);
  return Number(nilai);
}
