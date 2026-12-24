// Gambar kue latihan, dilihat dari atas. Digambar dengan kode, jadi tidak memakai foto milik orang lain.
const kanvas = (latar, isi) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${latar}"/>${isi}</svg>`;
const putar = (n, jarak, kerja, mulai = 0) => Array.from({ length: n }, (_, i) => { const s = ((i / n) * 2 + mulai) * Math.PI; return kerja(200 + jarak * Math.cos(s), 200 + jarak * Math.sin(s), i); }).join('');
const lingkar = (x, y, r, warna, sifat = '') => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${warna}" ${sifat}/>`;
const piring = (warna = '#ffffff', tepi = '#00000014') => `${lingkar(200, 210, 166, '#00000018')}${lingkar(200, 200, 166, warna)}${lingkar(200, 200, 140, 'none', `stroke="${tepi}" stroke-width="3"`)}`;

const kueBulat = (latar, dasar, atas, krim, hiasan) => kanvas(latar, `${piring()}${lingkar(200, 206, 124, '#00000022')}${lingkar(200, 200, 124, dasar)}${lingkar(200, 200, 106, atas)}${putar(16, 112, (x, y) => `${lingkar(x, y, 15, krim)}${lingkar(x - 3, y - 4, 6, '#ffffff66')}`)}${hiasan}`);
const ceri = (x, y) => `${lingkar(x, y + 2, 13, '#00000030')}${lingkar(x, y, 13, '#c22f35')}${lingkar(x - 4, y - 4, 4, '#ffffffaa')}`;
const stroberi = (x, y, i) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i * 60 + 90})"><path d="M0-24C16-24 22-10 17 4 13 16 5 24 0 26-5 24-13 16-17 4-22-10-16-24 0-24Z" fill="#d43d45"/><path d="M-12-22 0-14 12-22 4-28H-4Z" fill="#5d8a4a"/><g fill="#f7d9a0"><circle cx="-6" cy="-4" r="2"/><circle cx="6" cy="-4" r="2"/><circle cx="0" cy="6" r="2"/><circle cx="-5" cy="13" r="2"/><circle cx="6" cy="12" r="2"/></g></g>`;

const nastar = (atas) => (x, y) => `${lingkar(x, y + 5, 33, '#00000022')}${lingkar(x, y, 33, '#d9942f')}${lingkar(x, y - 2, 28, '#eab04a')}${lingkar(x - 9, y - 11, 9, '#f8d58b')}${atas(x, y)}`;
const cengkih = (x, y) => lingkar(x, y, 5, '#5b341b');
const keju = (x, y) => `<g stroke="#fff1b8" stroke-width="5" stroke-linecap="round"><path d="M${x - 12} ${y - 4}l14-6M${x - 8} ${y + 8}l18-4M${x + 2} ${y + 2}l10 8"/></g>`;
const tataNastar = (atas) => `${putar(6, 82, nastar(atas), 1 / 6)}${nastar(atas)(200, 200)}`;

const loyang = (hiasan) => `<rect x="58" y="68" width="284" height="284" rx="22" fill="#00000020"/><rect x="58" y="58" width="284" height="284" rx="22" fill="#c9ccd1"/><rect x="70" y="70" width="260" height="260" rx="14" fill="#eceef0"/>${[0, 1, 2].flatMap((b) => [0, 1, 2].map((k) => { const [x, y] = [82 + k * 81, 82 + b * 81]; return `<rect x="${x}" y="${y + 4}" width="74" height="74" rx="9" fill="#2a150d"/><rect x="${x}" y="${y}" width="74" height="74" rx="9" fill="#4f2a1b"/>${hiasan(x, y, b * 3 + k)}`; })).join('')}`;
const kacang = (x, y, i) => [[20, 24], [50, 18], [36, 44], [58, 56], [16, 58]].map(([a, b], n) => `<ellipse cx="${x + a}" cy="${y + b}" rx="8" ry="5" fill="#d9a766" transform="rotate(${(i * 37 + n * 61) % 180} ${x + a} ${y + b})"/>`).join('');
const parut = (x, y, i) => Array.from({ length: 9 }, (_, n) => { const [a, b] = [12 + ((n * 23 + i * 7) % 48), 14 + ((n * 17 + i * 11) % 46)]; return `<path d="M${x + a} ${y + b}l${n % 2 ? 11 : 5} ${n % 3 ? 6 : -7}" stroke="#f6cf62" stroke-width="5" stroke-linecap="round"/>`; }).join('');

export const KUE = [
  ['Brownies Keju', 'Satu loyang, 20 x 20 cm', 'Brownies', 110_000, kanvas('#e7edf0', loyang(parut))],
  ['Brownies Panggang', 'Satu loyang, 20 x 20 cm', 'Brownies', 95_000, kanvas('#dfe7e2', loyang(kacang))],
  ['Nastar Keju 1 toples', 'Isi selai nanas, taburan keju', 'Nastar', 95_000, kanvas('#dce6ea', `${piring('#fdfdfc')}${tataNastar(keju)}`)],
  ['Nastar 1 toples', 'Isi selai nanas', 'Nastar', 85_000, kanvas('#e3e9dc', `${piring('#fdfdfc')}${tataNastar(cengkih)}`)],
  ['Kue Ulang Tahun Stroberi', 'Diameter 20 cm', 'Kue ulang tahun', 270_000, kueBulat('#d9e5e1', '#f3e3dd', '#fdf3ef', '#ffffff', `${putar(6, 54, stroberi)}`)],
  ['Kue Ulang Tahun Cokelat', 'Diameter 20 cm', 'Kue ulang tahun', 250_000, kueBulat('#efdedd', '#3d2015', '#5b3222', '#7a4a34', `${putar(8, 66, ceri)}${putar(5, 24, (x, y) => lingkar(x, y, 10, '#7a4a34'))}`)],
];
