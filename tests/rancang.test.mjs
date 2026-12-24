// Tes untuk bagian 2 tahap database dan backend: merancang catatan, pintu, dan siapa boleh apa.

import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { bukaHalaman, mainSampaiSelesai, simpananBaru } from './bantuan/browser-kecil.mjs';

const jalur = (relatif) => fileURLToPath(new URL(`../${relatif}`, import.meta.url));
const CONTOH = jalur('contoh/toko-baju-lengkap');
const jalankan = (skrip, ...argumen) => {
  const hasil = spawnSync(process.execPath, [jalur(`skills/play-first/scripts/${skrip}`), ...argumen], { encoding: 'utf8', timeout: 60_000 });
  return { kode: hasil.status, keluaran: `${hasil.stdout}${hasil.stderr}` };
};
// Nama barangnya sengaja Inggris dan tanpa varian, supaya sisa bahasa Indonesia ketahuan.
const TOKO = {
  nama: 'Sweet Corner', warna: '#8a2f2b', produk: { nama: 'Lemon Cake', harga: 120000, gambar: '🎂' },
  produkLain: [{ nama: 'Butter Cookies', harga: 65000, gambar: '🍪' }, { nama: 'Soft Bread', harga: 30000, gambar: '🍞' }],
};
const INDONESIA = /(^|[^\p{L}])(yang|dan|di|ke|dari|untuk|tidak|belum|sudah|ini|kalau|anda|atau|pembeli|penjual|toko|barang|pesanan|tekan|orang|boleh|pintu|catatan|nomor|satu|banyak|harga|stok|alamat|jenis|isi|jalan|jl)(?=[^\p{L}]|$)/iu;

let folder;
before(() => {
  folder = mkdtempSync(join(tmpdir(), 'play-first-'));
  mkdirSync(join(folder, 'play'));
  writeFileSync(join(folder, 'play/toko.json'), JSON.stringify(TOKO));
  for (const tahap of ['kebutuhan', 'database', 'backend']) assert.equal(jalankan('siapkan.mjs', folder, tahap).kode, 0);
});
after(() => rmSync(folder, { recursive: true, force: true }));

const TEMPAT = { database: 'play', backend: 'play/backend' };
const buka = (tahap, simpanan = simpananBaru()) => bukaHalaman(join(folder, TEMPAT[tahap]), simpanan, 'rancang.html');
function isi(tahap) {
  const konteks = vm.createContext({});
  vm.runInContext(readFileSync(join(folder, TEMPAT[tahap], 'rancang.js'), 'utf8'), konteks);
  return konteks.PlayRancang;
}
const semuaTombol = (halaman) => halaman.semuaElemen().filter((e) => e.tag === 'button' && !e.hidden && !e.disabled && e.onclick);
function tekan(halaman, teks) {
  const daftar = semuaTombol(halaman);
  const target = daftar.find((e) => e.textContent === teks) ?? daftar.find((e) => e.textContent.startsWith(teks));
  assert.ok(target, `tombol "${teks}" harus bisa ditekan di: ${halaman.teks().slice(0, 200)}`);
  target.onclick();
}
// Bermain sampai ringkasan. pilih: nomor pilihan untuk keputusan bisnis, atau "saran". setiap dipanggil di semua layar.
function sampaiSelesai(halaman, tahap, { pilih = 'saran', setiap = () => {}, T = (x) => x } = {}) {
  const M = isi(tahap);
  const t = (teks) => { setiap(halaman); tekan(halaman, T(teks)); };
  for (const l of M.langkah) {
    const p = l.pilihan && (pilih === 'saran' ? l.pilihan.find((x) => x.saran) : l.pilihan[Math.min(pilih, l.pilihan.length - 1)]);
    if (l.jenis === 'lihat') { t(l.tombol); t(l.lanjut); continue; }
    if (l.jenis === 'taruh') t(l.ke);
    if (l.jenis === 'hubung') t(l.benar === 'satu' ? 'Satu' : 'Banyak');
    if (l.jenis === 'status') t(l.boleh ? 'Boleh' : 'Tolak');
    if (l.jenis === 'kejadian') { t(l.tombol); t(l.wajib ? 'Pasang aturan ini' : pilih === 'saran' ? 'Belum tahu, ikut saran saja' : p.judul); }
    if (l.jenis === 'izin') {
      if (pilih === 'saran') t(l.wajib ? 'Belum tahu, tunjukkan saja' : 'Belum tahu, ikut saran saja');
      else { for (const o of (p ?? l).boleh) bolehkan(halaman, M, o, T); t('Coba pintunya'); }
    }
    t({ peta: 'Petanya sudah jelas', arti: 'Lihat ringkasan' }[l.jenis] ?? 'Lanjut');
  }
  setiap(halaman);
  return halaman.kotakTeks().at(-1).value;
}
function bolehkan(halaman, M, id, T = (x) => x) {
  const { nama } = M.orang.find((o) => o.id === id);
  const target = semuaTombol(halaman).find((e) => e.atribut['aria-label']?.startsWith(`${T(nama)}: `));
  assert.ok(target, `tombol untuk ${nama}`);
  target.onclick();
}
const ids = (teks) => Array.from(teks.matchAll(/^- ([a-z0-9-]+): /gm), (m) => m[1]);

for (const tahap of ['database', 'backend']) {
  test(`${tahap}: ikut saran sampai selesai, sama dengan yang ditulis siapkan saran`, () => {
    const salinan = sampaiSelesai(buka(tahap), tahap);
    assert.deepEqual(ids(salinan), Array.from(isi(tahap).langkah.filter((l) => l.id), (l) => l.id));
    assert.doesNotMatch(salinan, /dipilih pengguna/);
    const saran = new Set(jalankan('siapkan.mjs', folder, 'saran').keluaran.split('\n'));
    for (const b of salinan.split('\n').filter((x) => x.startsWith('- '))) assert.ok(saran.has(b), `tidak ada di saran: ${b}`);
  });

  test(`${tahap}: pilihan sendiri dicatat, dan aturan wajib tetap wajib`, () => {
    for (const pilih of [0, 1, 2]) {
      const salinan = sampaiSelesai(buka(tahap), tahap, { pilih });
      for (const l of isi(tahap).langkah.filter((x) => x.id)) {
        assert.match(salinan, new RegExp(`^- ${l.id}: ${l.wajib ? 'aturan wajib' : 'dipilih pengguna'}\\.`, 'm'));
      }
    }
  });

  test(`${tahap}: seluruhnya bisa dibaca dalam bahasa Inggris`, () => {
    const simpanan = simpananBaru();
    simpanan.setItem('play-first:bahasa', 'en');
    const konteks = vm.createContext({ location: { search: '?lang=en' } });
    vm.runInContext(readFileSync(join(folder, 'play/bahasa.js'), 'utf8'), konteks);
    const periksa = (halaman) => {
      for (const e of halaman.semuaElemen()) {
        for (const teks of [...e.anak.filter((a) => typeof a === 'string'), e.atribut['aria-label'] ?? '']) {
          if (teks !== 'Bahasa / Language') assert.doesNotMatch(teks, INDONESIA, `Belum diterjemahkan: ${teks}`);
        }
      }
    };
    for (const pilih of ['saran', 0, 1, 2]) {
      const halaman = buka(tahap, simpanan);
      const salinan = sampaiSelesai(halaman, tahap, { pilih, setiap: periksa, T: konteks.Bahasa.T });
      assert.match(salinan, /recommendation used|chosen by the user/);
      halaman.id.ulang.onclick();
    }
  });

  test(`${tahap}: bagian 1 ikut tersalin, dan letaknya tetap setelah dimuat ulang`, () => {
    const simpanan = simpananBaru();
    assert.match(mainSampaiSelesai(bukaHalaman(join(folder, TEMPAT[tahap]), simpanan), 0), /^- /m);
    const halaman = buka(tahap, simpanan);
    const salinan = sampaiSelesai(halaman, tahap);
    assert.match(salinan, tahap === 'database' ? /^- stok-terakhir: [\s\S]*^- catatan-nomor: /m : /^- tebak-password: [\s\S]*^- izin-lihat-barang: /m);
    assert.doesNotMatch(halaman.teks(), /Bagian 1 belum ikut/);
    const lagi = buka(tahap, simpanan);
    assert.equal(lagi.kotakTeks().at(-1).value, salinan);
    lagi.id.kembali.onclick();
    assert.match(lagi.teks(), /Sekarang istilahnya/);
  });
}

test('salah menaruh potongan: diberi petunjuk, bukan nilai, lalu boleh mencoba lagi', () => {
  const halaman = buka('database');
  tekan(halaman, 'Ganti alamat Ani');
  tekan(halaman, 'Bongkar bukunya');
  tekan(halaman, 'Pesanan');
  assert.match(halaman.teks(), /Belum pas di Pesanan/);
  assert.doesNotMatch(halaman.teks(), /skor|nilai Anda|gagal/i);
  tekan(halaman, 'Pembeli');
  assert.match(halaman.teks(), /Betul, Pembeli/);
});

test('pintu yang terlalu longgar atau terlalu ketat tidak bisa dilewati', () => {
  const M = isi('backend');
  const halaman = buka('backend');
  tekan(halaman, 'Belum tahu, ikut saran saja');
  tekan(halaman, 'Lanjut');
  for (const o of ['pemilik', 'lain']) bolehkan(halaman, M, o);
  tekan(halaman, 'Coba pintunya');
  assert.match(halaman.teks(), /Pintunya belum pas/);
  assert.match(halaman.teks(), /Punya akun saja tidak cukup/);
  assert.match(halaman.teks(), /Anda tidak tahu harus mengirim ke mana/);
  assert.ok(!semuaTombol(halaman).some((b) => b.textContent === 'Lanjut'));
  bolehkan(halaman, M, 'lain');
  bolehkan(halaman, M, 'penjual');
  tekan(halaman, 'Coba pintunya');
  assert.match(halaman.teks(), /Pintunya aman/);
});

test('setiap susunan orang mendapat jawaban: cocok, atau alasan yang jelas', () => {
  const M = isi('backend');
  for (const l of M.langkah.filter((x) => x.jenis === 'izin')) {
    const susunan = l.pilihan ?? [{ boleh: l.boleh }];
    for (let bit = 0; bit < 16; bit += 1) {
      const dipilih = M.orang.filter((_, i) => bit & (1 << i)).map((o) => o.id);
      if (susunan.some((s) => s.boleh.length === dipilih.length && dipilih.every((o) => s.boleh.includes(o)))) continue;
      const alasan = M.orang.flatMap(({ id }) => {
        if (dipilih.includes(id) && !susunan.some((s) => s.boleh.includes(id))) return [l.lebih?.[id]];
        if (!dipilih.includes(id) && susunan.every((s) => s.boleh.includes(id))) return [l.kurang?.[id]];
        return [];
      });
      assert.ok(alasan.length && alasan.every(Boolean), `${l.id}: ${dipilih} tidak punya alasan`);
    }
  }
});

test('peta catatan mengikuti keputusan dan kartu kebutuhan', () => {
  const simpanan = simpananBaru();
  const { kartu } = (() => { const k = vm.createContext({}); vm.runInContext(readFileSync(join(folder, 'play/kebutuhan/pilah.js'), 'utf8'), k); return k.PlayPilah; })();
  const pilahan = Object.fromEntries(kartu.map((k) => [k.id, { cara: 'dipilih pengguna', pilihan: k.id === 'pilah-ulasan' || k.pokok ? 'wajib' : 'nanti' }]));
  simpanan.setItem(`play-first:${join(folder, 'play')}/kebutuhan/pilah.html`, JSON.stringify(pilahan));
  const saran = sampaiSelesai(buka('database', simpanan), 'database');
  const lain = simpananBaru();
  const kedua = sampaiSelesai(buka('database', lain), 'database', { pilih: 1 });
  assert.match(saran, /Catatan di peta: .*Jenis barang, Riwayat stok.*Ulasan\./);
  assert.doesNotMatch(saran, /Tautan sekali pakai|Buku alamat/);
  assert.match(kedua, /Catatan di peta: .*Buku alamat.*Tautan sekali pakai/);
  assert.doesNotMatch(kedua, /Jenis barang|Riwayat stok|Ulasan/);
});

test('menekan kebutuhan menyalakan catatan yang dipakainya, dan semua nama yang ditunjuk ada', () => {
  const M = isi('database');
  const nama = new Set(M.catatan.map((c) => c.nama));
  for (const n of [...M.catatan.flatMap((c) => Array.from(c.ke)), ...Object.values(M.perlu).flatMap((p) => Array.from(p))]) assert.ok(nama.has(n), n);
  const kartu = readFileSync(join(folder, 'play/kebutuhan/pilah.js'), 'utf8').matchAll(/id: '(pilah-[a-z-]+)', oleh/g);
  for (const [, id] of kartu) { assert.ok(M.perlu[id], id); assert.ok(isi('backend').perlu[id], id); }
  const simpanan = simpananBaru();
  sampaiSelesai(buka('database', simpanan), 'database');
  const halaman = buka('database', simpanan);
  halaman.id.kembali.onclick();
  halaman.id.kembali.onclick();
  const nyala = () => halaman.semuaElemen().filter((e) => e.punya('nyala')).map((e) => e.anak[0].textContent);
  assert.deepEqual(nyala(), []);
  tekan(halaman, 'Melihat status pesanan sendiri');
  assert.deepEqual(nyala(), ['Pesanan', 'Isi pesanan']);
});

test('peta tahap mengantar ke bagian 2 database dan backend', () => {
  const simpanan = simpananBaru();
  for (const tahap of ['database', 'backend']) mainSampaiSelesai(bukaHalaman(join(folder, TEMPAT[tahap]), simpanan), 0);
  const peta = bukaHalaman(join(folder, 'play'), simpanan, 'peta.html');
  const alamat = peta.semuaElemen().filter((e) => e.tag === 'a' && e.textContent === 'Lanjut bagian 2').map((e) => e.href);
  assert.deepEqual(alamat, ['rancang.html', 'backend/rancang.html']);
});

const RUSAK = [
  ['keputusan catatan hilang', 'SPEC.md', /^- catatan-alamat: .*\n/m, '', /4 Database: bagian 2 \(rancang\.html\) belum tercatat di SPEC\.md: catatan-alamat/],
  ['keputusan izin hilang', 'SPEC.md', /^- izin-ubah-harga: .*\n/m, '', /5 Backend dan keamanan: bagian 2 .*izin-ubah-harga/],
  ['catatan menunjuk yang tidak ada', 'PLAN.md', '| Pembayaran | Pesanan yang dibayar, jumlah uang, dan statusnya | Pesanan |', '| Pembayaran | Pesanan yang dibayar, jumlah uang, dan statusnya | Nota |', /Pembayaran terhubung ke "Nota", tetapi catatan itu tidak ada/],
  ['hubungan tidak ditulis', 'PLAN.md', /(\| Pembayaran \| Pesanan yang dibayar.*\|) Pesanan \|/, '$1 |', /Pembayaran belum menyebut terhubung/],
];
for (const [nama, berkas, cari, ganti, alasan] of RUSAK) {
  test(`pengecek menolak: ${nama}`, (t) => {
    const salinan = mkdtempSync(join(tmpdir(), 'play-first-'));
    t.after(() => rmSync(salinan, { recursive: true, force: true }));
    cpSync(CONTOH, salinan, { recursive: true });
    const asli = readFileSync(join(salinan, berkas), 'utf8');
    const baru = asli.replace(cari, ganti);
    assert.notEqual(baru, asli);
    writeFileSync(join(salinan, berkas), baru);
    const { kode, keluaran } = jalankan('check-rancangan.mjs', salinan);
    assert.equal(kode, 1, keluaran);
    assert.match(keluaran, alasan);
  });
}
