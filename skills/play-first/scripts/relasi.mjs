// Membaca schema.sql tanpa database: relasi mana yang kolom penghubungnya belum punya index.
// PostgreSQL membuat index untuk kunci utama dan nilai unik, tetapi tidak untuk kolom yang menunjuk ke tabel lain.

const NAMA = '(?:"[^"]+"|\\w+)';
const TABEL = `(?:${NAMA}\\.)?(${NAMA})`;
const bersih = (nama) => nama.trim().replace(/^.*\./, '').replace(/"/g, '').toLowerCase();
// Kolom dalam kurung. Yang memakai rumus, misalnya lower(email), tidak dihitung sebagai kolom biasa.
const kolom = (isi) => pecah(isi).map((x) => (/^"?\w+"?(?:\s+(?:asc|desc|nulls|first|last|\w+_ops)\b.*)?$/i.test(x.trim()) ? bersih(x.trim().split(/\s+/)[0]) : '(rumus)'));
function pecah(isi) {
  const hasil = [''];
  let dalam = 0;
  let petik = false;
  for (const huruf of isi) {
    if (huruf === "'") petik = !petik;
    if (!petik && huruf === '(') dalam += 1;
    if (!petik && huruf === ')') dalam -= 1;
    if (!petik && huruf === ',' && dalam === 0) hasil.push('');
    else hasil[hasil.length - 1] += huruf;
  }
  return hasil.map((x) => x.trim()).filter(Boolean);
}
// Isi kurung yang dibuka di posisi awal.
function kurung(teks, awal) {
  let dalam = 0;
  let petik = false;
  for (let i = awal; i < teks.length; i += 1) {
    if (teks[i] === "'") petik = !petik;
    if (petik) continue;
    if (teks[i] === '(') dalam += 1;
    if (teks[i] === ')' && (dalam -= 1) === 0) return teks.slice(awal + 1, i);
  }
  return teks.slice(awal + 1);
}

// Alasan ditulis di baris kolomnya: -- tanpa index: tabelnya hanya berisi 10 kota
const ALASAN = /--\s*(?:tanpa index|no index):\s*(\S.*)$/i;

export function relasiTanpaIndex(sql) {
  const alasan = new Set();
  for (const baris of sql.split('\n')) {
    if (ALASAN.test(baris)) alasan.add(bersih(/^\s*("[^"]+"|\w+)/.exec(baris)?.[1] ?? ''));
  }
  const isi = sql.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/--.*$/gm, '');
  const relasi = [];
  const index = [];
  const tambahRelasi = (tabel, daftar, ke) => relasi.push({ tabel, kolom: daftar, ke: bersih(ke) });
  function batasan(tabel, bagian) {
    const awal = bagian.replace(new RegExp(`^constraint\\s+${NAMA}\\s+`, 'i'), '');
    const kunci = /^(?:primary\s+key|unique(?:\s+nulls\s+(?:not\s+)?distinct)?)\s*\(([^)]*)\)/i.exec(awal);
    if (kunci) return index.push({ tabel, kolom: kolom(kunci[1]) });
    const luar = new RegExp(`^foreign\\s+key\\s*\\(([^)]*)\\)\\s*references\\s+${TABEL}`, 'i').exec(awal);
    if (luar) return tambahRelasi(tabel, kolom(luar[1]), luar[2]);
    // Larangan bertabrakan, misalnya dua jadwal di ruang yang sama, juga memakai index, kecuali kalau hanya untuk sebagian baris.
    const tabrakan = /^exclude\s+(?:using\s+\w+\s*)?(?=\()/i.exec(awal);
    if (tabrakan && !/\)\s*where\s*\(/i.test(awal)) return index.push({ tabel, kolom: pecah(kurung(awal, tabrakan[0].length)).map((x) => kolom(x.replace(/\s+with\s+\S+$/i, ''))[0]) });
    return 0;
  }
  function barisKolom(tabel, bagian) {
    const nama = new RegExp(`^(${NAMA})\\s`).exec(bagian)?.[1];
    if (!nama) return;
    if (/\b(?:primary\s+key|unique)\b/i.test(bagian)) index.push({ tabel, kolom: [bersih(nama)] });
    const ke = new RegExp(`\\breferences\\s+${TABEL}`, 'i').exec(bagian);
    if (ke) tambahRelasi(tabel, [bersih(nama)], ke[1]);
  }
  for (const m of isi.matchAll(new RegExp(`create\\s+(?:unlogged\\s+)?table\\s+(?:if\\s+not\\s+exists\\s+)?${TABEL}\\s*\\(`, 'gi'))) {
    const tabel = bersih(m[1]);
    for (const bagian of pecah(kurung(isi, m.index + m[0].length - 1))) {
      if (/^(?:constraint\b|primary\s+key|unique\b|foreign\s+key|check\b|exclude\b)/i.test(bagian)) batasan(tabel, bagian);
      else barisKolom(tabel, bagian);
    }
  }
  for (const m of isi.matchAll(new RegExp(`alter\\s+table\\s+(?:if\\s+exists\\s+)?(?:only\\s+)?${TABEL}\\s+([^;]*)`, 'gi'))) {
    for (const bagian of pecah(m[2])) {
      const kolomBaru = /^add\s+(?:column\s+)?(?:if\s+not\s+exists\s+)?(?!constraint\b|primary\b|unique\b|foreign\b|check\b|exclude\b)([\s\S]*)$/i.exec(bagian);
      if (kolomBaru) barisKolom(bersih(m[1]), kolomBaru[1]);
      else batasan(bersih(m[1]), bagian.replace(/^add\s+/i, ''));
    }
  }
  // Index sebagian (WHERE) dihitung hanya kalau syaratnya "kolomnya terisi". Yang lain tidak menemukan semua baris.
  for (const m of isi.matchAll(new RegExp(`create\\s+(?:unique\\s+)?index\\s+(?:concurrently\\s+)?(?:if\\s+not\\s+exists\\s+)?(?:${NAMA}\\s+)?on\\s+(?:only\\s+)?${TABEL}\\s*(?:using\\s+\\w+\\s*)?\\(`, 'gi'))) {
    const dalam = kurung(isi, m.index + m[0].length - 1);
    const sisa = isi.slice(m.index + m[0].length + dalam.length).split(';')[0];
    const syarat = /\bwhere\s+([\s\S]+)$/i.exec(sisa)?.[1].trim();
    const daftar = kolom(dalam);
    if (!syarat || new RegExp(`^\\(?"?${daftar[0]}"?\\s+is\\s+not\\s+null\\)?$`, 'i').test(syarat)) index.push({ tabel: bersih(m[1]), kolom: daftar });
  }
  return relasi.filter((r) => !r.kolom.some((k) => alasan.has(k))
    && !index.some((i) => i.tabel === r.tabel && r.kolom.every((k) => i.kolom.slice(0, r.kolom.length).includes(k))));
}

export const jelaskanRelasi = ({ tabel, kolom: daftar, ke }) => `schema.sql: ${tabel}.${daftar.join(', ')} menunjuk ke ${ke}, tetapi belum punya index. Tambahkan, atau tulis alasannya di baris itu: -- tanpa index: ...`;
