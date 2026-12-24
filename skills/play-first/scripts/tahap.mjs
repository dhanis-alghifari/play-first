// Daftar tahap: sepuluh tahap inti dan dua tahap tambahan. Dipakai siapkan.mjs dan check-rancangan.mjs
// supaya urutannya selalu sama. Tahap tambahan boleh tidak dipakai, dan pengecek tidak menagihnya.

export const TAHAP = [
  { id: 'kebutuhan', nama: 'Kebutuhan', mesin: 'index.html', lanjutan: 'pilah', main: 'Satu hari di toko, lalu memilah kebutuhan', belajar: 'Apa yang harus bisa dilakukan, dan seberapa baik' },
  { id: 'tampilan', nama: 'Tampilan', mesin: 'pilihan.html', lanjutan: 'desain', isiLanjutan: 'galeri', main: 'Belanja di dua toko, lalu memeriksa semua halaman', belajar: 'Halaman, alur belanja, dan cara memilih referensi' },
  { id: 'design-system', nama: 'Design system', mesin: 'pilihan.html', lanjutan: 'desain', isiLanjutan: 'keadaan', main: 'Ganti satu warna, lalu melengkapi keadaan komponen', belajar: 'Warna, huruf, dan komponen yang dipakai bersama' },
  { id: 'database', nama: 'Database', mesin: 'index.html', lanjutan: 'rancang', isiLanjutan: 'catatan', main: 'Rebutan stok, lalu membongkar nota menjadi catatan', belajar: 'Apa yang dicatat dan bagaimana catatan tetap benar' },
  { id: 'backend', nama: 'Backend dan keamanan', mesin: 'index.html', lanjutan: 'rancang', isiLanjutan: 'izin', main: 'Menjadi orang iseng, lalu menentukan siapa boleh apa', belajar: 'Pengecekan, hak akses, password, dan kabar pembayaran' },
  { id: 'frontend', nama: 'Frontend', mesin: 'rancang.html', main: 'Menghadapi keranjang yang hilang, lalu menyambungkan halaman ke backend', belajar: 'Apa yang diingat layar, dan cara layar berkata jujur' },
  { id: 'sistem', nama: 'Desain sistem', mesin: 'index.html', main: 'Hari promo dan layanan yang mati', belajar: 'Tetap stabil saat ramai dan saat ada gangguan' },
  { id: 'tech-stack', nama: 'Tech stack', mesin: 'pilihan.html', main: 'Tiga paket melewati satu tahun yang sama', belajar: 'Memilih teknologi dengan alasan' },
  { id: 'kode', nama: 'Struktur kode dan aturan AI', mesin: 'index.html', main: 'Mengubah ongkir dan mengawasi AI', belajar: 'Susunan folder dan cara bekerja dengan AI' },
  { id: 'infra', nama: 'Infra', mesin: 'index.html', main: 'Hari peluncuran yang tidak beruntung', belajar: 'Rilis, cadangan, kunci rahasia, dan pemantauan' },
  { id: 'operasional', nama: 'Kasir, gudang, dan tim', mesin: 'index.html', tambahan: true, main: 'Satu hari kerja di kios', belajar: 'Siapa boleh apa, stok yang bisa dilacak, dan bukti kerja' },
  { id: 'asisten', nama: 'Asisten AI', mesin: 'index.html', tambahan: true, main: 'Asisten yang menjawab chat dan bekerja terjadwal', belajar: 'Apa yang boleh dikerjakan AI, dan apa yang tetap diputuskan orang' },
];

// lanjutan: bagian kedua sebuah tahap, yaitu <nama>.html dan <nama>.js di folder yang sama.
// isiLanjutan: nama file di assets/kejadian kalau berbeda dari nama halamannya.
export const NAMA_LANJUTAN = { pilah: 'PlayPilah', desain: 'PlayDesain', rancang: 'PlayRancang' };

// Nama isi permainan untuk setiap mesin utama.
export const NAMA_UTAMA = { 'index.html': 'PlayModel', 'pilihan.html': 'PlayPilihan', 'rancang.html': 'PlayRancang' };

export const COBA_DULU = ['kebutuhan', 'tampilan', 'database'];

// Tahap database tetap di play/ supaya permainan dari versi pertama masih bisa dilanjutkan.
export function folderTahap(id) {
  return id === 'database' ? 'play' : `play/${id}`;
}

// Halaman galeri di SPEC.md, misalnya "Rak toko" menjadi galeri-rak-toko. Cara hitungnya sama dengan di desain.html.
export function idHalaman(nama) {
  return `galeri-${nama.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
}
