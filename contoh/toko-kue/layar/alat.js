// Alat yang dipakai semua halaman: membuat elemen, berbicara dengan backend, dan menyimpan di HP.

// Semua tulisan dipasang sebagai teks, jadi tulisan pembeli tidak pernah menjadi kode.
export function el(tag, sifat, ...anak) {
  const e = document.createElement(tag);
  for (const [nama, nilai] of Object.entries(sifat ?? {})) {
    if (nilai === undefined || nilai === null || nilai === false) continue;
    if (nama.startsWith('on')) e.addEventListener(nama.slice(2), nilai);
    else if (nama === 'value') e.value = nilai;
    else e.setAttribute(nama, nilai === true ? '' : nilai);
  }
  e.append(...anak.flat(9).filter((a) => a !== null && a !== undefined && a !== false));
  return e;
}

export const rupiah = (n) => `Rp${n.toLocaleString('id-ID')}`;
// Tanggal kirim adalah tanggal, bukan jam. Dibaca sebagai UTC supaya tidak bergeser di HP mana pun.
const bentuk = (pilihan) => (t) => new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', ...pilihan }).format(new Date(`${t}T00:00:00Z`));
export const tanggalPanjang = bentuk({ weekday: 'long', day: 'numeric', month: 'long' });
export const tanggalPendek = bentuk({ weekday: 'short', day: 'numeric', month: 'short' });
export const hariPendek = bentuk({ weekday: 'short' });
export const angkaTanggal = bentuk({ day: 'numeric' });
export const bulanPendek = bentuk({ month: 'short' });
export const bulanPanjang = bentuk({ month: 'long', year: 'numeric' });
// Jam selalu jam toko, walaupun HP pembeli di zona waktu lain.
export const jamToko = (iso) => `${new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso))} WIB`;
export const hariIniDiToko = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());

// Pindah halaman tanpa memuat ulang. utama.js yang mendengarkan.
export function pergi(alamat, { ganti = false } = {}) {
  history[ganti ? 'replaceState' : 'pushState'](null, '', alamat);
  dispatchEvent(new Event('pindah'));
}

export async function minta(cara, jalan, isi) {
  let jawaban;
  let badan;
  try {
    jawaban = await fetch(jalan, { method: cara, headers: isi && { 'content-type': 'application/json' }, body: isi && JSON.stringify(isi) });
    badan = await jawaban.json();
  } catch {
    throw { kode: 'putus', pesan: 'Tidak tersambung ke toko. Periksa internet, lalu coba lagi' };
  }
  if (jawaban.ok) return badan;
  if (badan.kode === 'belum_masuk') {
    ingatan.orang = null;
    pergi(`/masuk?kembali=${encodeURIComponent(location.pathname + location.search)}`, { ganti: true });
  }
  throw badan;
}

// Ingatan layar. Hilang saat halaman dimuat ulang.
export const ingatan = { orang: undefined, kontak: '' };
export async function kenali() {
  if (ingatan.orang === undefined) {
    // Kalau gagal, halaman tetap terbuka. Backend yang menjaga isinya.
    const { orang, kontak } = await minta('GET', '/saya').catch(() => ({ orang: undefined, kontak: '' }));
    Object.assign(ingatan, { orang, kontak });
  }
  return ingatan.orang;
}

// Simpanan di HP. Kalau HP-nya menolak menyimpan, toko tetap jalan selama halaman terbuka.
const cadangan = new Map();
export function baca(nama, kosong) {
  try { return JSON.parse(localStorage.getItem(`dapur-manis:${nama}`)) ?? kosong; } catch { return cadangan.get(nama) ?? kosong; }
}
export function simpan(nama, nilai) {
  cadangan.set(nama, nilai);
  try { localStorage.setItem(`dapur-manis:${nama}`, JSON.stringify(nilai)); } catch { /* dipakai dari cadangan */ }
}
export function lupakan(...nama) {
  for (const n of nama) { cadangan.delete(n); try { localStorage.removeItem(`dapur-manis:${n}`); } catch { /* tidak ada yang disimpan */ } }
}

export const pemberitahuan = (pesan, kelas = 'gagal') => el('p', { class: `kabar ${kelas}`, role: kelas === 'gagal' ? 'alert' : 'status' }, pesan);
// Tombol yang mati dan berganti tulisan selama menunggu backend.
export function tombol(teks, { tunggu = 'Sebentar...', kelas = '', jenis = 'button', ...sifat } = {}, kerja) {
  const b = el('button', { type: jenis, class: kelas, ...sifat }, teks);
  b.kerjakan = async (...isi) => {
    if (b.disabled) return;
    b.disabled = true;
    b.setAttribute('aria-busy', 'true');
    const lama = [...b.childNodes];
    b.replaceChildren(tunggu);
    try { return await kerja(...isi); } finally { b.replaceChildren(...lama); b.removeAttribute('aria-busy'); b.disabled = false; }
  };
  if (jenis === 'button') b.addEventListener('click', () => b.kerjakan());
  return b;
}
// Menampilkan kotak memuat, lalu isinya, atau alasan gagal dengan tombol Coba lagi.
export async function isiDengan(wadah, { kerangka, ambil, tampil, gagal }) {
  wadah.replaceChildren(kerangka);
  wadah.setAttribute('aria-busy', 'true');
  let data;
  try {
    data = await ambil();
  } catch (galat) {
    if (galat.kode === 'belum_masuk') return;
    wadah.replaceChildren(el('div', { class: 'kosong', role: 'alert' }, el('p', { class: 'kosong-judul' }, galat.kode === 'tidak_ditemukan' || galat.kode === 'bukan_penjual' ? galat.pesan : gagal), galat.kode === 'putus' && el('p', null, galat.pesan),
      galat.kode === 'tidak_ditemukan' || galat.kode === 'bukan_penjual' ? el('a', { class: 'tombol kedua', href: '/' }, 'Lihat kue') : tombol('Coba lagi', { kelas: 'kedua' }, () => isiDengan(wadah, { kerangka, ambil, tampil, gagal }))));
    return;
  } finally { wadah.removeAttribute('aria-busy'); }
  wadah.replaceChildren(...[tampil(data)].flat(9).filter(Boolean));
}
export const kerangkaBaris = (n = 3) => el('div', { 'aria-hidden': 'true' }, Array.from({ length: n }, () => el('div', { class: 'baris-abu' })));
export const kosong = (judul, ...sisa) => el('div', { class: 'kosong' }, el('p', { class: 'kosong-judul' }, judul), sisa);

// Satu kolom isian: nama, kotaknya, dan tempat alasan kalau salah.
export function kolom(nama, label, { jenis = 'text', petunjuk, isi = '', kotak, ...sifat } = {}) {
  const id = `kolom-${nama}`;
  const input = kotak ?? el(jenis === 'panjang' ? 'textarea' : 'input', { id, name: nama, type: jenis === 'panjang' ? null : jenis, rows: jenis === 'panjang' ? 3 : null, 'aria-describedby': `${id}-alasan`, value: isi, ...sifat });
  if (kotak) { kotak.id = id; kotak.name = nama; kotak.setAttribute('aria-describedby', `${id}-alasan`); }
  const alasan = el('p', { class: 'alasan', id: `${id}-alasan` });
  const semua = el('div', { class: 'kolom' }, el('label', { for: id }, label), petunjuk && el('p', { class: 'petunjuk' }, petunjuk), input, alasan);
  semua.kotak = input;
  semua.tandai = (pesan) => {
    semua.classList.toggle('salah', Boolean(pesan));
    if (pesan) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    alasan.textContent = pesan ?? '';
  };
  input.addEventListener('input', () => semua.tandai(null));
  return semua;
}
// Menandai kolom yang disebut backend. Mengembalikan false kalau kolomnya tidak ada di formulir ini.
export function tandaiKolom(daftar, galat) {
  const k = daftar.find((x) => x.kotak.name === galat.kolom);
  if (!k) return false;
  k.tandai(galat.pesan);
  k.kotak.focus();
  return true;
}
// Pertanyaan sebelum langkah yang tidak bisa dibatalkan. Tombol kedua selalu "Kembali".
export function tanya({ judul, isi, ya, tunggu, bahaya }, kerja) {
  return new Promise((selesai) => {
    const kabar = el('div');
    const tutup = (hasil) => { kotak.close(); kotak.remove(); selesai(hasil); };
    const setuju = tombol(ya, { tunggu, kelas: bahaya ? 'bahaya' : '' }, async () => {
      try { await kerja?.(); tutup(true); } catch (galat) { kabar.replaceChildren(pemberitahuan(galat.pesan ?? 'Ada gangguan. Coba lagi')); }
    });
    const kotak = el('dialog', { 'aria-labelledby': 'judul-tanya', oncancel: (e) => { e.preventDefault(); if (!setuju.disabled) tutup(false); } },
      el('h2', { id: 'judul-tanya' }, judul), isi, kabar, el('div', { class: 'deret' }, setuju, el('button', { type: 'button', class: 'kedua', onclick: () => { if (!setuju.disabled) tutup(false); } }, 'Kembali')));
    document.body.append(kotak);
    kotak.showModal();
  });
}

export const foto = (url, nama, { segera = false } = {}) => {
  const bingkai = el('div', { class: 'foto' });
  // Foto yang gagal dimuat diganti kotak polos. Kue lain tidak ikut terganggu.
  if (url) bingkai.append(el('img', { src: url, alt: nama, loading: segera ? 'eager' : 'lazy', decoding: 'async', onerror: (e) => e.target.remove() }));
  return bingkai;
};
export const status = (p) => el('span', { class: `status ${p.status}` }, p.tulisan_status);

// Deretan tanggal kirim. Yang penuh dan libur tetap terlihat, tetapi tidak bisa ditekan.
export function pilihTanggal(daftar, terpilih, saatPilih) {
  const deret = el('div', { class: 'deret-tanggal', role: 'group', 'aria-label': 'Tanggal kirim' });
  const isi = (dipilih) => deret.replaceChildren(...daftar.map((t) => {
    const bisa = t.keadaan === 'masih bisa';
    return el('button', {
      type: 'button', class: 'tanggal', disabled: !bisa, 'aria-pressed': String(t.tanggal === dipilih), 'data-tanggal': t.tanggal,
      'aria-label': `${tanggalPanjang(t.tanggal)}${bisa ? '' : `, ${t.keadaan}`}`,
      onclick: () => { deret.pilih(t.tanggal); saatPilih(t.tanggal); },
    }, el('span', { class: 'hari' }, hariPendek(t.tanggal)), el('strong', null, angkaTanggal(t.tanggal)), el('span', { class: 'bulan' }, bisa ? bulanPendek(t.tanggal) : t.keadaan === 'penuh' ? 'Penuh' : 'Libur'));
  }));
  deret.pilih = (tanggal) => { isi(tanggal); deret.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); };
  isi(terpilih);
  return deret;
}

// Keranjang: { tanggal, isi: [{ id, nama, harga, foto_url, jumlah, permintaan }] }
export const MAKS_JUMLAH = 10;
export const bacaKeranjang = () => ({ tanggal: null, isi: [], ...baca('keranjang', {}) });
export function simpanKeranjang(k) { simpan('keranjang', k); dispatchEvent(new Event('keranjang')); }
export const totalKeranjang = (k) => k.isi.reduce((n, x) => n + x.harga * x.jumlah, 0);
export const jumlahKeranjang = (k) => k.isi.reduce((n, x) => n + x.jumlah, 0);
