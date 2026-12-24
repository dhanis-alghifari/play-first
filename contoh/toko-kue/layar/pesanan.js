// Pesanan saya: daftar, dan satu pesanan dengan tombol bayar, ganti tanggal, dan batalkan.
import { bacaKeranjang, el, ingatan, isiDengan, jamToko, kerangkaBaris, kosong, minta, pemberitahuan, pergi, pilihTanggal, rupiah, simpanKeranjang, status, tanggalPanjang, tanggalPendek, tanya, tombol } from './alat.js';

const ringkas = (isi) => isi.map((x) => `${x.jumlah} ${x.nama_produk}`).join(', ');

export const barisPesanan = (p) => el('li', null, el('a', { class: 'baris-pesanan', href: `/pesanan-saya/${p.id}` }, el('div', null, el('strong', null, tanggalPanjang(p.untuk_tanggal)), el('span', null, ringkas(p.isi)), el('span', { class: 'petunjuk' }, `Pesanan ${p.id}, ${rupiah(p.total)}`)), status(p)));

export async function pesananSaya({ wadah }) {
  wadah.append(el('h1', null, 'Pesanan saya'));
  const tempat = el('div');
  wadah.append(tempat);
  await isiDengan(tempat, {
    kerangka: kerangkaBaris(), ambil: () => minta('GET', '/pesanan'), gagal: 'Daftar pesanan belum bisa dibuka',
    tampil: ({ pesanan }) => {
      if (!pesanan.length) return kosong('Belum ada pesanan', el('a', { class: 'tombol', href: '/' }, 'Lihat kue'));
      const daftar = el('ul', { class: 'daftar' }, pesanan.map(barisPesanan));
      return [daftar, muatLagi(daftar, pesanan, 20, '/pesanan', barisPesanan)];
    },
  });
}
// Halaman berikutnya dimulai dari nomor terakhir yang sudah tampil.
export function muatLagi(daftar, pertama, sehalaman, jalan, baris, kunci = 'pesanan') {
  const tempat = el('div', { class: 'tengah' });
  let terakhir = pertama.at(-1)?.id;
  const kabar = el('div');
  if (pertama.length === sehalaman) {
    tempat.append(tombol('Muat lagi', { kelas: 'kedua', tunggu: 'Memuat...' }, async () => {
      kabar.replaceChildren();
      try {
        const lanjut = (await minta('GET', `${jalan}?sebelum=${terakhir}`))[kunci];
        daftar.append(...lanjut.map(baris));
        terakhir = lanjut.at(-1)?.id;
        if (lanjut.length < sehalaman) tempat.remove();
      } catch (galat) { kabar.replaceChildren(pemberitahuan(galat.pesan)); }
    }), kabar);
  }
  return tempat;
}
export function rincianPesanan(p) {
  return [el('ul', { class: 'rincian-kue' }, p.isi.map((x) => el('li', null, el('span', null, `${x.jumlah} × ${x.nama_produk}`), el('span', null, rupiah(x.harga * x.jumlah)), x.permintaan_khusus && el('p', { class: 'permintaan' }, x.permintaan_khusus)))),
    el('dl', { class: 'rincian' }, el('dt', null, 'Ongkir'), el('dd', null, rupiah(p.ongkir)), el('dt', { class: 'total' }, 'Total'), el('dd', { class: 'total' }, rupiah(p.total)))];
}

export async function satuPesanan({ wadah, bawah, param, masihDiSini }) {
  const alamat = `/pesanan/${encodeURIComponent(param.id)}`;
  let menunggu;
  const muat = () => isiDengan(wadah, { kerangka: kerangkaBaris(), ambil: () => minta('GET', alamat), gagal: 'Pesanan belum bisa dibuka', tampil: (p) => (masihDiSini() ? gambar(p) : []) });
  await muat();

  function gambar(p, kabarAwal) {
    clearTimeout(menunggu);
    const kabar = el('div', null, kabarAwal);
    const gantiDengan = (baru, pesan) => wadah.replaceChildren(...gambar(baru, pesan).flat(9).filter(Boolean));
    const gagal = (galat) => {
      if (galat.kode === 'belum_masuk') return;
      const terdekat = galat.tanggal_terdekat ?? [];
      kabar.replaceChildren(pemberitahuan(galat.pesan), p.status === 'menunggu_bayar' && terdekat.length ? el('div', { class: 'deret' }, terdekat.map((t) => tombol(tanggalPanjang(t), { kelas: 'kedua', tunggu: 'Memindahkan...' }, () => pindah(t)))) : '');
      kabar.scrollIntoView({ block: 'center' });
    };
    const pindah = async (tanggal) => {
      try { gantiDengan(await minta('POST', `${alamat}/tanggal`, { tanggal }), pemberitahuan(`Tanggalnya sudah diganti menjadi ${tanggalPanjang(tanggal)}.`, 'berhasil')); } catch (galat) { gagal(galat); }
    };
    // Layar baru menulis "Lunas" atau "Batal" setelah backend yang mengatakannya.
    const bayar = tombol(p.status === 'pembayaran_diproses' ? 'Lanjutkan pembayaran' : 'Bayar', { tunggu: 'Membuka pembayaran...' }, async () => {
      kabar.replaceChildren();
      try {
        const { bayar_di: tujuan } = await minta('POST', `${alamat}/bayar`);
        location.assign(tujuan);
        await new Promise((selesai) => { setTimeout(selesai, 4000); }); // Tombol tetap mati selama halaman pembayaran dibuka.
      } catch (galat) { gagal(galat); }
    });
    const gantiTanggal = tombol('Ganti tanggal', { kelas: 'kedua', tunggu: 'Memuat tanggal...' }, async () => {
      try {
        const { tanggal } = await minta('GET', '/tanggal');
        kabar.replaceChildren(el('section', { class: 'kotak' }, el('h2', null, 'Pindah ke tanggal'), pilihTanggal(tanggal, p.untuk_tanggal, (t) => { if (t !== p.untuk_tanggal) pindah(t); }), el('button', { type: 'button', class: 'kedua', onclick: () => kabar.replaceChildren() }, 'Kembali')));
      } catch (galat) { gagal(galat); }
    });
    const batalkan = tombol('Batalkan', { kelas: 'kedua' }, () => {
      let baru;
      tanya({ judul: 'Batalkan pesanan ini?', isi: el('p', null, 'Pesanan yang batal tidak bisa dihidupkan lagi. Anda bisa memesan ulang.'), ya: 'Batalkan pesanan', tunggu: 'Membatalkan...', bahaya: true }, async () => { baru = await minta('POST', `${alamat}/batal`); })
        .then((jadi) => jadi && gantiDengan(baru, pemberitahuan('Pesanan sudah dibatalkan.', 'berhasil')));
    });
    const pesanLagi = el('button', { type: 'button', onclick: () => {
      const k = bacaKeranjang();
      for (const x of p.isi) if (!k.isi.some((y) => y.id === x.produk_id)) k.isi.push({ id: x.produk_id, nama: x.nama_produk, harga: x.harga, foto_url: null, jumlah: x.jumlah, permintaan: x.permintaan_khusus ?? '' });
      simpanKeranjang(k);
      pergi('/keranjang');
    } }, 'Pesan lagi');

    const isi = {
      menunggu_bayar: [`Bayar sebelum ${jamToko(p.bayar_sebelum)}. Setelah itu pesanannya batal sendiri.`, [gantiTanggal, batalkan]],
      pembayaran_diproses: ['Kami menunggu kabar dari layanan pembayaran. Halaman ini berubah sendiri.', [batalkan]],
      lunas: [`Kuenya kami siapkan. Mau mengubah atau membatalkan? Hubungi ${ingatan.kontak || 'penjual'}.`, []],
      dikirim: [`Kuenya sedang di jalan. Kalau rusak atau salah kirim, hubungi ${ingatan.kontak || 'penjual'}.`, []],
      batal: ['Pesanan ini sudah batal. Uang yang telanjur masuk dikembalikan otomatis.', [pesanLagi]],
    }[p.status];
    bawah.replaceChildren(...(['menunggu_bayar', 'pembayaran_diproses'].includes(p.status) ? [el('div', { class: 'bilah' }, el('div', { class: 'lebar ringkas' }, el('div', null, el('strong', null, rupiah(p.total)), el('span', null, tanggalPendek(p.untuk_tanggal))), bayar))] : []));
    if (p.status === 'pembayaran_diproses') tungguKabar(2000);
    return [el('p', { class: 'tautan atas' }, el('a', { href: '/pesanan-saya' }, 'Semua pesanan saya')), el('div', { class: 'judul-status' }, el('h1', null, tanggalPanjang(p.untuk_tanggal)), status(p)), el('p', null, isi[0]), kabar, el('div', { class: 'deret' }, isi[1]),
      el('section', null, el('h2', null, `Pesanan ${p.id}`), rincianPesanan(p)),
      el('section', null, el('h2', null, 'Dikirim ke'), el('address', null, el('strong', null, p.nama_penerima), el('br'), p.telepon, el('br'), p.alamat, el('br'), p.kota))];

    // Bertanya makin jarang, dan berhenti begitu halaman ditinggalkan.
    function tungguKabar(jeda) {
      menunggu = setTimeout(async () => {
        if (!masihDiSini()) return;
        const baru = await minta('GET', alamat).catch(() => null);
        if (!masihDiSini()) return;
        if (baru && baru.status !== p.status) gantiDengan(baru, baru.status === 'lunas' ? pemberitahuan('Pembayaran sudah kami terima. Notanya dikirim ke email Anda.', 'berhasil') : baru.status === 'menunggu_bayar' ? pemberitahuan('Pembayarannya tidak berhasil, jadi uang tidak ditarik. Coba lagi.') : null);
        else tungguKabar(Math.min(jeda * 1.5, 30_000));
      }, jeda);
    }
  }
}
