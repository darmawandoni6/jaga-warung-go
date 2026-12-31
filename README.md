# jaga-warung-go

Monolith modular untuk manajemen warung: Go + Gin + GORM + PostgreSQL.

## Apa itu Modular Monolith

Modular monolith adalah satu aplikasi yang di-deploy sebagai satu unit, tapi di dalamnya dipecah menjadi modul-modul dengan batas yang jelas. Setiap modul punya domain, data, dan aturan sendiri; modul lain berinteraksi lewat kontrak, bukan langsung menyentuh internalnya.

Prinsip:

- **Satu deployable** — satu binary/proses, satu database; operasional sederhana.
- **Batas modul eksplisit** — satu folder modul memiliki `domain`, `service`, `repository`, `handler`.
- **Domain bebas framework** — entity dan aturan bisnis tidak bergantung HTTP, ORM, atau driver DB.
- **Dependency inversion** — kontrak repository didefinisikan di `domain`, implementasi di `repository`.
- **Shared kernel minimal** — utilitas lintas modul (error, response, middleware) di `internal/shared`, bukan business logic.
- **Komunikasi via kontrak** — modul lain memanggil service/interface publik atau event, bukan repository internal modul.

Perbandingan singkat:

| | Layered monolith | Modular monolith | Microservices |
| --- | --- | --- | --- |
| Deploy | 1 unit | 1 unit | banyak service |
| Batas modul | longgar | tegas di kode | tegas di jaringan |
| Kompleksitas operasional | rendah | rendah | tinggi |
| Transaksi lintas fitur | mudah | mudah | butuh saga/event |
| Refactor batas | mudah | mudah | sulit |

Trade-off: penguatan batas modul harus disiplin di kode (tidak ada paksaan runtime seperti microservices). Jika suatu modul perlu diskalakan atau di-deploy terpisah, batas yang sudah rapi memudahkan ekstraksi nanti.

## Arsitektur

Setiap fitur adalah modul mandiri di `internal/module/<nama>/` dengan layer:

```
handler  →  service  →  domain  ←  repository
   │                        │            │
  dto                    kontrak      model GORM
```

- `domain` — entity, error sentinel (`apperr`), kontrak repository. Bebas framework.
- `service` — business logic, bergantung pada kontrak di `domain`.
- `repository` — implementasi kontrak pakai GORM; model DB di `repository/models`.
- `handler` — HTTP Gin; binding/validasi DTO dan mapping response.
- `module.go` — composition root modul; `routes.go` — registrasi route.
- `internal/shared` — kernel: `apperr`, `httpx`, `middleware`, `database`, `logger`.
- `internal/bootstrap` — wiring router dan modul.

Alur request:

```
HTTP → middleware → route modul → handler → service → repository → PostgreSQL
```

## Struktur

```
cmd/api/                                  entrypoint HTTP server
internal/bootstrap/                       wiring router + modul
internal/config/                          loader env
internal/module/catalog/                  modul katalog
  domain/                                 entity, error, kontrak repository
  dto/category/                           request/response DTO
  handler/                                HTTP handler
  service/                                business logic
  repository/                             implementasi GORM
  repository/models/                      model tabel
  module.go, routes.go                    wiring modul + route
internal/module/payment-gateway/           adapter payment gateway (Midtrans, dst)
  provider/                               kontrak gateway + registry
  midtrans/                               adapter Midtrans Core API
  module.go                               wiring adapter + registry
internal/shared/                          kernel bersama
migrations/*.sql                         migration goose global
```

## Prasyarat

- Go (lihat `go.mod`)
- `podman` + `podman-compose`
- `air` opsional untuk live reload: `go install github.com/air-verse/air@latest`
- goose tersedia lewat `go tool goose` (dependency di `go.mod`)

## Setup

```sh
cp .env.example .env
make db-up
make migrate
make dev        # live reload via air
# atau
make run
```

Cek health:

```sh
curl http://localhost:8080/health
```

### Environment

| Variable | Default | Keterangan |
| --- | --- | --- |
| `APP_ENV` | `dev` | `prod`/`production` → Gin release mode + JSON log |
| `HTTP_PORT` | `8080` | Port API |
| `CORS_ALLOW_ORIGINS` | kosong | Comma-separated origin |
| `PG_HOST` | `localhost` | Host PostgreSQL |
| `PG_PORT` | `5432` | Port PostgreSQL |
| `PG_USER` | `postgres` | User PostgreSQL |
| `PG_PASSWORD` | `postgres` | Password PostgreSQL |
| `PG_DB` | `jaga_warung` | Nama database |
| `PG_SSLMODE` | `disable` | SSL mode |
| `PG_MAX_OPEN_CONNS` | `25` | Opsional |
| `PG_MAX_IDLE_CONNS` | `5` | Opsional |
| `PG_CONN_MAX_LIFETIME` | `30m` | Opsional |
| `SESSION_ACCESS_TOKEN_TTL` | `24h` | Umur access token |
| `SESSION_REFRESH_TOKEN_TTL` | `168h` | Umur refresh token |
| `SESSION_ACCESS_SECRET` | `access-secret` | Secret JWT access token |
| `SESSION_REFRESH_SECRET` | `refresh-secret` | Secret JWT refresh token |
| `SESSION_BCRYPT_COST` | `10` | Cost bcrypt password |
| `PAYMENT_DEFAULT_GATEWAY` | `midtrans` | Gateway default untuk pembayaran QRIS |
| `MIDTRANS_ENV` | `sandbox` | `sandbox`/`production` |
| `MIDTRANS_SERVER_KEY` | kosong | Server key Midtrans untuk API |
| `MIDTRANS_SIGNATURE_SECRET_KEY` | kosong | Signature Secret Key untuk verifikasi webhook |

## Make targets

| Target | Fungsi |
| --- | --- |
| `make db-up` | Jalankan PostgreSQL via podman-compose |
| `make db-down` | Stop stack compose |
| `make db-logs` | Follow log DB |
| `make db-backup` | Backup database ke `backups/jaga_warung.dump` |
| `make db-restore [file=<path>]` | Restore database dari file dump |
| `make migrate` / `make migrate-up` | Apply migration |
| `make migrate-down` | Rollback migration terakhir |
| `make migrate-status` | Status migration |
| `make migrate-create name=<n>` | Buat migration SQL baru |
| `make run` | `go run ./cmd/api` |
| `make dev` | Live reload dengan air |
| `make build` | `go build ./...` |
| `make test` | `go test ./...` |
| `make vet` | `go vet ./...` |
| `make fmt` | `gofmt -w .` + vet |
| `make gate` | fmt + vet + build + test |

## Migration

File ada di `migrations/*.sql`, format goose:

```sql
-- +goose Up
CREATE TABLE ...;

-- +goose Down
DROP TABLE ...;
```

Semua migration memakai satu tabel versi `goose_db_version` dengan penomoran global.

```sh
make migrate-create name=create_categories
make migrate
make migrate-status
make migrate-down
```

## Backup / Restore DB

Backup default ada di `backups/jaga_warung.dump` dan ikut git supaya data dev bisa dipakai di PC lain. Bisa juga arahkan ke folder cloud:

```sh
make db-backup
make db-backup BACKUP_DIR=~/Google\ Drive/jaga-warung
```

Pindah PC:

```sh
# PC lama
make db-up
make db-backup
# commit/push backups/jaga_warung.dump ke git

# PC baru
git clone ...
cp .env.example .env
make db-up
make db-restore file=backups/jaga_warung.dump
make migrate-status
```

Stop `make dev` dulu sebelum restore. Restore men-drop lalu membuat ulang database dari dump.

## Menambah modul

1. Buat `internal/module/<nama>/` dengan `domain`, `dto`, `handler`, `service`, `repository`, `module.go`, `routes.go`.
2. Tulis entity + error + kontrak repository di `domain`.
3. Buat migration di `migrations/` lewat `make migrate-create name=create_<nama>`.
4. Implementasi repository GORM + model di `repository/models`.
5. Implementasi service dan handler.
6. Daftarkan handler + route di `module.go`, lalu wire modul di `internal/bootstrap/bootstrap.go`.
