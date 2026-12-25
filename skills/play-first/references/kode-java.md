# Java dengan Spring Boot

## Susunan
- Satu paket untuk satu fitur, bukan paket `controller`, `service`, dan `repository`.
- Kelas yang menyalakan aplikasi ada di paket paling atas. Jangan memakai paket bawaan tanpa nama.
- Peta awalnya memakai paket `app`. Ganti dengan paket yang sebenarnya, misalnya `src/main/java/id/contoh/servis/`.
- Kelas tanpa `public` tertutup bagi paket lain. Pakai itu untuk repository dan controller.
- Di ukuran sedang, paket utama fitur adalah muka-nya, dan isinya ada di `aturan/` dan `data/`.

## Kebiasaan
- Isi kelas dari constructor, bukan `@Autowired` di kolom.
- `record` untuk isian dan jawaban. Entity database tidak dikirim keluar.
- Interface hanya kalau isinya lebih dari satu, atau untuk layanan luar. `PesananServiceImpl` biasanya tanda berlebihan.
- `@Transactional` di aturan, bukan di controller.

## Yang sering salah
- `@Transactional` tidak bekerja saat dipanggil dari kelas yang sama.
- Relasi yang dimuat satu per satu di dalam perulangan. Pakai `join fetch` atau `@EntityGraph`.
- Uang memakai `BigDecimal` atau `long`, bukan `double`.
- Tes memakai H2 padahal aslinya PostgreSQL. Pakai Testcontainers.

Alat resmi untuk menjaga batas: Spring Modulith, dengan satu tes `ApplicationModules.of(...).verify()`.
