// Rak toko: pilih tanggal kirim, lalu kue.
import { MAKS_JUMLAH, bacaKeranjang, el, foto, isiDengan, jumlahKeranjang, kosong, minta, pergi, pilihTanggal, rupiah, simpanKeranjang, tanggalPanjang, tanggalPendek, tombol, totalKeranjang } from './alat.js';

// Satu kue di rak. jumlah() membaca keranjang, dan ubah(selisih) mengubahnya.
export function kartuKue(b, { segera, jumlah, ubah }) {
  const tempat = el('div', { class: 'atur-jumlah' });
  const tekan = (selisih) => {
    ubah(selisih);
    gambar();
    tempat.querySelector(selisih < 0 ? 'button' : 'button:last-of-type')?.focus();
  };
  const gambar = () => {
    const ada = jumlah();
    tempat.replaceChildren(...(ada
      ? [el('button', { type: 'button', class: 'bulat', 'aria-label': `Kurangi ${b.nama}`, onclick: () => tekan(-1) }, '−'), el('span', { 'aria-live': 'polite' }, String(ada)), el('button', { type: 'button', class: 'bulat', 'aria-label': `Tambah ${b.nama}`, disabled: ada >= MAKS_JUMLAH, onclick: () => tekan(1) }, '+')]
      : [el('button', { type: 'button', class: 'kedua', 'aria-label': `Tambah ${b.nama} ke keranjang`, onclick: () => tekan(1) }, 'Tambah')]));
  };
  gambar();
  return el('li', { class: 'kartu' }, foto(b.foto_url, b.nama, { segera }), el('div', { class: 'kartu-isi' }, el('h3', null, b.nama), b.keterangan && el('p', { class: 'petunjuk' }, b.keterangan), el('p', { class: 'harga' }, rupiah(b.harga)), tempat));
}

export async function rak({ wadah, bawah, kueri, masihDiSini }) {
  const [cari, kategori] = [kueri.get('cari') ?? '', kueri.get('kategori') ?? ''];
  const tempatTanggal = el('section', { class: 'kapan', 'aria-labelledby': 'judul-kapan' });
  const tempatKategori = el('div', { class: 'deret-kategori', role: 'group', 'aria-label': 'Kategori' });
  const tempatKue = el('div', { class: 'tempat-kue' });
  const kotakCari = el('input', { type: 'search', name: 'cari', value: cari, placeholder: 'Cari kue', 'aria-label': 'Cari kue', maxlength: 80, enterkeyhint: 'search' });
  wadah.append(tempatTanggal, el('h2', null, 'Kue'), el('form', { class: 'cari', role: 'search', onsubmit: (e) => { e.preventDefault(); pergi(alamat({ cari: kotakCari.value.trim(), kategori: '' })); } }, kotakCari, el('button', { class: 'kedua' }, 'Cari')), tempatKategori, tempatKue);

  const alamat = (ubahan) => {
    const k = new URLSearchParams(Object.entries({ cari, kategori, ...ubahan }).filter(([, v]) => v));
    return k.size ? `/?${k}` : '/';
  };
  const gambarBawah = () => {
    const k = bacaKeranjang();
    bawah.replaceChildren(...(k.isi.length ? [el('div', { class: 'bilah' }, el('div', { class: 'lebar' }, el('div', null, el('strong', null, rupiah(totalKeranjang(k))), el('span', null, `${jumlahKeranjang(k)} kue${k.tanggal ? `, ${tanggalPendek(k.tanggal)}` : ''}`)), el('a', { class: 'tombol', href: '/keranjang' }, 'Lihat keranjang')))] : []));
  };
  function gambarTanggal({ tanggal }) {
    const k = bacaKeranjang();
    // Tanggal yang dulu dipilih mungkin sudah penuh atau lewat.
    const masih = tanggal.find((t) => t.tanggal === k.tanggal)?.keadaan === 'masih bisa';
    if (k.tanggal && !masih) simpanKeranjang({ ...k, tanggal: null });
    const batas = el('p', { class: 'petunjuk' });
    const tulisBatas = (t) => { batas.textContent = t ? `Untuk ${tanggalPanjang(t)}. Pesan paling lambat ${tanggal.find((x) => x.tanggal === t).pesan_paling_lambat.split(',')[0]} pukul 23.59 WIB.` : 'Kue dibuat setelah dipesan. Pilih hari yang masih bisa.'; };
    tulisBatas(masih ? k.tanggal : null);
    return [el('h1', { id: 'judul-kapan' }, 'Mau dikirim kapan?'), pilihTanggal(tanggal, masih ? k.tanggal : null, (t) => { simpanKeranjang({ ...bacaKeranjang(), tanggal: t }); tulisBatas(t); gambarBawah(); }), batas];
  }
  const kartu = (b, i) => kartuKue(b, {
    segera: i < 4,
    jumlah: () => bacaKeranjang().isi.find((x) => x.id === b.id)?.jumlah ?? 0,
    ubah: (selisih) => {
      const k = bacaKeranjang();
      const ada = k.isi.find((x) => x.id === b.id);
      if (ada) ada.jumlah += selisih; else k.isi.push({ id: b.id, nama: b.nama, harga: b.harga, foto_url: b.foto_url, jumlah: 1, permintaan: '' });
      k.isi = k.isi.filter((x) => x.jumlah > 0);
      simpanKeranjang(k);
      gambarBawah();
    },
  });
  const kueriKue = (sebelum) => new URLSearchParams(Object.entries({ cari, kategori, sebelum }).filter(([, v]) => v));
  function gambarKue(data) {
    tempatKategori.replaceChildren(...(data.kategori.length > 1 ? ['', ...data.kategori].map((n) => el('a', { class: 'pil', href: alamat({ kategori: n, cari: '' }), 'aria-current': n === kategori && !cari ? 'true' : null }, n || 'Semua')) : []));
    if (!data.barang.length) return kosong(cari ? `Tidak ada kue bernama "${cari}"` : 'Belum ada kue di sini', el('a', { class: 'tombol kedua', href: '/' }, 'Lihat semua kue'));
    const daftar = el('ul', { class: 'rak' }, data.barang.map(kartu));
    const lagi = el('div', { class: 'tengah' });
    const gambarLagi = (dari) => lagi.replaceChildren(...(dari ? [tombol('Muat lagi', { kelas: 'kedua', tunggu: 'Memuat...' }, async () => {
      try {
        const lanjut = await minta('GET', `/produk?${kueriKue(dari)}`);
        daftar.append(...lanjut.barang.map((b) => kartu(b, 9)));
        queueMicrotask(() => gambarLagi(lanjut.lanjut_dari));
      } catch (galat) { queueMicrotask(() => lagi.append(el('p', { class: 'alasan', role: 'alert' }, galat.pesan))); }
    })] : []));
    gambarLagi(data.lanjut_dari);
    return [daftar, lagi];
  }

  gambarBawah();
  await Promise.all([
    isiDengan(tempatTanggal, { kerangka: el('div', { class: 'abu-tanggal', 'aria-hidden': 'true' }), ambil: () => minta('GET', '/tanggal'), tampil: gambarTanggal, gagal: 'Tanggal kirim belum bisa dibuka' }),
    isiDengan(tempatKue, { kerangka: el('div', { class: 'rak', 'aria-hidden': 'true' }, Array.from({ length: 6 }, () => el('div', { class: 'kartu abu' }))), ambil: () => minta('GET', `/produk?${kueriKue()}`), tampil: gambarKue, gagal: 'Daftar kue belum bisa dibuka' }),
  ]);
  if (masihDiSini()) gambarBawah();
}
