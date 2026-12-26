# play-first

[English](README.md) | Bahasa Indonesia

**Mainkan dulu aplikasinya, baru dibangun.**

Skill Claude Code untuk pemula. Dari ide sampai aplikasi yang bisa dipakai, satu fitur setiap kali. Boleh toko online, booking, aplikasi kantor, atau alat untuk dirimu sendiri.

[Coba dulu](#coba-dalam-satu-menit) · [Pasang](#pasang) · [Pakai](#pakai) · [Panduan lengkap](docs/id/panduan.md)

![Dua orang membeli baju terakhir. Tanpa aturan stoknya jadi minus satu, dengan aturan hanya satu orang yang mendapat bajunya](docs/id/demo.gif)

## Kenapa perlu

Bajumu tinggal satu, tetapi dua orang sudah membayar. Siapa yang dapat?

AI bisa membuat aplikasi dengan cepat. Tetapi AI juga bisa memutuskan hal seperti ini tanpa kamu sadari. Di play-first kamu melihat masalahnya dulu, lalu kamu yang memutuskan.

## Coba dalam satu menit

Tidak perlu akun, server, atau Claude Code.

1. Di halaman ini, tekan **Code**, lalu **Download ZIP**.
2. Buka file ZIP-nya.
3. Buka `contoh/toko-baju-lengkap/play/cepat/index.html` di browser.

Contoh yang bukan toko ada di `contoh/jadwal-servis/play/cepat/index.html`.

![Lima kejadian dalam satu halaman](docs/id/cepat.png)

## Pasang

Kamu perlu [Claude Code](https://claude.com/claude-code) dan Node.js 22.20 atau lebih baru. Buka terminal di folder proyekmu, lalu jalankan:

```sh
npx skills add dhanis-alghifari/play-first --agent claude-code
```

## Pakai

1. Buka Claude Code di folder proyekmu. Ketik `/play-first` dan idemu:

   ```text
   /play-first Saya mau bikin toko online baju. Saya masih pemula.
   ```

   Tidak harus toko:

   ```text
   /play-first Saya mau aplikasi pengajuan cuti untuk kantor saya.
   ```

2. Jawab beberapa pertanyaan singkat, satu per satu. Kalau belum tahu, jawab saja "sarankan saja".
3. Buka halaman yang disebut Claude. Mainkan lima kejadian yang paling berisiko di aplikasimu, dan pilih aturannya satu per satu.
4. Tekan **Salin keputusan saya**, lalu tempel di chat.

Setelah itu Claude melengkapi rancangannya, menandai mana yang berasal dari sarannya, dan memeriksa semuanya. Setiap saran boleh kamu ganti. Aplikasinya tidak dibangun sebelum kamu setuju.

Lalu Claude membuat satu fitur. Kamu mencobanya di browser dan menceritakan hasilnya. Setelah itu baru fitur berikutnya dibuat.

Untuk melanjutkan kapan saja, cukup ketik `/play-first`. Kamu melihat apa yang sudah jadi dan satu langkah berikutnya, contohnya:

```text
Servis Sejuk
Sudah jadi: 2 dari 6

✓ Melihat jam yang kosong
✓ Daftar dan masuk
▶ Memesan satu jam (siap kamu coba)
· Membatalkan jadwal
· Menandai pekerjaan selesai dengan foto
· Memindahkan jadwal ke teknisi lain

Berikutnya: Pesan jam 10 hari Sabtu, lalu coba pesan jam yang sama sekali lagi.
```

## Yang kamu dapat

| File | Isinya |
| --- | --- |
| `SPEC.md` | Apa yang harus bisa dilakukan aplikasinya, dan keputusanmu |
| `PLAN.md` dan `schema.sql` | Desain database dan urutan membangun |
| `rancangan/` | Backend, enam belas pengaman, susunan kode, dan tiga kasus uji untuk setiap kebutuhan |
| `CLAUDE.md` | Aturan untuk AI yang membangun nanti |

## Apakah berhasil?

Rancangan [toko kue](contoh/toko-kue) sudah dibangun menjadi [aplikasi sungguhan](contoh/toko-kue/backend). Setiap kasus di rancangannya menjadi tes. Di salah satu tesnya, 100 pembeli membayar bersamaan untuk hari yang hanya punya 20 jatah. Yang ditagih tepat 20 orang.

![Tiga halaman toko kue di HP: rak dengan tanggal kirim, keranjang, dan pesanan yang sudah lunas](docs/toko-kue.png)

| Hasil toko kue | Lulus | Baru sebagian | Belum diuji |
| --- | --- | --- | --- |
| 69 kasus | 63 | 4 | 2 |
| 5 kejadian | 5 | 0 | 0 |
| 16 pengaman | 13 | 3 | 0 |

Pembayaran dan email di aplikasi ini masih latihan.

## Kalau butuh lebih

Bagian ini tidak perlu untuk mulai. Penjelasannya ada di [panduan lengkap](docs/id/panduan.md).

- **Mendalami satu bagian.** Untuk toko ada [dua belas tahap](docs/id/panduan.md#sepuluh-tahap) yang bisa dimainkan. Untuk aplikasi lain, database dan backend-nya bisa dimainkan.
- **Menguji desain dengan orang**, atau [memakai Figma](docs/id/panduan.md#tahap-desain).
- **Membuat design system untuk aplikasi apa saja**, bukan hanya toko: [`/play-first design system`](docs/id/panduan.md#design-system-untuk-aplikasi-apa-saja).
- **Merancang database untuk aplikasi apa saja dan menemukan query yang lambat**: [`/play-first database`](docs/id/panduan.md#database-dan-query-cepat-untuk-aplikasi-apa-saja).

## Batasannya

- Permainan untuk toko paling lengkap. Untuk [aplikasi lain](docs/id/panduan.md#aplikasi-yang-bukan-toko), Claude memasukkan ceritamu ke tujuh jenis kejadian. Pengecek tidak tahu apakah ceritanya sesuai dengan usahamu, jadi baca baik-baik.
- Sebuah fitur baru disebut jadi setelah tesnya lulus dan kamu mencobanya. Skrip membaca nama dan hasil tesnya, jadi ia tidak tahu apakah isi tesnya bagus.
- Rancangan yang lengkap belum berarti aplikasinya aman. Sebelum menerima uang sungguhan, minta orang yang paham keamanan ikut memeriksa.

Lihat [semua batasannya](docs/id/panduan.md#semua-batasannya).

## Mengembangkan

[Laporkan masalah](https://github.com/dhanis-alghifari/play-first/issues/new?template=problem-report.md) atau [usulkan kejadian](https://github.com/dhanis-alghifari/play-first/issues/new?template=incident-idea.md). Sebelum mengirim perubahan, jalankan `node --test`.

Dibuat oleh Dhanis Al Ghifari bersama Claude Code. Lisensi [MIT](LICENSE).
