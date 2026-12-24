// Layanan pembayaran pura-pura, pengganti layanan asli saat berlatih. Tidak ada uang sungguhan di sini.
import { createHmac, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';

export function buatLayananLatihan({ kunciServer, kabarKe, alamat = () => '', jam = () => new Date() }) {
  const tagihan = new Map();
  const pengembalian = new Map();
  const keadaan = { mati: false, tahanKabar: false, kabar: [] };

  function buatKabar(t, jenis) {
    const isi = JSON.stringify({ id_kabar: randomUUID(), kunci: t.kunci, jenis, jumlah: t.jumlah });
    return { isi, tandaTangan: createHmac('sha256', kunciServer).update(isi).digest('hex') };
  }
  async function kirimKabar({ isi, tandaTangan }) {
    const jawaban = await fetch(kabarKe(), { method: 'POST', headers: { 'content-type': 'application/json', 'x-tanda-tangan': tandaTangan }, body: isi });
    return jawaban.status;
  }
  async function selesaikan(kunci, jenis) {
    const t = tagihan.get(kunci);
    if (t?.status === 'menunggu' && jam() >= new Date(t.berlaku_sampai)) t.status = 'ditutup';
    if (t?.status !== 'menunggu') return false;
    Object.assign(t, { status: jenis, pada: jam() });
    const kabar = buatKabar(t, jenis);
    if (keadaan.tahanKabar) keadaan.kabar.push(kabar); else await kirimKabar(kabar).catch(() => keadaan.kabar.push(kabar));
    return true;
  }
  function jawab(cara, jalan, isi, kueri) {
    const [, kunci, tutup] = /^\/tagihan\/([0-9a-f-]{36})(\/tutup)?$/.exec(jalan) ?? [];
    if (cara === 'POST' && jalan === '/tagihan') {
      if (!tagihan.has(isi.kunci)) tagihan.set(isi.kunci, { ...isi, id: randomUUID(), status: 'menunggu' });
      const t = tagihan.get(isi.kunci);
      return { id: t.id, status: t.status, alamat: `${alamat()}/bayar/${t.kunci}` };
    }
    if (kunci && tutup) {
      // Tagihan yang belum pernah ada juga ditutup, supaya permintaan yang terlambat datang tidak membuatnya hidup.
      if (!tagihan.has(kunci)) tagihan.set(kunci, { kunci, id: randomUUID(), status: 'ditutup' });
      const t = tagihan.get(kunci);
      if (t.status === 'menunggu') t.status = 'ditutup';
      return { status: t.status };
    }
    if (kunci) return { status: tagihan.get(kunci)?.status ?? 'tidak_ada' };
    if (jalan === '/pengembalian') {
      if (!pengembalian.has(isi.kunci)) pengembalian.set(isi.kunci, isi);
      return { status: 'berhasil' };
    }
    if (jalan === '/lunas') return [...tagihan.values()].filter((t) => t.status === 'berhasil' && t.pada >= new Date(kueri.get('sejak'))).map(({ kunci: k, jumlah, untuk_tanggal: u }) => ({ kunci: k, jumlah, untuk_tanggal: u }));
    return null;
  }
  const server = createServer(async (permintaan, jawaban) => {
    if (keadaan.mati) { permintaan.socket.destroy(); return; }
    const url = new URL(permintaan.url, 'http://layanan');
    let badan = '';
    for await (const p of permintaan) badan += p;
    const halaman = (teks) => jawaban.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Pembayaran latihan</title><style>body{font:18px/1.5 system-ui;max-width:24rem;margin:3rem auto;padding:0 1rem}button{font:inherit;min-height:48px;padding:0 20px;margin:0 8px 8px 0}a{display:inline-block;padding:12px 0}</style>${teks}`);
    const [, kunci] = /^\/bayar\/([0-9a-f-]{36})$/.exec(url.pathname) ?? [];
    if (kunci) {
      const t = tagihan.get(kunci);
      const kembali = t?.kembali_ke ? `<p><a href="${t.kembali_ke}">Kembali ke toko</a></p>` : '';
      if (permintaan.method === 'POST') {
        await selesaikan(kunci, badan === 'hasil=berhasil' ? 'berhasil' : 'gagal');
        if (t?.kembali_ke) jawaban.writeHead(303, { location: t.kembali_ke }).end(); else halaman('<h1>Selesai</h1>');
        return;
      }
      halaman(t?.status === 'menunggu' ? `<h1>Bayar Rp${t.jumlah.toLocaleString('id-ID')}</h1><p>Ini latihan. Tidak ada uang yang ditarik.</p><form method="post"><button name="hasil" value="berhasil">Bayar</button><button name="hasil" value="gagal">Buat gagal</button></form>${kembali}` : `<h1>Tagihan ini sudah tidak aktif</h1>${kembali}`);
      return;
    }
    const hasil = permintaan.headers.authorization === `Bearer ${kunciServer}` ? jawab(permintaan.method, url.pathname, badan && JSON.parse(badan), url.searchParams) : undefined;
    jawaban.writeHead(hasil === undefined ? 401 : hasil ? 200 : 404, { 'content-type': 'application/json' }).end(JSON.stringify(hasil ?? {}));
  });
  return { server, tagihan, pengembalian, keadaan, selesaikan, kirimKabar, buatKabar };
}
