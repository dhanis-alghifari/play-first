// Membaca rancangan/tokens.json, dan menerjemahkannya dari dan ke bentuk yang dipakai Figma.
// tokens.json memakai bentuk pendek ("16px", "#27408b"). FigCraft membaca bentuk itu langsung.
// Impor bawaan Figma meminta bentuk panjang: ukuran { value, unit } dan warna dengan angka RGB.

export function daftarToken(isi, jalan = [], jenis) {
  const hasil = [];
  const jenisGrup = isi?.$type ?? jenis;
  for (const [nama, nilai] of Object.entries(isi ?? {})) {
    if (nama.startsWith('$') || typeof nilai !== 'object' || nilai === null) continue;
    if ('$value' in nilai) hasil.push({ nama: [...jalan, nama].join('.'), jenis: nilai.$type ?? jenisGrup, nilai: nilai.$value, keterangan: nilai.$description });
    else hasil.push(...daftarToken(nilai, [...jalan, nama], jenisGrup));
  }
  return hasil;
}

// Yang gagal diam-diam di Figma: huruf berupa daftar menjadi satu nama huruf yang tidak ada, dan ukuran selain px dianggap px.
export function cekBentukToken(isi) {
  const masalah = [];
  for (const { nama, jenis, nilai } of daftarToken(isi)) {
    if (!jenis) masalah.push(`tokens.json: ${nama} belum punya $type`);
    if (jenis === 'fontFamily' && (typeof nilai !== 'string' || nilai.includes(','))) {
      masalah.push(`tokens.json: ${nama} harus satu nama huruf, contohnya "Inter". Huruf cadangan ditulis di $extensions`);
    }
    if (jenis === 'dimension' && !/^\d+(?:\.\d+)?px$/.test(nilai)) masalah.push(`tokens.json: ${nama} harus berbentuk seperti "16px"`);
  }
  return masalah;
}

const bulat = (angka) => Math.round(angka * 10000) / 10000;
function keFigma(jenis, nilai) {
  if (typeof nilai === 'string' && /^\{.+\}$/.test(nilai)) return nilai;
  if (jenis === 'dimension') return { value: parseFloat(nilai), unit: 'px' };
  if (jenis === 'color') return { colorSpace: 'srgb', components: [1, 3, 5].map((i) => bulat(parseInt(nilai.slice(i, i + 2), 16) / 255)), alpha: 1, hex: nilai.toLowerCase() };
  return nilai;
}
export function untukFigma(isi) {
  const hasil = {};
  for (const { nama, jenis, nilai, keterangan } of daftarToken(isi)) {
    const jalan = nama.split('.');
    let tempat = hasil;
    for (const bagian of jalan.slice(0, -1)) tempat = tempat[bagian] ??= {};
    tempat[jalan.at(-1)] = { $type: jenis, $value: keFigma(jenis, nilai), ...(keterangan && { $description: keterangan }) };
  }
  return hasil;
}

// Menyamakan bentuk pendek, bentuk Figma, dan hasil ekspor FigCraft (angka tanpa satuan, warna r g b).
const dua = (angka) => Math.round(angka * 255).toString(16).padStart(2, '0');
export function samakan(nilai, warna) {
  if (nilai && typeof nilai === 'object') {
    if ('value' in nilai) return samakan(nilai.value, warna);
    if (Array.isArray(nilai.components)) return `#${nilai.components.slice(0, 3).map(dua).join('')}`;
    if ('r' in nilai) return `#${[nilai.r, nilai.g, nilai.b].map(dua).join('')}`;
    if (typeof nilai.hex === 'string') return samakan(nilai.hex, true);
    return JSON.stringify(nilai);
  }
  if (typeof nilai === 'number') return String(bulat(nilai));
  const teks = String(nilai).trim();
  if (warna || /^#[0-9a-f]{6}(?:ff)?$/i.test(teks)) return teks.toLowerCase().slice(0, 7);
  return /^\d+(?:\.\d+)?px$/.test(teks) ? String(parseFloat(teks)) : teks;
}
export function bandingkan(asli, dariFigma) {
  // Sebagian ekspor memakai garis miring, sebagian grup bertingkat. Keduanya dibaca sama.
  const peta = (isi) => new Map(daftarToken(isi).map((t) => [t.nama.replaceAll('/', '.'), samakan(t.nilai, t.jenis === 'color')]));
  const a = peta(asli);
  const b = peta(dariFigma);
  return {
    berubah: [...a].filter(([nama, nilai]) => b.has(nama) && b.get(nama) !== nilai).map(([nama, nilai]) => ({ nama, dari: nilai, menjadi: b.get(nama) })),
    hilang: [...a.keys()].filter((nama) => !b.has(nama)),
    baru: [...b.keys()].filter((nama) => !a.has(nama)),
  };
}
