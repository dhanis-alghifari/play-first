# Go

Pustaka bawaan sudah cukup untuk mulai: `net/http` bisa membaca `"POST /pesanan/{id}"`. Kerangka lain hanya kalau timnya sudah memakainya.

## Susunan
- `cmd/<nama>/main.go` hanya menyambungkan bagian dan menyalakan server.
- Semua yang lain di `internal/`. Go sendiri menolak import dari luar folder induknya.
- Satu paket untuk satu fitur, namanya dari usahanya: `jadwal`, bukan `utils`, `models`, atau `services`.
- `internal/<fitur>/internal/data/` membuat query fitur itu tertutup bagi fitur lain, dan compiler yang menjaganya.
- Tidak perlu folder `pkg/`. Itu bukan bagian dari anjuran resmi.

## Kebiasaan Go
- Interface ditulis di tempat yang memakainya, sekecil mungkin, dan hanya saat ada lebih dari satu isi atau tes membutuhkannya.
- Setiap galat diperiksa dan diberi keterangan: `fmt.Errorf("simpan jadwal: %w", err)`.
- `context.Context` menjadi parameter pertama sampai ke query, supaya permintaan yang batal ikut berhenti.
- Paket tidak bisa saling mengimpor. Kalau terjadi, bagi ulang fiturnya.

## Yang sering salah
- `rows.Close()` dan `rows.Err()` terlupa.
- Goroutine tanpa batas atau tanpa cara berhenti.
- `http.Server` tanpa batas waktu.

Perintah tes: `go vet ./...` lalu `go test -race ./...`.
