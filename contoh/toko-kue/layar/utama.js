// Memilih halaman dari alamatnya, dan menggambar bagian atas yang sama di semua halaman.
import { bacaKeranjang, el, ingatan, jumlahKeranjang, kenali, pergi } from './alat.js';
import { rak } from './rak.js';

const muat = (berkas, nama) => async (...isi) => (await import(`./${berkas}.js`))[nama](...isi);
const HALAMAN = [
  ['/', 'Kue', rak],
  ['/keranjang', 'Keranjang', muat('keranjang', 'keranjang')],
  ['/pesanan-saya', 'Pesanan saya', muat('pesanan', 'pesananSaya')],
  ['/pesanan-saya/{id}', 'Pesanan', muat('pesanan', 'satuPesanan')],
  ['/masuk', 'Masuk', muat('akun', 'masuk')],
  ['/daftar', 'Daftar', muat('akun', 'daftar')],
  ['/lupa-password', 'Lupa password', muat('akun', 'lupaPassword')],
  ['/password-baru', 'Password baru', muat('akun', 'passwordBaru')],
  ['/akun-saya', 'Akun saya', muat('akun', 'akunSaya')],
  ['/atur/pesanan', 'Semua pesanan', muat('penjual', 'semuaPesanan')],
  ['/atur/yang-dibuat', 'Yang harus dibuat', muat('penjual', 'yangDibuat')],
  ['/atur/jadwal', 'Atur jadwal', muat('penjual', 'aturJadwal')],
  ['/atur/kue', 'Atur kue', muat('penjual', 'aturKue')],
].map(([alamat, judul, gambar]) => ({ judul, gambar, pola: new RegExp(`^${alamat.replace('{id}', '(?<id>[^/]+)')}$`) }));

const [kepala, isi, bawah] = ['kepala', 'isi', 'bawah'].map((id) => document.getElementById(id));

function gambarKepala() {
  const jumlah = jumlahKeranjang(bacaKeranjang());
  const tautan = (href, tulisan, ...sisa) => el('a', { href, 'aria-current': location.pathname === href || (href !== '/' && location.pathname.startsWith(`${href}/`)) ? 'page' : null }, tulisan, sisa);
  const penjual = ingatan.orang?.peran === 'penjual';
  kepala.replaceChildren(el('div', { class: 'lebar' }, el('a', { class: 'merek', href: '/' }, 'Dapur Manis'),
    el('nav', { 'aria-label': 'Menu utama' },
      penjual ? null : tautan('/keranjang', 'Keranjang', jumlah ? el('span', { class: 'jumlah' }, String(jumlah)) : null),
      penjual ? null : ingatan.orang && tautan('/pesanan-saya', 'Pesanan'),
      ingatan.orang === undefined ? null : ingatan.orang ? tautan('/akun-saya', 'Akun') : tautan('/masuk', 'Masuk'))),
  penjual ? el('nav', { class: 'menu-penjual', 'aria-label': 'Menu penjual' }, el('div', { class: 'lebar' }, tautan('/atur/pesanan', 'Pesanan'), tautan('/atur/yang-dibuat', 'Yang dibuat'), tautan('/atur/jadwal', 'Jadwal'), tautan('/atur/kue', 'Kue'))) : '');
}

let giliran = 0;
async function buka({ kembali = false } = {}) {
  giliran += 1;
  const ini = giliran;
  const halaman = HALAMAN.find((h) => h.pola.test(location.pathname));
  document.title = `${halaman?.judul ?? 'Halaman tidak ditemukan'} | Dapur Manis`;
  bawah.replaceChildren();
  gambarKepala();
  // Keranjang dan pesanan dibaca dari atas ke bawah, jadi lebarnya dibatasi di laptop.
  const ringkas = /^\/(keranjang|pesanan-saya)/.test(location.pathname);
  const wadah = el('div', { class: ringkas ? 'lebar ringkas' : 'lebar' });
  isi.replaceChildren(wadah);
  if (!kembali) scrollTo(0, 0);
  if (ini > 1) isi.focus({ preventScroll: true });
  const konteks = {
    wadah, bawah, kueri: new URLSearchParams(location.search), param: halaman?.pola.exec(location.pathname).groups ?? {},
    // Halaman yang sudah ditinggalkan tidak boleh menggambar lagi.
    masihDiSini: () => ini === giliran,
  };
  try {
    await halaman.gambar(konteks);
  } catch (galat) {
    console.error(galat);
    if (ini === giliran) wadah.replaceChildren(el('div', { class: 'kosong', role: 'alert' }, el('p', { class: 'kosong-judul' }, 'Halaman belum bisa dibuka'), el('button', { type: 'button', class: 'kedua', onclick: () => location.reload() }, 'Coba lagi')));
  }
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.origin !== location.origin || a.getAttribute('href').startsWith('#')) return;
  e.preventDefault();
  pergi(a.href);
});
addEventListener('pindah', () => buka());
addEventListener('popstate', () => buka({ kembali: true }));
addEventListener('keranjang', gambarKepala);
addEventListener('orang', gambarKepala);
// Halaman yang dihidupkan lagi oleh tombol kembali di browser bisa berisi data lama, jadi dimuat ulang.
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
kenali().then(gambarKepala);
buka();
