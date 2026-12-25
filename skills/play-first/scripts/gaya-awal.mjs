// Titik awal design system untuk aplikasi apa saja, disusun dari keputusan di SPEC.md.
// Yang dipakai hanya empat pilihan: warna-utama, huruf, sudut, dan jarak. Sisanya diturunkan supaya kontrasnya pasti cukup.

import { kontras } from './kontras.mjs';
import { keputusan } from './saran.mjs';

const campur = (hex, dengan, bagian) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - bagian) + parseInt(dengan.slice(i, i + 2), 16) * bagian).toString(16).padStart(2, '0')).join('')}`;
// Menggeser warna sedikit demi sedikit sampai cukup mudah dibaca.
function sampai(hex, menuju, cukup) {
  for (let bagian = 0; bagian <= 1; bagian += 0.02) { const w = campur(hex, menuju, bagian); if (cukup(w)) return w; }
  return menuju;
}

// Kata yang dipakai halaman permainan, dalam dua bahasa.
const KATA = {
  huruf: { bersih: /bersih|clean/i, klasik: /klasik|classic/i, ramah: /ramah|friendly/i },
  sudut: { tegas: /tegas|sharp/i, lembut: /lembut|soft/i, bulat: /bulat|round/i },
  jarak: { lega: /lega|more space/i, rapat: /rapat|less space/i },
};
// Huruf bawaan HP dan laptop, jadi tidak ada yang diunduh.
const HURUF = {
  bersih: ['system-ui', ['-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']],
  klasik: ['Georgia', ['Times New Roman', 'serif']],
  ramah: ['ui-rounded', ['Arial Rounded MT Bold', 'Trebuchet MS', 'sans-serif']],
};
const SUDUT = { tegas: [2, 3, 3, 4], lembut: [8, 12, 12, 16], bulat: [12, 22, 20, 24] };
const JARAK = { lega: [4, 8, 12, 16, 24, 40], rapat: [4, 6, 8, 12, 18, 28] };

const isi = (nilai, tambahan) => ({ $value: nilai, ...(tambahan && { $description: tambahan }) });
const ukuran = (nama, angka) => ({ $type: 'dimension', ...Object.fromEntries(nama.map((n, i) => [n, isi(`${angka[i]}px`)])) });

export function tokenAwal(spec) {
  const pilihan = keputusan(spec);
  const utama = /#[0-9a-f]{6}\b/i.exec(pilihan.get('warna-utama') ?? '')?.[0].toLowerCase();
  if (!utama) return { masalah: 'SPEC.md belum berisi keputusan warna-utama, contohnya "- warna-utama: dipilih pengguna. Hijau daun (#17663f)."\nMainkan dulu play/gaya/index.html, lalu tempel hasilnya di SPEC.md' };
  if (kontras('#ffffff', utama) < 4.5) {
    const gelap = sampai(utama, '#000000', (w) => kontras('#ffffff', w) >= 4.6);
    return { masalah: `Warna ${utama} terlalu terang untuk tulisan putih di tombol. Yang mirip dan cukup gelap: ${gelap}. Tanyakan ke pengguna, lalu ganti di SPEC.md` };
  }
  const pilih = (id, bawaan) => Object.entries(KATA[id]).find(([, pola]) => pola.test(pilihan.get(id) ?? ''))?.[0] ?? bawaan;
  const [huruf, cadangan] = HURUF[pilih('huruf', 'bersih')];
  const aplikasi = (pilihan.get('gaya-aplikasi') ?? '').replace(/^[.\s]+|[.\s]+$/g, '');
  const [jenis, nama] = aplikasi.split(/, (?:namanya|called) /);
  return {
    jenis, nama,
    token: {
      color: {
        $type: 'color',
        utama: isi(utama, 'Tombol utama, tautan, dan yang paling penting di layar'),
        // Warna yang sudah sangat gelap dibuat lebih terang saat ditekan, supaya bedanya tetap terlihat.
        'utama-ditekan': isi(kontras('#ffffff', utama) > 13 ? sampai(campur(utama, '#ffffff', 0.18), '#000000', (w) => kontras('#ffffff', w) >= 4.5) : campur(utama, '#000000', 0.25), 'Tombol utama saat ditekan atau menunggu'),
        'utama-lembut': isi(sampai(campur(utama, '#ffffff', 0.9), '#ffffff', (w) => kontras(utama, w) >= 4.5), 'Tombol kedua saat ditekan, dan pilihan yang disorot'),
        'tulisan-di-utama': isi('#ffffff'),
        tulisan: isi('#1c2430'),
        'tulisan-redup': isi('#566071', 'Keterangan, bukan isi utama'),
        latar: isi('#ffffff'),
        'latar-lembut': isi('#f2f4f7', 'Kotak memuat dan latar bagian'),
        garis: isi('#d9dee6', 'Pemisah dan pinggir kartu'),
        'garis-isian': isi('#7d8798', 'Pinggir kolom isian, harus terlihat jelas'),
        berhasil: isi('#17663f'),
        'berhasil-lembut': isi('#e6f3ec'),
        gagal: isi('#a8281b', 'Pesan gagal dan tombol yang menghapus'),
        'gagal-ditekan': isi('#841c12'),
        'gagal-lembut': isi('#fdeeec'),
        'tulisan-di-gagal': isi('#ffffff'),
        tunggu: isi('#7a4b00', 'Sedang menunggu atau perlu perhatian'),
        'tunggu-lembut': isi('#fdf2dc'),
        info: isi('#2b4a7a', 'Keterangan dan garis fokus'),
        'info-lembut': isi('#eaf0f9'),
      },
      font: {
        utama: { $type: 'fontFamily', $value: huruf, $extensions: { 'play-first.cadangan': cadangan } },
        ...ukuran(['kecil', 'keterangan', 'isi', 'sedang', 'bagian', 'judul', 'angka-besar'], [13, 15, 16, 18, 20, 28, 36]),
      },
      spacing: ukuran(['tipis', 'kecil', 'rapat', 'sedang', 'besar', 'bagian'], JARAK[pilih('jarak', 'lega')]),
      radius: ukuran(['kecil', 'tombol', 'kartu', 'kotak', 'penuh'], [...SUDUT[pilih('sudut', 'lembut')], 999]),
    },
  };
}

// Tiga belas komponen yang ada di hampir semua aplikasi. Lembar contoh di assets/lembar berisi daftar yang sama.
const KOMPONEN = [
  ['Tombol utama', 'Satu per layar, untuk langkah terpenting', 'biasa, ditekan, fokus, menunggu, mati'],
  ['Tombol kedua', 'Kembali, Coba lagi, dan langkah tambahan', 'biasa, ditekan, fokus, menunggu, mati'],
  ['Tombol yang menghapus', 'Hapus dan batalkan', 'biasa, ditekan, fokus, menunggu, mati'],
  ['Kolom isian', 'Semua formulir', 'kosong, terisi, fokus, salah'],
  ['Pilihan', 'Memilih satu dari beberapa: ukuran, jam, atau kategori', 'biasa, ditekan, dipilih, tidak bisa'],
  ['Kartu', 'Satu hal dengan gambar atau keterangan', 'biasa, memuat'],
  ['Baris daftar', 'Banyak hal yang serupa', 'biasa, memuat'],
  ['Tabel', 'Data yang perlu dibandingkan', 'biasa'],
  ['Angka ringkasan', 'Satu angka yang dilihat lebih dulu', 'biasa'],
  ['Pesan', 'Kabar setelah menekan sesuatu', 'berhasil, gagal, keterangan'],
  ['Penanda status', 'Keadaan satu hal, selalu dengan tulisan', 'selesai, menunggu, keterangan, gagal, tidak aktif'],
  ['Daftar', 'Saat isinya tidak ada atau tidak bisa dibuka', 'kosong, gagal'],
  ['Menu atas', 'Semua halaman', 'biasa, dibuka'],
];

export function komponenAwal({ nama, jenis }) {
  return `# Design system

Seragam ${nama || 'aplikasi ini'}${jenis ? ` (${jenis.toLowerCase()})` : ''}. Warna, huruf, jarak, dan sudut disimpan di [tokens.json](tokens.json). Halaman memanggil namanya, bukan menulis nilainya.

## Sebelum membuat apa pun

1. Cari komponennya di tabel di bawah. Kalau ada, pakai.
2. Kalau belum ada, tambahkan dulu ke tabel ini dan ke lembar contoh, lengkap dengan semua keadaannya. Baru dipakai di halaman.
3. Susun halamannya dari komponen itu. Warna dan ukuran hanya dipanggil dengan namanya.

Ini berlaku untuk halaman baru, perbaikan kecil, email, dan kotak pesan.

## Komponen

| Komponen | Dipakai di | Keadaan |
|---|---|---|
${KOMPONEN.map((k) => `| ${k.join(' | ')} |`).join('\n')}

Baris yang tidak dipakai boleh dihapus. Yang baru ditambahkan saat dibutuhkan, bukan sekarang.

## Aturan

- Satu layar punya satu tombol utama.
- Status dan pesan selalu memakai tulisan, tidak hanya warna.
- Tombol yang menunggu mengganti tulisannya dan tetap mudah dibaca. Yang dipudarkan hanya tombol mati.
- Semua yang bisa ditekan berubah saat ditekan, dan tingginya minimal 44 piksel.
- Daftar yang kosong berisi satu kalimat dan satu tombol ke langkah berikutnya.
`;
}
