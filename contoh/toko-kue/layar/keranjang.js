// Keranjang dan bayar: isi belanja, tanggal, alamat, lalu pesan.
import { MAKS_JUMLAH, baca, bacaKeranjang, el, foto, isiDengan, kenali, kerangkaBaris, kolom, kosong, lupakan, minta, pemberitahuan, pergi, pilihTanggal, rupiah, simpan, simpanKeranjang, tandaiKolom, tanggalPanjang, tanggalPendek, tanya, tombol, totalKeranjang } from './alat.js';

const panjang = (teks) => [...teks].length;
const BATAS_PERMINTAAN = 200;

export async function keranjang({ wadah, bawah, masihDiSini }) {
  wadah.append(el('h1', null, 'Keranjang'));
  const tempat = el('div');
  wadah.append(tempat);
  if (!bacaKeranjang().isi.length) { tempat.append(kosong('Keranjang masih kosong', el('a', { class: 'tombol', href: '/' }, 'Lihat kue'))); return; }
  const orang = await kenali();
  await isiDengan(tempat, {
    kerangka: kerangkaBaris(3), gagal: 'Keranjang belum bisa dibuka',
    ambil: () => Promise.all([minta('GET', '/tanggal'), minta('GET', '/ongkir'), minta('GET', `/produk?nomor=${bacaKeranjang().isi.map((x) => x.id)}`)]),
    tampil: ([{ tanggal }, { kota }, { barang }]) => (masihDiSini() ? gambar({ tanggal, kota, barang }) : []),
  });

  function gambar({ tanggal: daftarTanggal, kota: daftarKota, barang }) {
    const k = bacaKeranjang();
    // Harga di keranjang disamakan dengan harga sekarang. Yang berubah disebutkan, tidak diam-diam.
    const kabarHarga = [];
    for (const x of k.isi) {
      const b = barang.find((y) => y.id === x.id);
      x.hilang = !b;
      if (b && b.harga !== x.harga) { kabarHarga.push(`Harga ${b.nama} berubah dari ${rupiah(x.harga)} menjadi ${rupiah(b.harga)}.`); x.harga = b.harga; }
    }
    if (daftarTanggal.find((t) => t.tanggal === k.tanggal)?.keadaan !== 'masih bisa') k.tanggal = null;
    simpanKeranjang(k);

    // Isian alamat disimpan di HP setiap kali berubah, dan dihapus setelah pesanan dibuat.
    const isian = baca('isian', {});
    const pilihKota = el('select', { required: true }, el('option', { value: '' }, 'Pilih kota'), daftarKota.map((x) => el('option', { value: x.kota }, `${x.kota}, ongkir ${rupiah(x.ongkir)}`)));
    pilihKota.value = daftarKota.some((x) => x.kota === isian.kota) ? isian.kota : '';
    const formulir = [
      kolom('kota', 'Kota', { kotak: pilihKota }),
      kolom('nama_penerima', 'Nama penerima', { isi: isian.nama_penerima ?? orang?.nama ?? '', autocomplete: 'name', maxlength: 100 }),
      kolom('telepon', 'Nomor telepon', { jenis: 'tel', isi: isian.telepon ?? '', autocomplete: 'tel', maxlength: 20 }),
      kolom('alamat', 'Alamat lengkap', { jenis: 'panjang', isi: isian.alamat ?? '', autocomplete: 'street-address', maxlength: 500, petunjuk: 'Nama jalan, nomor rumah, dan patokan.' }),
    ];
    for (const f of formulir) f.kotak.addEventListener('input', () => { simpan('isian', Object.fromEntries(formulir.map((x) => [x.kotak.name, x.kotak.value]))); gambarTotal(); });

    const permintaan = new Map();
    const tempatIsi = el('ul', { class: 'isi-keranjang' });
    const ubahIsi = (id, kerja) => { const baru = bacaKeranjang(); kerja(baru.isi.find((x) => x.id === id)); baru.isi = baru.isi.filter((x) => x.jumlah > 0); simpanKeranjang(baru); return baru; };
    const barisKue = (x) => {
      const angka = el('span', { 'aria-live': 'polite' }, String(x.jumlah));
      const jumlahHarga = el('p', { class: 'harga' }, rupiah(x.harga * x.jumlah));
      const tambah = el('button', { type: 'button', class: 'bulat', 'aria-label': `Tambah ${x.nama}`, disabled: x.jumlah >= MAKS_JUMLAH, onclick: () => ganti(1) }, '+');
      const ganti = (n) => {
        const baru = ubahIsi(x.id, (y) => { y.jumlah += n; });
        const y = baru.isi.find((z) => z.id === x.id);
        if (!baru.isi.length) { pergi('/keranjang', { ganti: true }); return; }
        if (!y) { permintaan.delete(x.id); baris.remove(); } else { angka.textContent = y.jumlah; jumlahHarga.textContent = rupiah(y.harga * y.jumlah); tambah.disabled = y.jumlah >= MAKS_JUMLAH; }
        gambarTotal();
      };
      const sisa = el('span', { class: 'hitungan' });
      const tulis = kolom(`permintaan-${x.id}`, 'Permintaan khusus (boleh kosong)', { jenis: 'panjang', isi: x.permintaan, rows: 2, placeholder: 'Misalnya tulisan di atas kue' });
      const hitung = () => { sisa.textContent = `${panjang(tulis.kotak.value)} dari ${BATAS_PERMINTAAN} huruf`; };
      tulis.append(sisa);
      hitung();
      tulis.kotak.addEventListener('input', () => { hitung(); ubahIsi(x.id, (y) => { y.permintaan = tulis.kotak.value; }); });
      permintaan.set(x.id, tulis);
      const baris = el('li', { class: x.hilang ? 'hilang' : '' }, foto(x.foto_url, ''), el('div', { class: 'badan' }, el('h3', null, x.nama),
        x.hilang ? [el('p', { class: 'alasan' }, 'Kue ini sudah tidak dijual.'), el('button', { type: 'button', class: 'kedua', onclick: () => ganti(-x.jumlah) }, 'Keluarkan')]
          : [jumlahHarga, el('div', { class: 'atur-jumlah' }, el('button', { type: 'button', class: 'bulat', 'aria-label': `Kurangi ${x.nama}`, onclick: () => ganti(-1) }, '−'), angka, tambah)]), !x.hilang && tulis);
      return baris;
    };
    tempatIsi.append(...k.isi.map(barisKue));

    const alasanTanggal = el('div');
    const deret = pilihTanggal(daftarTanggal, k.tanggal, (t) => { simpanKeranjang({ ...bacaKeranjang(), tanggal: t }); alasanTanggal.replaceChildren(); gambarTotal(); });
    const bagianTanggal = el('section', null, el('h2', null, 'Dikirim kapan?'), deret, alasanTanggal);
    function tolakTanggal(galat) {
      const { tanggal_terdekat: terdekat = [] } = galat;
      simpanKeranjang({ ...bacaKeranjang(), tanggal: null });
      deret.pilih(null);
      alasanTanggal.replaceChildren(pemberitahuan(galat.pesan), terdekat.length ? el('div', { class: 'deret' }, terdekat.map((t) => el('button', { type: 'button', class: 'kedua', onclick: () => { simpanKeranjang({ ...bacaKeranjang(), tanggal: t }); deret.pilih(t); alasanTanggal.replaceChildren(); gambarTotal(); } }, tanggalPanjang(t)))) : '');
      bagianTanggal.scrollIntoView({ block: 'center' });
      gambarTotal();
    }

    const rincian = el('dl', { class: 'rincian' });
    const kabar = el('div', { 'aria-live': 'assertive' });
    const hitungan = () => { const baru = bacaKeranjang(); const ongkir = daftarKota.find((x) => x.kota === pilihKota.value)?.ongkir; return { kue: totalKeranjang(baru), ongkir, total: totalKeranjang(baru) + (ongkir ?? 0) }; };
    const tombolPesan = tombol('', { tunggu: 'Membuat pesanan...' }, (total) => pesan(total));
    const totalBawah = el('strong');
    function gambarTotal() {
      const h = hitungan();
      const { tanggal } = bacaKeranjang();
      rincian.replaceChildren(el('dt', null, 'Kue'), el('dd', null, rupiah(h.kue)), el('dt', null, 'Ongkir'), el('dd', null, h.ongkir === undefined ? 'Pilih kota dulu' : rupiah(h.ongkir)), el('dt', { class: 'total' }, 'Total'), el('dd', { class: 'total' }, rupiah(h.total)));
      totalBawah.replaceChildren(rupiah(h.total));
      if (!tombolPesan.disabled) tombolPesan.textContent = orang ? 'Pesan' : 'Masuk untuk memesan';
      keteranganBawah.textContent = tanggal ? tanggalPendek(tanggal) : 'Pilih tanggal';
    }
    const keteranganBawah = el('span');

    // Ditandai di layar dulu supaya cepat. Backend tetap memeriksa semuanya lagi.
    function adaYangKurang() {
      const baru = bacaKeranjang();
      const terlalu = baru.isi.find((x) => panjang(x.permintaan.trim()) > BATAS_PERMINTAAN);
      if (terlalu) { const t = permintaan.get(terlalu.id); t.tandai(`Paling panjang ${BATAS_PERMINTAAN} huruf. Tulisan Anda ${panjang(terlalu.permintaan.trim())} huruf.`); t.kotak.focus(); return true; }
      if (tempatIsi.querySelector('.hilang')) { kabar.replaceChildren(pemberitahuan('Keluarkan dulu kue yang sudah tidak dijual.')); return true; }
      if (!baru.tanggal) { alasanTanggal.replaceChildren(pemberitahuan('Pilih tanggal kirimnya dulu.')); bagianTanggal.scrollIntoView({ block: 'center' }); return true; }
      const kosongPertama = formulir.filter((f) => { const kurang = !f.kotak.value.trim(); if (kurang) f.tandai('Belum diisi'); return kurang; })[0];
      kosongPertama?.kotak.focus();
      return Boolean(kosongPertama);
    }
    async function pesan(totalDisetujui) {
      kabar.replaceChildren();
      if (!orang) { pergi('/masuk?kembali=/keranjang'); return; }
      if (adaYangKurang()) return;
      const baru = bacaKeranjang();
      const isi = {
        tanggal: baru.tanggal, ...Object.fromEntries(formulir.map((f) => [f.kotak.name, f.kotak.value])), total_terlihat: totalDisetujui ?? hitungan().total,
        isi: baru.isi.map((x) => ({ produk_id: x.id, jumlah: x.jumlah, permintaan_khusus: x.permintaan })),
      };
      // Pesanan yang dikirim ulang karena internet putus membawa tanda yang sama, jadi tidak menjadi dua.
      const tanda = JSON.stringify(isi);
      let kiriman = baca('kiriman', null);
      if (kiriman?.tanda !== tanda) { kiriman = { tanda, kunci: tandaBaru() }; simpan('kiriman', kiriman); }
      let jadi;
      try {
        jadi = await minta('POST', '/pesanan', { ...isi, kunci_permintaan: kiriman.kunci });
      } catch (galat) { tangani(galat); return; }
      lupakan('isian', 'kiriman');
      simpanKeranjang({ tanggal: null, isi: [] });
      pergi(`/pesanan-saya/${jadi.id}`, { ganti: true });
    }
    function tangani(galat) {
      if (galat.kode === 'belum_masuk') return;
      if (galat.kode === 'harga_berubah') {
        setTimeout(() => tanya({ judul: 'Harganya berubah', isi: el('p', null, 'Totalnya tadi ', el('s', null, rupiah(galat.total_lama)), ', sekarang ', el('strong', null, rupiah(galat.total_baru)), '.'), ya: 'Setuju, pesan' })
          .then((setuju) => (setuju ? tombolPesan.kerjakan(galat.total_baru) : pergi('/keranjang', { ganti: true }))));
        return;
      }
      if (galat.kolom === 'tanggal') { tolakTanggal(galat); return; }
      if (galat.kode === 'barang_tidak_dijual') { pergi('/keranjang', { ganti: true }); return; }
      if (!tandaiKolom(formulir, galat)) kabar.replaceChildren(pemberitahuan(galat.pesan));
    }
    bawah.replaceChildren(el('div', { class: 'bilah' }, el('div', { class: 'lebar ringkas' }, el('div', null, totalBawah, keteranganBawah), tombolPesan)));
    gambarTotal();
    return [kabarHarga.length ? pemberitahuan(kabarHarga.join(' '), 'info') : null, tempatIsi, bagianTanggal,
      el('section', null, el('h2', null, 'Dikirim ke mana?'), el('form', { novalidate: true, onsubmit: (e) => { e.preventDefault(); tombolPesan.kerjakan(); } }, formulir, el('button', { hidden: true }))),
      el('section', null, el('h2', null, 'Total'), rincian, kabar)];
  }
}
// crypto.randomUUID hanya ada di HTTPS, sedangkan toko latihan bisa dibuka lewat Wi-Fi rumah.
function tandaBaru() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  return [...b].map((x, i) => ([4, 6, 8, 10].includes(i) ? '-' : '') + x.toString(16).padStart(2, '0')).join('');
}
