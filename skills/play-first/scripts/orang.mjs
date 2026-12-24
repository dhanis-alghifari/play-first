// Membaca hasil uji desain dengan orang di rancangan/uji-orang.md.
// Baris yang disalin dari halamannya:
// "- uji-desain: putaran 2, 4 dari 5 orang baru berhasil belanja tanpa dibantu, target 4 dari 5."

export const MINIMAL_ORANG = 5;
const HASIL = /^(?:putaran|round) (\d+), (\d+) (?:dari|of) (\d+) .*\btarget (\d+) (?:dari|of) (\d+)\.?$/i;

// keputusanMudah: kalimat nfr-mudah di SPEC.md, misalnya "Minimal 4 dari 5 orang baru berhasil ...".
export function cekOrang(teks, keputusanMudah) {
  const baris = [...(teks ?? '').matchAll(/^[-*]\s+uji-desain:\s*(.+?)\s*$/gm)].map((c) => c[1]);
  if (!baris.length || /^(?:belum diuji|not tested yet)\.?$/i.test(baris[0])) return { keadaan: 'belum', masalah: [] };
  if (baris.length > 1) return { keadaan: 'salah', masalah: ['baris uji-desain ada lebih dari satu. Sisakan putaran terakhir'] };
  const angka = HASIL.exec(baris[0])?.slice(1).map(Number);
  if (!angka) return { keadaan: 'salah', masalah: ['baris uji-desain tidak dikenali. Salin apa adanya dari halamannya, atau tulis "belum diuji"'] };
  const [putaran, lolos, orang, target, dari] = angka;
  const masalah = [];
  if (lolos > orang || target > dari || !dari) masalah.push(`angkanya tidak masuk akal: ${lolos} dari ${orang}, target ${target} dari ${dari}`);
  const diminta = /(\d+|semua|all)\s+(?:dari|of)\s+(?:the\s+)?(\d+)/i.exec(keputusanMudah ?? '');
  const jumlahDiminta = diminta && (Number(diminta[1]) || Number(diminta[2]));
  if (diminta && (jumlahDiminta !== target || Number(diminta[2]) !== dari)) masalah.push(`targetnya ${target} dari ${dari}, padahal nfr-mudah di SPEC.md meminta ${jumlahDiminta} dari ${diminta[2]}`);
  if (masalah.length) return { keadaan: 'salah', masalah };
  if (orang < MINIMAL_ORANG) return { keadaan: 'kurang', masalah, orang };
  if (lolos * dari < target * orang) return { keadaan: 'salah', masalah: [`putaran ${putaran}: baru ${lolos} dari ${orang} orang yang berhasil, targetnya ${target} dari ${dari}. Pilih perbaikan, lalu uji lagi`] };
  return { keadaan: 'lulus', masalah, putaran, lolos, orang };
}
