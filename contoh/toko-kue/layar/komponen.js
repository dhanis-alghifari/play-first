// Lembar contoh: semua komponen toko dengan semua keadaannya, dibuat oleh kode yang sama dengan halaman asli.
// Nama komponen dan keadaannya harus sama dengan tabel di rancangan/design-system.md.
import { el, kerangkaBaris, kolom, kosong, pemberitahuan, pilihTanggal, status, tanya, tombol } from './alat.js';
import { kartuKue } from './rak.js';
import { barisPesanan } from './pesanan.js';
import { kotakHari } from './penjual.js';

const isi = document.getElementById('isi');
const aturan = [...document.styleSheets].flatMap((s) => [...s.cssRules]);

// "Ditekan" dan "fokus" biasanya hanya terlihat sekejap. Aturannya disalin dari gaya.css supaya bisa dilihat diam,
// jadi lembar ini tidak pernah punya rupa sendiri.
const salinan = new CSSStyleSheet();
for (const r of aturan) {
  for (const [asli, rupa] of [[':active', 'ditekan'], [':focus-visible', 'fokus']]) {
    if (r.selectorText?.includes(asli)) salinan.insertRule(`${r.selectorText.replaceAll(asli, `[data-rupa="${rupa}"]`)} { ${r.style.cssText} }`, salinan.cssRules.length);
  }
}
document.adoptedStyleSheets = [salinan];

const rupa = (nama, e) => { e.setAttribute('data-rupa', nama); return e; };
const contoh = (nama, e) => el('figure', { 'data-keadaan': nama }, el('figcaption', null, nama), e);
const bagian = (nama, luas, ...keadaan) => el('section', { 'data-komponen': nama }, el('h2', null, nama), el('div', { class: luas ? 'contoh luas' : 'contoh' }, keadaan));
// Menunggu yang tidak pernah selesai, supaya keadaannya bisa dilihat.
const menunggu = (teks, pilihan) => { const b = tombol(teks, pilihan, () => new Promise(() => {})); b.kerjakan(); return b; };

// ---------- Nilai dasar, dibaca dari token.css ----------
const token = aturan.filter((r) => r.selectorText === ':root').flatMap((r) => [...r.style].filter((n) => n.startsWith('--')).map((n) => [n, r.style.getPropertyValue(n).trim()]));
const nilai = (awal, gambar) => token.filter(([n]) => n.startsWith(`--${awal}-`)).map(([n, v]) => { const e = gambar(n, v); return el('figure', null, e, el('code', null, `${n.slice(awal.length + 3)} ${v}`)); });
const kotak = (kelas, sifat, teks) => (n) => { const e = el('div', { class: kelas }, teks); e.style.setProperty(sifat, `var(${n})`); return e; };

// ---------- Komponen ----------
const kue = { nama: 'Kue Ulang Tahun Cokelat', keterangan: 'Diameter 20 cm', harga: 250000, foto_url: '/layar/ikon.svg' };
const kartu = (ubahan, jumlah) => { let n = jumlah; return el('ul', null, kartuKue({ ...kue, ...ubahan }, { segera: true, jumlah: () => n, ubah: (x) => { n += x; } })); };
const hari = (keadaan, dipilih) => pilihTanggal([{ tanggal: '2026-12-26', keadaan }], dipilih && '2026-12-26', () => {});
const hariDitekan = hari('masih bisa');
rupa('ditekan', hariDitekan.querySelector('button'));
const isian = (nama, pilihan, pesan) => { const k = kolom(`contoh-${nama}`, 'Nama penerima', pilihan); if (pesan) k.tandai(pesan); return k; };
const isianFokus = isian('fokus');
rupa('fokus', isianFokus.kotak);
const label = (kode, tulisan) => status({ status: kode, tulisan_status: tulisan });
const kalender = (ubahan, pilihan = {}) => kotakHari({ tanggal: '2026-12-26', terisi: 4, batas: 20, libur: false, ...ubahan }, { lewat: false, dipilih: false, saatTekan() {}, ...pilihan });
const tombolBiasa = (teks, kelas) => [
  contoh('biasa', tombol(teks, { kelas })), contoh('ditekan', rupa('ditekan', tombol(teks, { kelas }))), contoh('fokus', rupa('fokus', tombol(teks, { kelas }))),
  contoh('menunggu', menunggu(teks, { kelas })), contoh('mati', tombol(teks, { kelas, disabled: true })),
];
const bulat = (sifat) => el('button', { type: 'button', class: 'bulat', 'aria-label': 'Tambah', ...sifat }, '+');

isi.replaceChildren(el('h1', null, 'Contoh komponen'), el('p', null, 'Semua bagian toko dengan semua keadaannya. Semuanya dibuat oleh kode yang sama dengan halaman asli, jadi kalau tokonya berubah, lembar ini ikut berubah.'),
  el('section', null, el('h2', null, 'Warna'), el('div', { class: 'contoh' }, nilai('warna', kotak('warna', 'background')))),
  el('section', null, el('h2', null, 'Huruf'), el('div', { class: 'contoh luas' }, nilai('huruf', (n, v) => (n === '--huruf-utama' ? el('p', null, 'Kue ulang tahun') : kotak('contoh-huruf', 'font-size', 'Kue ulang tahun')(n, v))))),
  el('section', null, el('h2', null, 'Jarak'), el('div', { class: 'contoh' }, nilai('jarak', kotak('contoh-jarak', 'width')))),
  el('section', null, el('h2', null, 'Sudut'), el('div', { class: 'contoh' }, nilai('sudut', kotak('contoh-sudut', 'border-radius')))),
  bagian('Tombol utama', false, tombolBiasa('Pesan')),
  bagian('Tombol kedua', false, tombolBiasa('Kembali', 'kedua')),
  bagian('Tombol yang menghapus', false, tombolBiasa('Batalkan pesanan', 'bahaya')),
  bagian('Tombol tambah dan kurang', false, contoh('biasa', bulat()), contoh('ditekan', rupa('ditekan', bulat())), contoh('mati', bulat({ disabled: true }))),
  bagian('Kartu kue', false, contoh('biasa', kartu({}, 0)), contoh('sudah dipilih', kartu({}, 2)), contoh('foto gagal', kartu({ foto_url: null }, 0)), contoh('memuat', el('div', { class: 'kartu abu' }))),
  bagian('Pilihan tanggal', false, contoh('biasa', hari('masih bisa')), contoh('ditekan', hariDitekan), contoh('dipilih', hari('masih bisa', true)), contoh('penuh', hari('penuh')), contoh('libur', hari('libur'))),
  bagian('Kolom isian', true, contoh('kosong', isian('kosong')), contoh('terisi', isian('terisi', { isi: 'Ani' })), contoh('fokus', isianFokus), contoh('salah', isian('salah', {}, 'Nama penerima belum diisi'))),
  bagian('Pesan', true, contoh('berhasil', pemberitahuan('Tersimpan.', 'berhasil')), contoh('gagal', pemberitahuan('Tidak tersambung ke toko. Periksa internet, lalu coba lagi')), contoh('keterangan', pemberitahuan('Kalau emailnya terdaftar, tautannya sudah kami kirim.', 'info'))),
  bagian('Penanda status', false, contoh('menunggu bayar', label('menunggu_bayar', 'Menunggu bayar')), contoh('diproses', label('pembayaran_diproses', 'Pembayaran diproses')), contoh('lunas', label('lunas', 'Lunas')), contoh('dikirim', label('dikirim', 'Dikirim')), contoh('batal', label('batal', 'Batal'))),
  bagian('Baris pesanan', true, contoh('biasa', el('ul', null, barisPesanan({ id: 1, untuk_tanggal: '2026-12-26', isi: [{ jumlah: 1, nama_produk: kue.nama }], total: 265000, status: 'lunas', tulisan_status: 'Lunas' }))), contoh('memuat', kerangkaBaris(1))),
  bagian('Daftar', true, contoh('kosong', kosong('Keranjang masih kosong', el('a', { class: 'tombol', href: '/' }, 'Lihat kue'))), contoh('gagal', el('div', { class: 'kosong' }, el('p', { class: 'kosong-judul' }, 'Daftar kue belum bisa dibuka'), tombol('Coba lagi', { kelas: 'kedua' })))),
  bagian('Kotak kalender', false, contoh('biasa', kalender()), contoh('ditekan', rupa('ditekan', kalender())), contoh('dipilih', kalender({}, { dipilih: true })), contoh('penuh', kalender({ terisi: 20 })), contoh('libur', kalender({ libur: true })), contoh('sudah lewat', kalender({}, { lewat: true }))),
  bagian('Pertanyaan', true, contoh('terbuka', tombol('Buka contohnya', { kelas: 'kedua' }, async () => { tanya({ judul: 'Batalkan pesanan ini?', isi: el('p', null, 'Pesanan yang batal tidak bisa dihidupkan lagi. Anda bisa memesan ulang.'), ya: 'Batalkan pesanan', bahaya: true }); }))));
