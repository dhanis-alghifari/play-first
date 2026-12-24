// Penolakan yang memang untuk dibaca pembeli. Galat lain dianggap kerusakan dan rinciannya hanya masuk log.
export class Tolak extends Error {
  constructor(status, kode, pesan, tambahan = {}) {
    super(pesan);
    Object.assign(this, { status, kode, tambahan });
  }
}
export const tidakDitemukan = (apa = 'Pesanan') => new Tolak(404, 'tidak_ditemukan', `${apa} tidak ditemukan`);
