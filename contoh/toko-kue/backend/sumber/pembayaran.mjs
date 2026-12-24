// Penghubung ke layanan pembayaran. Yang ada sekarang berbicara dengan layanan latihan.
// Untuk layanan asli, buat file lain dengan lima kemampuan yang sama, lalu ganti di mulai.mjs.
import { createHmac, timingSafeEqual } from 'node:crypto';

export function layananPembayaran({ alamat, kunciServer, batasWaktu = 10_000 }) {
  async function minta(jalan, isi) {
    const jawaban = await fetch(new URL(jalan, alamat), {
      method: isi ? 'POST' : 'GET', signal: AbortSignal.timeout(batasWaktu),
      headers: { authorization: `Bearer ${kunciServer}`, 'content-type': 'application/json' }, body: isi && JSON.stringify(isi),
    });
    if (!jawaban.ok) throw new Error(`layanan pembayaran menjawab ${jawaban.status}`);
    return jawaban.json();
  }
  return {
    // Kunci yang sama selalu mendapat tagihan yang sama.
    buat: (tagihan) => minta('/tagihan', tagihan),
    status: (kunci) => minta(`/tagihan/${kunci}`),
    // Setelah ditutup, tagihan tidak bisa dibayar lagi. Kalau sudah telanjur dibayar, jawabannya tetap "berhasil".
    tutup: (kunci) => minta(`/tagihan/${kunci}/tutup`, {}),
    kembalikan: (isi) => minta('/pengembalian', isi),
    lunasSejak: (waktu) => minta(`/lunas?sejak=${encodeURIComponent(waktu.toISOString())}`),
    tandaTanganCocok(mentah, tandaTangan) {
      const benar = createHmac('sha256', kunciServer).update(mentah).digest();
      const diterima = Buffer.from(/^[0-9a-f]{64}$/i.test(tandaTangan ?? '') ? tandaTangan : '00'.repeat(32), 'hex');
      return timingSafeEqual(benar, diterima);
    },
  };
}
