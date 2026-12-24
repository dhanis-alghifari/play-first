// Halaman toko: file di folder layar/ dan alamat yang membukanya. Isinya sama untuk semua orang.
// Data pribadi tidak pernah ada di sini. Halaman memintanya sendiri lewat pintu yang dijaga.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

export const HALAMAN = [
  '/', '/keranjang', '/pesanan-saya', '/pesanan-saya/{id}', '/akun-saya',
  '/masuk', '/daftar', '/lupa-password', '/password-baru',
  '/atur/kue', '/atur/jadwal', '/atur/yang-dibuat', '/atur/pesanan',
];
const POLA = HALAMAN.map((h) => new RegExp(`^${h.replace(/\{\w+\}/g, '[^/]+')}$`));
const JENIS = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', svg: 'image/svg+xml' };
// Hanya kode dari toko ini yang boleh berjalan, dan halaman hanya boleh berbicara dengan toko ini.
const ATURAN = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

const folder = new URL('../../layar/', import.meta.url);
const BERKAS = new Map(readdirSync(folder).filter((n) => JENIS[n.split('.').at(-1)]).map((nama) => {
  const isi = readFileSync(new URL(nama, folder));
  return [nama, { isi, kecil: gzipSync(isi), jenis: JENIS[nama.split('.').at(-1)], tanda: `"${createHash('sha256').update(isi).digest('base64url').slice(0, 20)}"` }];
}));

export function cariHalaman({ method, url, headers }, { latihan = false } = {}) {
  if (method !== 'GET') return null;
  const pathname = URL.parse(url, 'http://toko')?.pathname;
  if (!pathname) return null;
  const nama = pathname.startsWith('/layar/') ? pathname.slice(7) : POLA.some((p) => p.test(pathname)) ? 'index.html' : null;
  // Lembar contoh komponen hanya untuk yang membangun toko, jadi tidak dibuka di toko sungguhan.
  const berkas = nama && (latihan || !nama.startsWith('komponen.')) && BERKAS.get(nama);
  if (!berkas) return null;
  // Browser boleh menyimpan, tetapi bertanya dulu apakah ada versi baru.
  const kepala = { 'content-type': berkas.jenis, 'cache-control': 'no-cache', etag: berkas.tanda, vary: 'accept-encoding', 'content-security-policy': ATURAN };
  if (headers['if-none-match'] === berkas.tanda) return { status: 304, kepala };
  if (!/\bgzip\b/.test(headers['accept-encoding'] ?? '')) return { status: 200, kepala, isi: berkas.isi };
  return { status: 200, kepala: { ...kepala, 'content-encoding': 'gzip' }, isi: berkas.kecil };
}
