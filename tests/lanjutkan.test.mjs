// Tes untuk melanjutkan permainan setelah halaman dimuat ulang.
// Skrip halaman yang asli dijalankan dengan tiruan browser kecil, tanpa dependensi.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const baca = (relatif) => readFileSync(new URL(`../${relatif}`, import.meta.url), 'utf8');
const HTML = baca('skills/play-first/assets/index.html');
const MODEL = baca('contoh/toko-baju/play/model.js');
const SKRIP = HTML.match(/<script>([\s\S]*?)<\/script>/)[1];

const TIGA_BARU = `
  ['harga-berubah', 'produk-dihapus', 'pesanan-terbuka'].forEach(function (id) {
    PlayModel.kejadian.push(Object.assign({}, PlayModel.kejadian[1], { id: id, judul: 'Baru: ' + id }));
  });`;

class Elemen {
  constructor(tag) {
    Object.assign(this, { tag, anak: [], className: '', hidden: false, disabled: false, onclick: null });
    this.style = { setProperty() {} };
    this.classList = { add: (kelas) => { this.className += ` ${kelas}`; } };
  }
  append(...isi) { this.anak.push(...isi); }
  replaceChildren(...isi) { this.anak = isi; }
  get lastChild() { return this.anak.at(-1); }
  get textContent() { return this.anak.map((a) => (a instanceof Elemen ? a.textContent : String(a))).join(''); }
  set textContent(teks) { this.anak = [teks]; }
  setAttribute() {}
  focus() {}
  closest() { return null; }
  scrollIntoView() {}
  punya(kelas) { return this.className.split(' ').includes(kelas); }
  semua() { return this.anak.filter((a) => a instanceof Elemen).flatMap((a) => [a, ...a.semua()]); }
}

function simpananBaru() {
  const data = new Map();
  return {
    getItem: (kunci) => data.get(kunci) ?? null,
    setItem: (kunci, nilai) => { data.set(kunci, String(nilai)); },
    removeItem: (kunci) => { data.delete(kunci); },
    data,
  };
}

// Membuka halaman. Memuat ulang = membuka lagi dengan simpanan yang sama.
function buka(simpanan, { tambahan = '', lokasi = '/toko/play/index.html', setuju = true } = {}) {
  const denganId = {};
  for (const [tagHtml, tag, id] of HTML.matchAll(/<(\w+)[^>]*\sid="([^"]+)"[^>]*>/g)) {
    denganId[id] = new Elemen(tag);
    denganId[id].hidden = /\shidden[\s>]/.test(tagHtml);
  }
  const isi = denganId.isi;
  const konteks = vm.createContext({
    document: {
      getElementById: (id) => denganId[id] ?? null,
      createElement: (tag) => new Elemen(tag),
      querySelector: (pemilih) => isi.semua().find((e) => e.punya(pemilih.split('.').at(-1))) ?? null,
      documentElement: new Elemen('html'),
    },
    location: { pathname: lokasi, href: `file://${lokasi}` },
    localStorage: simpanan,
    navigator: {},
    innerWidth: 1024,
    scrollTo() {},
    confirm: () => setuju,
  });
  konteks.window = konteks;
  vm.runInContext(`${MODEL}\n${tambahan}`, konteks);
  vm.runInContext(SKRIP, konteks);

  const halaman = {
    id: denganId,
    teks: () => isi.textContent,
    ringkasan: () => isi.semua().find((e) => e.tag === 'textarea')?.value ?? '',
    // Menekan yang ditunjuk halaman: tombol di layar toko, kartu pilihan, atau tombol lanjut.
    maju(pilihan = 0) {
      const kartu = isi.semua().filter((e) => e.punya('pilih'));
      const target = isi.semua().find((e) => e.punya('tekan')) ?? kartu[pilihan] ?? denganId.lanjut;
      assert.ok(target.onclick && !target.hidden && !target.disabled, `Buntu di: ${halaman.teks()}`);
      target.onclick();
    },
    mainSampai(teks, pilihan) {
      for (let i = 0; i < 200; i += 1) {
        if (halaman.teks().includes(teks)) return;
        halaman.maju(pilihan);
      }
      assert.fail(`Tidak pernah sampai ke "${teks}"`);
    },
  };
  return halaman;
}

const SELESAI = 'Ini keputusan untuk toko Anda';

test('tiga kejadian baru: langsung lanjut ke yang baru dan keputusan lama tetap ada', () => {
  const simpanan = simpananBaru();
  const awal = buka(simpanan);
  awal.mainSampai(SELESAI, 1); // pilihan kedua, supaya beda dari saran
  const lama = awal.ringkasan();
  assert.match(lama, /Tawarkan baju yang mirip \(dipilih pengguna\)/);

  const lagi = buka(simpanan, { tambahan: TIGA_BARU });
  assert.match(lagi.teks(), /Kejadian 4 dari 6: lihat masalahnya/);
  lagi.mainSampai(SELESAI);
  assert.ok(lagi.ringkasan().startsWith(lama), lagi.ringkasan());
  assert.match(lagi.ringkasan(), /- pesanan-terbuka: aturan wajib/);
});

test('muat ulang tanpa kejadian baru kembali ke ringkasan yang sama', () => {
  const simpanan = simpananBaru();
  const awal = buka(simpanan);
  awal.mainSampai(SELESAI);
  assert.equal(buka(simpanan).ringkasan(), awal.ringkasan());
});

test('muat ulang sebelum bagian pahami selesai tidak melewatkan penjelasannya', () => {
  const simpanan = simpananBaru();
  buka(simpanan).mainSampai('Kejadian 1 dari 3: lihat hasilnya', 1);
  const lagi = buka(simpanan);
  assert.match(lagi.teks(), /Kejadian 1 dari 3: lihat hasilnya/);
  assert.match(lagi.teks(), /Pilihan: Tawarkan baju yang mirip/);
});

test('setelah dimuat ulang, Kembali tetap bisa dipakai dan tidak menghapus keputusan', () => {
  const simpanan = simpananBaru();
  buka(simpanan).mainSampai(SELESAI);
  const lagi = buka(simpanan, { tambahan: TIGA_BARU });
  assert.equal(lagi.id.kembali.disabled, false);
  lagi.id.kembali.onclick();
  assert.match(lagi.teks(), /Kejadian 3 dari 6: pahami/);
  while (!lagi.id.kembali.disabled) lagi.id.kembali.onclick();
  assert.match(lagi.teks(), /Pemanasan/);
  assert.match(buka(simpanan, { tambahan: TIGA_BARU }).teks(), /Kejadian 4 dari 6/);
});

test('keputusan ditanyakan lagi kalau pilihannya sudah tidak ada', () => {
  const simpanan = simpananBaru();
  buka(simpanan).mainSampai(SELESAI, 1);
  const lagi = buka(simpanan, { tambahan: 'PlayModel.kejadian[0].pilihan.pop();' });
  assert.match(lagi.teks(), /Kejadian 1 dari 3: lihat masalahnya/);
});

test('Mulai dari awal menghapus keputusan setelah pengguna setuju', () => {
  const simpanan = simpananBaru();
  assert.ok(buka(simpanan).id.ulang, 'Tombol Mulai dari awal belum ada');
  assert.match(HTML, /<button[^>]*id="ulang"[^>]*>Mulai dari awal<\/button>/);
  assert.equal(buka(simpanan).id.ulang.hidden, true, 'Belum ada yang bisa diulang');
  buka(simpanan).mainSampai(SELESAI);

  const batal = buka(simpanan, { setuju: false });
  batal.id.ulang.onclick();
  assert.match(batal.teks(), new RegExp(SELESAI));
  assert.match(buka(simpanan).teks(), new RegExp(SELESAI));

  const jadi = buka(simpanan);
  assert.equal(jadi.id.ulang.hidden, false);
  jadi.id.ulang.onclick();
  assert.match(jadi.teks(), /Pemanasan/);
  assert.equal(jadi.id.kembali.disabled, true);
  assert.match(buka(simpanan).teks(), /Pemanasan/);
});

test('keputusan toko lain tidak tercampur', () => {
  const simpanan = simpananBaru();
  buka(simpanan, { lokasi: '/toko-a/play/index.html' }).mainSampai(SELESAI);
  assert.match(buka(simpanan, { lokasi: '/toko-a/play/index.html' }).teks(), new RegExp(SELESAI));
  assert.match(buka(simpanan, { lokasi: '/toko-b/play/index.html' }).teks(), /Pemanasan/);
});

test('simpanan rusak atau diblokir browser tidak menghentikan permainan', () => {
  const rusak = simpananBaru();
  buka(rusak).mainSampai(SELESAI);
  assert.ok(rusak.data.size > 0, 'Keputusan belum disimpan');
  for (const nilai of ['{bukan json', 'null', '[]', '{"stok-terakhir":null}']) {
    for (const kunci of rusak.data.keys()) rusak.data.set(kunci, nilai);
    assert.match(buka(rusak).teks(), /Pemanasan/);
  }
  const tolak = () => { throw new Error('diblokir'); };
  buka({ getItem: tolak, setItem: tolak, removeItem: tolak }).mainSampai(SELESAI);
});
