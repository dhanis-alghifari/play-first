// Email latihan: disimpan sebagai file teks, tidak dikirim ke siapa pun.
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const emailLatihan = (folder) => ({
  async kirim({ kepada, judul, isi }) {
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, `${new Date().toISOString().replaceAll(':', '.')}-${randomUUID().slice(0, 4)}.txt`), `Kepada: ${kepada}\nJudul: ${judul}\n\n${isi}\n`);
  },
});
