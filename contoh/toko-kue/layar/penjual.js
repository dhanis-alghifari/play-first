// Halaman penjual. Kalau dibuka pembeli, backend menolak dan halaman ini menunjukkan alasannya.
import { angkaTanggal, bulanPanjang, el, foto, hariIniDiToko, isiDengan, kerangkaBaris, kolom, kosong, minta, pemberitahuan, pergi, rupiah, status, tandaiKolom, tanggalPanjang, tanya, tombol } from './alat.js';
import { muatLagi, rincianPesanan } from './pesanan.js';

const geser = (tanggal, hari) => new Date(Date.parse(tanggal) + hari * 86_400_000).toISOString().slice(0, 10);

export async function semuaPesanan({ wadah }) {
  wadah.append(el('h1', null, 'Semua pesanan'));
  const tempat = el('div');
  wadah.append(tempat);
  const kartu = (p) => {
    const li = el('li', { class: 'kotak', 'data-pesanan': p.id });
    const gambar = (x, pesan) => {
      const kabar = el('div', null, pesan);
      li.replaceChildren(el('div', { class: 'judul-status' }, el('h2', null, tanggalPanjang(x.untuk_tanggal)), status(x)), el('p', { class: 'petunjuk' }, `Pesanan ${x.id}`), ...rincianPesanan(x), el('address', null, el('strong', null, x.nama_penerima), `, ${x.telepon}`, el('br'), `${x.alamat}, ${x.kota}`), kabar,
        x.status === 'lunas' ? tombol('Tandai dikirim', { tunggu: 'Menyimpan...' }, async () => {
          try { const baru = await minta('POST', `/penjual/pesanan/${x.id}/kirim`); gambar(baru, pemberitahuan('Sudah dikirim, dan pembelinya dikabari lewat email.', 'berhasil')); } catch (galat) { kabar.replaceChildren(pemberitahuan(galat.pesan)); }
        }) : '');
    };
    gambar(p);
    return li;
  };
  await isiDengan(tempat, {
    kerangka: kerangkaBaris(), ambil: () => minta('GET', '/penjual/pesanan'), gagal: 'Daftar pesanan belum bisa dibuka',
    tampil: ({ pesanan }) => {
      if (!pesanan.length) return kosong('Belum ada pesanan');
      const daftar = el('ul', { class: 'daftar-kotak' }, pesanan.map(kartu));
      return [daftar, muatLagi(daftar, pesanan, 50, '/penjual/pesanan', kartu)];
    },
  });
}

export async function yangDibuat({ wadah, kueri }) {
  const diminta = kueri.get('tanggal') ?? '';
  const tanggal = /^\d{4}-\d\d-\d\d$/.test(diminta) && !Number.isNaN(Date.parse(diminta)) ? diminta : geser(hariIniDiToko(), 1);
  const ke = (t) => pergi(`/atur/yang-dibuat?tanggal=${t}`);
  const tempat = el('div');
  wadah.append(el('h1', null, 'Yang harus dibuat'), el('div', { class: 'pindah-hari' }, el('button', { type: 'button', class: 'kedua', 'aria-label': 'Hari sebelumnya', onclick: () => ke(geser(tanggal, -1)) }, '‹'),
    el('label', null, el('span', { class: 'judul-hari' }, tanggalPanjang(tanggal)), el('input', { type: 'date', value: tanggal, 'aria-label': 'Pilih tanggal', onchange: (e) => e.target.value && ke(e.target.value) })),
    el('button', { type: 'button', class: 'kedua', 'aria-label': 'Hari berikutnya', onclick: () => ke(geser(tanggal, 1)) }, '›')), tempat);
  await isiDengan(tempat, {
    kerangka: kerangkaBaris(), ambil: () => minta('GET', `/penjual/yang-dibuat?tanggal=${tanggal}`), gagal: 'Daftar kue belum bisa dibuka',
    tampil: (d) => (d.barang.length ? [
      el('ul', { class: 'harus-dibuat' }, d.barang.map((b) => el('li', null, el('strong', null, String(b.jumlah)), el('span', null, b.nama)))),
      d.permintaan.length ? el('section', null, el('h2', null, 'Permintaan khusus'), el('ul', { class: 'daftar-kotak' }, d.permintaan.map((x) => el('li', { class: 'kotak' }, el('p', { class: 'petunjuk' }, `Pesanan ${x.pesanan}, ${x.jumlah} ${x.nama}`), el('p', { class: 'permintaan' }, x.permintaan_khusus))))) : null,
    ] : kosong(d.pesan)),
  });
}

// Satu hari di kalender penjual.
export const kotakHari = (j, { lewat, dipilih, saatTekan }) => el('button', { type: 'button', class: `hari-jadwal${j.libur ? ' libur' : j.terisi >= j.batas ? ' penuh' : ''}`, disabled: lewat, 'aria-pressed': String(dipilih), 'data-tanggal': j.tanggal, 'aria-label': `${tanggalPanjang(j.tanggal)}, ${j.libur ? 'libur' : `${j.terisi} dari ${j.batas} pesanan`}`, onclick: saatTekan },
  el('strong', null, angkaTanggal(j.tanggal)), el('span', null, j.libur ? 'Libur' : `${j.terisi}/${j.batas}`));

export async function aturJadwal({ wadah, kueri }) {
  const kini = hariIniDiToko();
  const bulan = /^20\d\d-(0[1-9]|1[0-2])$/.test(kueri.get('bulan') ?? '') ? kueri.get('bulan') : kini.slice(0, 7);
  const geserBulan = (n) => { const d = new Date(`${bulan}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
  const tempat = el('div');
  const pindah = (n, nama, tanda) => el('button', { type: 'button', class: 'kedua', 'aria-label': nama, onclick: () => pergi(`/atur/jadwal?bulan=${geserBulan(n)}`) }, tanda);
  wadah.append(el('h1', null, 'Atur jadwal'), el('p', null, 'Tekan satu tanggal untuk mengubah batas pesanan atau menjadikannya hari libur.'), el('div', { class: 'pindah-hari' }, pindah(-1, 'Bulan sebelumnya', '‹'), el('span', { class: 'judul-hari' }, bulanPanjang(`${bulan}-01`)), pindah(1, 'Bulan berikutnya', '›')), tempat);
  await isiDengan(tempat, {
    kerangka: kerangkaBaris(4), ambil: () => minta('GET', `/penjual/jadwal?bulan=${bulan}`), gagal: 'Jadwal belum bisa dibuka',
    tampil: ({ jadwal }) => {
      const pengatur = el('div', { class: 'pengatur' });
      const kalender = el('div', { class: 'kalender' });
      const gambar = (dipilih) => {
        const awal = (new Date(`${jadwal[0].tanggal}T00:00:00Z`).getUTCDay() + 6) % 7;
        kalender.replaceChildren(...['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((h) => el('span', { class: 'nama-hari', 'aria-hidden': 'true' }, h)), ...Array.from({ length: awal }, () => el('span')), ...jadwal.map((j) => kotakHari(j, { lewat: j.tanggal < kini, dipilih: j.tanggal === dipilih, saatTekan: () => { gambar(j.tanggal); atur(j); } })));
      };
      const atur = (j, pesan) => {
        const batas = kolom('batas', 'Batas pesanan', { jenis: 'number', min: 0, max: 1000, inputmode: 'numeric', isi: String(j.batas), petunjuk: `Sudah terisi ${j.terisi} pesanan.` });
        const libur = el('input', { type: 'checkbox', name: 'libur', id: 'libur', checked: j.libur });
        const kabar = el('div', null, pesan);
        const kirim = async (setuju) => {
          Object.assign(j, await minta('PUT', `/penjual/jadwal/${j.tanggal}`, { batas: batas.kotak.valueAsNumber, libur: libur.checked, ...(setuju && { setuju: true }) }));
          gambar(j.tanggal);
          atur(j, pemberitahuan('Tersimpan.', 'berhasil'));
        };
        const b = tombol('Simpan', { jenis: 'submit', tunggu: 'Menyimpan...' }, async () => {
          kabar.replaceChildren();
          try { await kirim(); } catch (galat) {
            if (galat.kode === 'ada_pesanan') tanya({ judul: 'Tetap jadikan hari libur?', isi: el('p', null, `Sudah ada ${galat.terisi} pesanan untuk hari itu, dan tetap harus dibuat. Pesanan baru tidak diterima.`), ya: 'Jadikan libur', tunggu: 'Menyimpan...' }, () => kirim(true));
            else if (galat.kode === 'di_bawah_terisi') { batas.kotak.value = j.batas; batas.tandai(galat.pesan); } else if (!tandaiKolom([batas], galat)) kabar.replaceChildren(pemberitahuan(galat.pesan));
          }
        });
        pengatur.replaceChildren(el('form', { class: 'kotak', novalidate: true, onsubmit: (e) => { e.preventDefault(); b.kerjakan(); } }, el('h2', null, tanggalPanjang(j.tanggal)), batas, el('label', { class: 'centang', for: 'libur' }, libur, 'Hari libur'), kabar, b));
        pengatur.scrollIntoView({ block: 'nearest' });
      };
      gambar();
      return el('div', { class: 'jadwal' }, kalender, pengatur);
    },
  });
}

const bacaBerkas = (berkas) => new Promise((selesai, gagal) => {
  const r = new FileReader();
  r.onload = () => selesai(r.result.slice(r.result.indexOf(',') + 1));
  r.onerror = () => gagal({ pesan: 'Fotonya tidak bisa dibaca' });
  r.readAsDataURL(berkas);
});
export async function aturKue({ wadah }) {
  const tempat = el('div');
  wadah.append(el('h1', null, 'Atur kue'), tempat);
  await isiDengan(tempat, {
    kerangka: kerangkaBaris(), ambil: () => minta('GET', '/penjual/produk'), gagal: 'Daftar kue belum bisa dibuka',
    tampil: ({ barang }) => {
      const kategori = [...new Set(barang.map((b) => b.kategori).filter(Boolean))].sort();
      const daftar = el('ul', { class: 'daftar-kotak' });
      const tempatBaru = el('div');
      const belumAda = barang.length ? null : kosong('Tambahkan kue pertama Anda');
      const formulir = (b, selesai, tutup) => {
        const unik = b.id ?? 'baru';
        const daftarKolom = [
          kolom('nama', 'Nama kue', { isi: b.nama ?? '', maxlength: 100 }), kolom('harga', 'Harga (rupiah)', { jenis: 'number', inputmode: 'numeric', min: 1, isi: b.harga ? String(b.harga) : '' }),
          kolom('kategori', 'Kategori (boleh kosong)', { isi: b.kategori ?? '', maxlength: 50, list: `kategori-${unik}` }), kolom('keterangan', 'Keterangan (boleh kosong)', { isi: b.keterangan ?? '', maxlength: 1000 }),
          kolom('foto', b.foto_url ? 'Ganti foto' : 'Foto (boleh menyusul)', { jenis: 'file', accept: 'image/jpeg,image/png,image/webp', petunjuk: 'JPG, PNG, atau WebP, paling besar 10 MB. Fotonya dikecilkan otomatis.' }),
        ];
        const kabar = el('div');
        const simpanKue = tombol('Simpan', { jenis: 'submit', tunggu: 'Menyimpan...' }, async () => {
          kabar.replaceChildren();
          const [nama, harga, kat, keterangan, gambar] = daftarKolom.map((k) => k.kotak);
          try {
            const isi = { nama: nama.value, harga: Number.isNaN(harga.valueAsNumber) ? null : harga.valueAsNumber, kategori: kat.value, keterangan: keterangan.value };
            if (gambar.files[0]?.size > 10 * 1024 * 1024) throw { kolom: 'foto', pesan: 'Fotonya lebih dari 10 MB. Pilih yang lebih kecil' };
            if (gambar.files[0]) isi.foto = await bacaBerkas(gambar.files[0]);
            selesai(await minta(b.id ? 'PATCH' : 'POST', `/penjual/produk${b.id ? `/${b.id}` : ''}`, isi));
          } catch (galat) { if (!tandaiKolom(daftarKolom, galat)) kabar.replaceChildren(pemberitahuan(galat.pesan ?? 'Ada gangguan. Coba lagi')); }
        });
        return el('form', { class: 'kotak', novalidate: true, onsubmit: (e) => { e.preventDefault(); simpanKue.kerjakan(); } }, el('h2', null, b.id ? `Ubah ${b.nama}` : 'Kue baru'), el('datalist', { id: `kategori-${unik}` }, kategori.map((k) => el('option', { value: k }))), daftarKolom, kabar, el('div', { class: 'deret' }, simpanKue, el('button', { type: 'button', class: 'kedua', onclick: tutup }, 'Kembali')));
      };
      const baris = (awal) => {
        const li = el('li', { 'data-kue': awal.id });
        const lihat = (b, pesan) => {
          const kabar = el('div', null, pesan);
          li.replaceChildren(el('div', { class: `kotak baris-kue${b.disembunyikan ? ' redup' : ''}` }, foto(b.foto_url, ''), el('div', { class: 'badan' }, el('h3', null, b.nama), el('p', { class: 'harga' }, rupiah(b.harga)), el('p', { class: 'petunjuk' }, b.disembunyikan ? 'Disembunyikan dari toko' : b.kategori || 'Tanpa kategori'), kabar,
            el('div', { class: 'deret' }, tombol('Ubah', { kelas: 'kedua' }, () => { daftar.dispatchEvent(new Event('tutup')); queueMicrotask(() => { li.replaceChildren(formulir(b, (baru) => lihat(baru, pemberitahuan('Tersimpan.', 'berhasil')), () => lihat(b))); li.querySelector('input').focus(); }); }),
              tombol(b.disembunyikan ? 'Tampilkan' : 'Sembunyikan', { kelas: 'kedua', tunggu: 'Menyimpan...' }, async () => { try { const baru = await minta('PATCH', `/penjual/produk/${b.id}`, { disembunyikan: !b.disembunyikan }); lihat(baru); } catch (galat) { kabar.replaceChildren(pemberitahuan(galat.pesan)); } })))));
          daftar.addEventListener('tutup', () => { if (li.querySelector('form')) lihat(b); }, { once: true });
        };
        lihat(awal);
        return li;
      };
      const tambah = el('button', { type: 'button', onclick: () => { tambah.hidden = true; const tutup = () => { tempatBaru.replaceChildren(); tambah.hidden = false; }; tempatBaru.replaceChildren(formulir({}, (baru) => { tutup(); belumAda?.remove(); daftar.prepend(baris(baru)); }, tutup)); tempatBaru.querySelector('input').focus(); } }, 'Tambah kue');
      daftar.append(...barang.map(baris));
      return [tambah, tempatBaru, belumAda, daftar, muatLagi(daftar, barang, 50, '/penjual/produk', baris, 'barang')];
    },
  });
}
