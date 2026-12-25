# Rust

Pilih Rust kalau timnya sudah menguasainya, atau ada kebutuhan kecepatan yang tertulis di NFR. Untuk pemula yang mulai dari nol, katakan terus terang bahwa belajarnya lebih lama.

## Susunan
- `src/main.rs` hanya menyambungkan bagian dan menyalakan server (`axum`).
- Satu modul untuk satu fitur di `src/fitur/`. `mod.rs` adalah muka-nya: `mod data;` tanpa `pub`, lalu `pub use` untuk yang boleh dipakai fitur lain. Compiler yang menjaganya.
- Tes yang memakai aplikasi dari luar ada di `tests/`, dan membutuhkan `src/lib.rs`.
- Beberapa crate dalam satu workspace hanya kalau waktu kompilasi atau timnya sudah membutuhkan.

## Kebiasaan
- Satu `enum` galat per fitur. Hanya pintu yang mengubahnya menjadi kode HTTP.
- Tipe sendiri untuk ID, misalnya `struct IdJadwal(i64)`, supaya tidak tertukar.
- Trait hanya kalau isinya lebih dari satu, atau untuk layanan luar yang ditiru di tes.

## Yang sering salah
- `unwrap()` di kode yang melayani permintaan.
- Pekerjaan berat atau pemanggilan yang menahan di dalam fungsi `async`. Pakai `spawn_blocking`.
- `clone()` dan `Arc<Mutex<_>>` di mana-mana, padahal datanya cukup di database.

Perintah tes: `cargo clippy -- -D warnings` lalu `cargo test`.
