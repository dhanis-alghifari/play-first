// Tiruan browser kecil untuk menjalankan halaman permainan yang asli tanpa dependensi.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

class Elemen {
  constructor(tag) {
    Object.assign(this, { tag, anak: [], className: '', hidden: false, disabled: false, onclick: null, atribut: {}, value: '' });
    this.style = { setProperty() {} };
    this.classList = { add: (kelas) => { this.className += ` ${kelas}`; } };
  }
  append(...isi) { this.anak.push(...isi); }
  replaceChildren(...isi) { this.anak = isi; }
  get lastChild() { return this.anak.at(-1); }
  get textContent() { return this.anak.map((a) => (a instanceof Elemen ? a.textContent : String(a))).join(''); }
  set textContent(teks) { this.anak = [teks]; }
  setAttribute(nama, nilai) { this.atribut[nama] = nilai; }
  focus() {}
  closest() { return null; }
  scrollIntoView() {}
  punya(kelas) { return this.className.split(' ').includes(kelas); }
  semua() { return this.anak.filter((a) => a instanceof Elemen).flatMap((a) => [a, ...a.semua()]); }
}

export function simpananBaru() {
  const data = new Map();
  return {
    getItem: (kunci) => data.get(kunci) ?? null,
    setItem: (kunci, nilai) => { data.set(kunci, String(nilai)); },
    removeItem: (kunci) => { data.delete(kunci); },
  };
}

// Membuka satu halaman permainan, atau peta, dari folder yang sudah disiapkan.
export function bukaHalaman(folder, simpanan = simpananBaru(), berkas = 'index.html') {
  const lokasi = join(folder, berkas);
  const html = readFileSync(lokasi, 'utf8');
  const denganId = {};
  for (const [tagHtml, tag, id] of html.matchAll(/<(\w+)[^>]*\sid="([^"]+)"[^>]*>/g)) {
    denganId[id] = new Elemen(tag);
    denganId[id].hidden = /\shidden[\s>]/.test(tagHtml);
  }
  const { isi } = denganId;
  const konteks = vm.createContext({
    document: {
      getElementById: (id) => denganId[id] ?? null,
      createElement: (tag) => new Elemen(tag),
      createElementNS: (_, tag) => new Elemen(tag),
      createTextNode: (teks) => Object.assign(new Elemen('#teks'), { anak: [teks] }),
      querySelector: (pemilih) => isi?.semua().find((e) => e.punya(pemilih.split('.').at(-1))) ?? null,
      documentElement: new Elemen('html'),
    },
    location: { pathname: lokasi, href: `file://${lokasi}` },
    localStorage: simpanan,
    navigator: {},
    URL,
    innerWidth: 1024,
    scrollTo() {},
    confirm: () => true,
    // Hitungan mundur langsung habis.
    setTimeout: (fungsi) => { fungsi(); return 0; },
    clearTimeout() {},
  });
  konteks.window = konteks;
  // bahasa.js dimuat dari alamat yang ditulis di halamannya. Alamat yang tidak ada dilewati, seperti di browser.
  for (const [, alamat] of html.matchAll(/<script src="([^"]*bahasa\.js)">/g)) {
    const bahasa = join(folder, alamat);
    if (existsSync(bahasa)) vm.runInContext(readFileSync(bahasa, 'utf8'), konteks);
  }
  // Isi halamannya: satu file di folder yang sama, dan kartu kebutuhan untuk galeri.
  for (const [, alamat] of html.matchAll(/<script src="((?:model|pilah|uji|desain|orang|rancang|(?:\.\.\/)?kebutuhan\/pilah)\.js)">/g)) {
    const isian = join(folder, alamat);
    if (existsSync(isian)) vm.runInContext(readFileSync(isian, 'utf8'), konteks);
  }
  for (const [, skrip] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInContext(skrip, konteks);

  const terlihat = () => isi.semua();
  let laci = 0;
  return {
    id: denganId,
    teks: () => isi.textContent,
    teksSemua: () => Object.values(denganId).map((e) => e.textContent).join('\n'),
    semuaElemen: () => Object.values(denganId).flatMap((e) => [e, ...e.semua()]),
    kotakTeks: () => terlihat().filter((e) => e.tag === 'textarea'),
    // pilih: nomor kartu, atau "saran" untuk "Belum tahu, ikut saran saja".
    maju(pilih = 0) {
      const kartu = terlihat().filter((e) => e.punya('pilih') && !e.disabled);
      // Menaruh potongan: dicoba satu per satu, karena yang salah boleh diulang.
      const tempat = terlihat().filter((e) => e.punya('pilih-laci'));
      const target = terlihat().find((e) => e.punya('tekan'))
        ?? tempat[laci++ % (tempat.length || 1)]
        ?? (kartu.length ? (pilih === 'saran' ? terlihat().find((e) => e.punya('sela')) : kartu[Math.min(pilih, kartu.length - 1)]) : denganId.lanjut);
      if (!target?.onclick || target.hidden || target.disabled) throw new Error(`Buntu di: ${isi.textContent.slice(0, 200)}`);
      target.onclick();
    },
  };
}

// Bermain sampai halaman ringkasan, lalu mengembalikan teks yang akan disalin.
export function mainSampaiSelesai(halaman, pilih) {
  for (let langkah = 0; langkah < 300; langkah += 1) {
    if (/Ini keputusan untuk (?:toko|aplikasi) Anda|These are the decisions for your (?:shop|app)/.test(halaman.teks())) return halaman.kotakTeks().at(-1).value;
    halaman.maju(pilih);
  }
  throw new Error('Permainan tidak pernah sampai ringkasan');
}
