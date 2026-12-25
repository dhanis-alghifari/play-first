# TypeScript di Node.js

Selalu TypeScript, dengan `"strict": true`. Tanpa `any` dan `@ts-ignore`. Data dari luar bertipe `unknown` sampai diperiksa di pintu.

## Kerangka
- `fastify`: backend sendiri. Bawaan untuk mulai dari nol.
- `next`: halaman dan backend dalam satu aplikasi. `src/app/` tipis, aturannya di `src/fitur/`.
- `nest`: kalau timnya sudah memakainya. Isi fitur yang boleh dipakai fitur lain ditulis di `exports` modulnya.

## Menjalankan
Node.js versi baru bisa menjalankan `.ts` langsung, tetapi **tidak memeriksa tipenya** dan mengabaikan tsconfig. Jadi `tsc --noEmit` wajib ikut di perintah tes. Untuk cara ini:
- isi tsconfig: `erasableSyntaxOnly`, `verbatimModuleSyntax`, `allowImportingTsExtensions`, `noEmit`, dan `module: nodenext`
- tulis `.ts` di import, dan `import type` untuk tipe
- jangan memakai `enum` atau alias `@/`

Next.js dan NestJS punya cara menjalankan sendiri.

## Yang sering salah
- Node.js tidak menjaga batas antarfitur. Tanpa `cek`, import yang salah tetap jalan.
- `index.ts` hanya membuka fungsi yang dipakai fitur lain, bukan `export *`.
- `await` yang terlupa membuat galat hilang. Nyalakan aturan `no-floating-promises`.
- Uang disimpan sebagai bilangan bulat rupiah.

Alat resmi untuk proyek besar: dependency-cruiser.
