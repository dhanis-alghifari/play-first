// Masuk, daftar, lupa password, dan akun saya. Password tidak pernah disimpan di HP.
import { baca, el, ingatan, kenali, kolom, lupakan, minta, pemberitahuan, pergi, simpan, tandaiKolom, tanya, tombol } from './alat.js';

// Hanya alamat di dalam toko. "//situs-lain" dan alamat lengkap diabaikan.
function alamatKembali(kueri, bawaan) {
  const tujuan = kueri.get('kembali') ?? '';
  const url = URL.parse(tujuan, location.origin);
  return tujuan.startsWith('/') && url?.origin === location.origin && !/^\/(masuk|daftar)/.test(url.pathname) ? url.pathname + url.search : bawaan;
}
function formulir({ judul, pengantar, kolom: daftar, ya, tunggu, sisa }, kirim) {
  const kabar = el('div');
  const b = tombol(ya, { jenis: 'submit', tunggu }, async () => {
    kabar.replaceChildren();
    const kurang = daftar.filter((k) => { const kosong = !k.kotak.value.trim(); if (kosong) k.tandai('Belum diisi'); return kosong; })[0];
    if (kurang) { kurang.kotak.focus(); return; }
    try {
      await kirim(Object.fromEntries(daftar.map((k) => [k.kotak.name, k.kotak.value])), kabar);
    } catch (galat) {
      if (!tandaiKolom(daftar, galat)) kabar.replaceChildren(pemberitahuan(galat.pesan ?? 'Ada gangguan. Coba lagi'), galat.bisa_kirim_lagi ? el('a', { class: 'tombol kedua', href: '/lupa-password' }, 'Kirim lagi') : '');
    }
  });
  return el('div', { class: 'sempit' }, el('h1', null, judul), pengantar && el('p', null, pengantar), el('form', { novalidate: true, onsubmit: (e) => { e.preventDefault(); b.kerjakan(); } }, daftar, kabar, b), sisa);
}
const kolomEmail = () => {
  const k = kolom('email', 'Email', { jenis: 'email', autocomplete: 'email', maxlength: 254, isi: baca('email', '') });
  k.kotak.addEventListener('input', () => simpan('email', k.kotak.value));
  return k;
};
function sudahMasuk(orang) {
  ingatan.orang = { nama: orang.nama, peran: orang.peran };
  lupakan('email');
  dispatchEvent(new Event('orang'));
}

export async function masuk({ wadah, kueri }) {
  const kembali = kueri.get('kembali') ? `?kembali=${encodeURIComponent(kueri.get('kembali'))}` : '';
  wadah.append(formulir({
    judul: 'Masuk', pengantar: kembali && 'Masuk dulu, lalu Anda kembali ke halaman tadi.', ya: 'Masuk',
    kolom: [kolomEmail(), kolom('password', 'Password', { jenis: 'password', autocomplete: 'current-password' })],
    sisa: el('p', { class: 'tautan' }, el('a', { href: `/daftar${kembali}` }, 'Belum punya akun'), el('a', { href: '/lupa-password' }, 'Lupa password')),
  }, async (isi) => {
    const orang = await minta('POST', '/masuk', isi);
    sudahMasuk(orang);
    pergi(alamatKembali(kueri, orang.peran === 'penjual' ? '/atur/pesanan' : '/'), { ganti: true });
  }));
}
export async function daftar({ wadah, kueri }) {
  const nama = kolom('nama', 'Nama', { autocomplete: 'name', maxlength: 100 });
  wadah.append(formulir({
    judul: 'Daftar', ya: 'Daftar',
    kolom: [nama, kolomEmail(), kolom('password', 'Password', { jenis: 'password', autocomplete: 'new-password', petunjuk: 'Paling sedikit 12 huruf. Tiga atau empat kata acak mudah diingat.' })],
    sisa: el('p', { class: 'tautan' }, el('a', { href: '/masuk' }, 'Sudah punya akun')),
  }, async (isi, kabar) => {
    const { pesan } = await minta('POST', '/akun', isi);
    // Langsung dimasukkan. Kalau emailnya sudah dipakai orang lain, layar hanya menunjukkan pesan yang sama untuk semua.
    const orang = await minta('POST', '/masuk', isi).catch(() => null);
    if (!orang) { kabar.replaceChildren(pemberitahuan(pesan, 'info'), el('a', { class: 'tombol kedua', href: '/masuk' }, 'Masuk')); return; }
    sudahMasuk(orang);
    pergi(alamatKembali(kueri, '/'), { ganti: true });
  }));
}
export async function lupaPassword({ wadah }) {
  wadah.append(formulir({ judul: 'Lupa password', pengantar: 'Kami kirim tautan untuk membuat password baru.', ya: 'Kirim tautan', kolom: [kolomEmail()], sisa: el('p', { class: 'tautan' }, el('a', { href: '/masuk' }, 'Kembali ke halaman masuk')) },
    async (isi, kabar) => { kabar.replaceChildren(pemberitahuan((await minta('POST', '/lupa-password', isi)).pesan, 'berhasil')); }));
}
export async function passwordBaru({ wadah }) {
  // Tandanya ada setelah #, jadi tidak ikut terkirim ke server mana pun saat halaman dibuka.
  const token = location.hash.slice(1);
  if (!token) { wadah.append(el('div', { class: 'sempit' }, el('h1', null, 'Tautan tidak lengkap'), el('p', null, 'Buka tautannya dari email, atau minta yang baru.'), el('a', { class: 'tombol', href: '/lupa-password' }, 'Kirim lagi'))); return; }
  wadah.append(formulir({ judul: 'Buat password baru', ya: 'Simpan password', kolom: [kolom('password', 'Password baru', { jenis: 'password', autocomplete: 'new-password', petunjuk: 'Paling sedikit 12 huruf.' })] },
    async (isi) => {
      const { pesan } = await minta('POST', '/password-baru', { ...isi, token });
      ingatan.orang = null;
      wadah.replaceChildren(el('div', { class: 'sempit' }, el('h1', null, 'Password sudah diganti'), pemberitahuan(pesan, 'berhasil'), el('a', { class: 'tombol', href: '/masuk' }, 'Masuk')));
    }));
}

function sudahKeluar() {
  ingatan.orang = null;
  // HP bisa dipakai orang lain, jadi alamat yang belum terkirim ikut dihapus.
  lupakan('isian', 'kiriman', 'email');
}
export async function akunSaya({ wadah }) {
  const orang = await kenali();
  if (!orang) { pergi('/masuk?kembali=/akun-saya', { ganti: true }); return; }
  const kabar = el('div');
  wadah.append(el('div', { class: 'sempit' }, el('h1', null, `Halo, ${orang.nama}`),
    orang.peran === 'pembeli' && el('p', { class: 'tautan' }, el('a', { href: '/pesanan-saya' }, 'Pesanan saya')),
    tombol('Keluar', { kelas: 'kedua', tunggu: 'Keluar...' }, async () => {
      try { await minta('POST', '/keluar'); sudahKeluar(); pergi('/', { ganti: true }); } catch (galat) { kabar.replaceChildren(pemberitahuan(`Anda belum keluar. ${galat.pesan}`)); }
    }), kabar,
    orang.peran === 'pembeli' && el('section', null, el('h2', null, 'Hapus akun'), el('p', null, 'Nama, email, alamat, dan permintaan khusus Anda dihapus. Angka pesanannya tetap disimpan untuk pembukuan toko.'),
      tombol('Hapus akun', { kelas: 'kedua bahaya-tipis' }, () => {
        const password = kolom('password', 'Password', { jenis: 'password', autocomplete: 'current-password' });
        // Tidak ditunggu, supaya tombolnya tidak ikut mati selama pertanyaan terbuka.
        tanya({ judul: 'Hapus akun Anda?', isi: [el('p', null, 'Ini tidak bisa dibatalkan.'), password], ya: 'Hapus akun', tunggu: 'Menghapus...', bahaya: true }, () => minta('DELETE', '/akun', { password: password.kotak.value }))
          .then((jadi) => { if (jadi) { sudahKeluar(); pergi('/', { ganti: true }); } });
      }))));
}
