  // Jalur "Cepat jadi" untuk aplikasi apa saja: lima kejadian. Yang khas dari cerita pengguna didahulukan,
  // lalu yang paling berisiko dari AMAN dan DATA. Yang polanya sudah ada di cerita pengguna tidak diulang.
  var KHAS = (APLIKASI.khas || []).map(dariPola);
  var SAMA = { rebutan: 'data-rebutan', berulang: 'data-dobel', 'tanpa-jejak': 'aman-tanpa-jejak', 'salah-orang': 'aman-milik-orang', 'gagal-diam': 'aman-gagal-diam' };
  var sudah = (APLIKASI.khas || []).map(function (x) { return SAMA[x.pola]; }).concat(CIRI.rebutan ? [] : 'data-rebutan');
  // asal: halaman tempat kejadian itu bisa dimainkan lebih dalam. Keputusan di sini ikut tercatat di sana.
  function umum(sumber, asal) {
    return sumber.kejadian.filter(function (k) { return sudah.indexOf(k.id) < 0; }).map(function (k) {
      return Object.assign({}, k, { asal: asal, papan: sumber.papan, label: sumber.label });
    });
  }
  var UMUM = umum(AMAN, 'aman/index.html').concat(umum(DATA, 'data/index.html'));
  var URUTAN = (APLIKASI.utama || []).concat(['aman-milik-orang', 'aman-kabar-bayar-palsu', 'data-rebutan', 'aman-peran', 'data-dobel', 'data-induk-dihapus', 'aman-isian-kode', 'aman-gagal-diam', 'cepat-cari']);
  var dipilih = URUTAN.filter(function (id, i) { return URUTAN.indexOf(id) === i; })
    .map(function (id) { return UMUM.find(function (k) { return k.id === id; }); }).filter(Boolean).slice(0, 5 - KHAS.length);

  globalThis.PlayModel = {
    toko: { nama: APLIKASI.nama, warna: APLIKASI.warna },
    cepat: true,
    penutup: 'Ini keputusan untuk aplikasi Anda',
    papan: { kiri: 'Layar aplikasi', kanan: 'Catatan aplikasi' },
    label: { dicatat: 'Yang disiapkan', dicek: 'Cara mengujinya' },
    pemanasan: DATA.pemanasan,
    setelahnya: 'Setelah ditempel, Claude mengisi keputusan lain dengan saran dan menandainya "ikut saran". Semuanya masih bisa Anda ganti.',
    belanjaNormal: DATA.belanjaNormal,
    kejadian: KHAS.concat(dipilih),

    // Yang tidak dimainkan di sini diisi dengan saran oleh siapkan.mjs saran.
    lainnya: UMUM.filter(function (k) { return dipilih.indexOf(k) < 0; }),
    mutu: [
      { id: 'nfr-cepat', kalimat: 'Halaman utama tampil dalam 3 detik di HP dengan internet 4G' },
      CIRI.akun && { id: 'nfr-aman', wajib: true, kalimat: 'Data pribadi hanya bisa dibuka oleh yang berhak, dan akun lain selalu ditolak' },
      CIRI.akun && { id: 'nfr-ramai', kalimat: 'Aplikasi tetap lancar dan datanya tetap benar saat 100 orang membukanya bersamaan' },
      { id: 'nfr-pulih', kalimat: 'Kalau aplikasi mati, aplikasi hidup lagi dalam 4 jam' },
      { id: 'nfr-mudah', kalimat: 'Minimal 4 dari 5 orang baru berhasil menyelesaikan pekerjaan utamanya di HP tanpa bertanya' },
    ].filter(Boolean),
  };
