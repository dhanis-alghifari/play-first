// Halaman contoh. Semua rupanya datang dari komponen.css, jadi tidak ada warna atau ukuran di sini.
const ambil = (id) => document.getElementById(id);
const grup = ['hari', 'jam'].map(ambil);
const terpilih = (kotak) => kotak.querySelector('[aria-pressed="true"]');
const salah = (alasan, ya) => { alasan.hidden = !ya; return ya; };

for (const kotak of grup) {
  for (const tombol of kotak.querySelectorAll('.pilihan:not(:disabled)')) {
    tombol.onclick = () => {
      terpilih(kotak)?.setAttribute('aria-pressed', 'false');
      tombol.setAttribute('aria-pressed', 'true');
      salah(kotak.querySelector('.alasan'), false);
      ambil('kabar').hidden = true;
    };
  }
}

ambil('pesan').onsubmit = (kejadian) => {
  kejadian.preventDefault();
  const nama = ambil('nama');
  const kosong = [
    ...grup.filter((kotak) => salah(kotak.querySelector('.alasan'), !terpilih(kotak))).map((kotak) => kotak.querySelector('.pilihan')),
    ...(salah(ambil('alasan-nama'), !nama.value.trim()) ? [nama] : []),
  ];
  nama.setAttribute('aria-invalid', String(!nama.value.trim()));
  ambil('kabar').hidden = true;
  if (kosong.length) { kosong[0].focus(); return; }

  const kirim = ambil('kirim');
  kirim.disabled = true;
  kirim.setAttribute('aria-busy', 'true');
  kirim.textContent = 'Sebentar...';
  // Pura-pura menunggu jawaban. Aplikasi asli menunggu backend sebelum menulis kabar ini.
  setTimeout(() => {
    kirim.disabled = false;
    kirim.removeAttribute('aria-busy');
    kirim.textContent = 'Pesan jam ini';
    ambil('kabar').textContent = `Contoh selesai: ${terpilih(grup[0]).textContent} pukul ${terpilih(grup[1]).textContent} untuk ${nama.value.trim()}.`;
    ambil('kabar').hidden = false;
  }, 700);
};
