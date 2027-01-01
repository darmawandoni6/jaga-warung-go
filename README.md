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

- `domain` — entity, error sentinel (`apperr`), kontrak repository, model GORM. Bebas framework.
- `service` — business logic, bergantung pada kontrak di `domain`.
- `repository` — implementasi kontrak pakai GORM.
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
internal/module/auth/                     login, refresh token, JWT middleware
internal/module/user/                     profil user + ganti password
internal/module/catalog/                  kategori & produk (termasuk image_url)
internal/module/inventory/                adjustment stok
internal/module/order/                    order & payment
internal/module/dashboard/                ringkasan dashboard & laporan agregat
internal/module/notification/             notifikasi turunan (low stock, kasbon, payment)
internal/module/debt/                     kasbon & pembayaran debt
internal/module/payment-gateway/          adapter payment gateway (Midtrans, dst)
  provider/                               kontrak gateway + registry
  midtrans/                               adapter Midtrans Core API
  module.go                               wiring adapter + registry
internal/shared/                          kernel bersama
migrations/*.sql                         migration goose global
api-collection/                          collection request Bruno
```

Setiap modul bisnis punya layer `domain`, `dto`, `handler`, `service`, `repository`, `module.go`, dan `routes.go`. Model GORM didefinisikan di `domain` bersama entity.

## Fitur

- **Auth** — login nomor telepon + password, JWT access/refresh token, rotasi refresh token dan deteksi replay token lama, logout untuk revoke session aktif.
- **User** — lihat dan update profil warung; ganti password opsional, semua session lama di-revoke dan token baru diterbitkan.
- **Katalog** — CRUD kategori dan produk, `image_url` opsional berbasis URL, filter/search/sort/pagination produk, opsi produk ringkas, soft delete dan permanent delete.
- **Inventory** — adjustment stok masuk/keluar dengan alasan, riwayat adjustment per produk; stok produk ikut berubah.
- **Order & Payment** — buat/ubah order dengan diskon nominal/persen, validasi ketersediaan item, pembayaran cash/QRIS, complete/cancel/sync status pembayaran, riwayat pembayaran per order dan global.
- **Debt (Kasbon)** — catat kasbon pelanggan, daftar/detail kasbon, pembayaran cash/QRIS, sync/cancel pembayaran.
- **Dashboard** — ringkasan total penjualan, transaksi, produk terjual, laba bersih (pakai snapshot `harga_modal` item), outstanding debt, sales chart harian, best seller, dan produk low stock.
- **Notification** — daftar notifikasi turunan tanpa tabel: stok menipis, kasbon jatuh tempo, dan pembayaran pending.
- **Payment Gateway** — adapter Midtrans; webhook payment menerima notifikasi order dan debt.
- **Shared** — format response sukses/error konsisten, request ID, structured JSON logging, recovery, CORS, health check.

## Endpoint API

Base path `/api/v1`. Endpoint protected wajib header `Authorization: Bearer <access_token>`.

| Modul | Method & Path | Auth | Keterangan |
| --- | --- | --- | --- |
| Health | `GET /health` | - | Status server & database |
| Auth | `POST /api/v1/auth/login` | - | Login, dapat access + refresh token |
| Auth | `POST /api/v1/auth/refresh` | - | Rotasi refresh token |
| Auth | `POST /api/v1/auth/logout` | Bearer | Revoke session aktif |
| User | `GET /api/v1/users/me` | Bearer | Profil user login |
| User | `PUT /api/v1/users/me` | Bearer | Update profil; ganti password opsional → token baru |
| Kategori | `POST /api/v1/categories` | Bearer | Buat kategori |
| Kategori | `GET /api/v1/categories` | Bearer | List kategori |
| Kategori | `GET /api/v1/categories/:id` | Bearer | Detail kategori |
| Kategori | `PUT /api/v1/categories` | Bearer | Update kategori (ID di body) |
| Kategori | `DELETE /api/v1/categories/:id` | Bearer | Hapus kategori |
| Produk | `POST /api/v1/products` | Bearer | Buat produk (opsional `image_url`) |
| Produk | `GET /api/v1/products` | Bearer | List produk + filter/pagination |
| Produk | `GET /api/v1/products/options` | Bearer | Opsi produk ringkas |
| Produk | `PUT /api/v1/products/:id` | Bearer | Update produk (termasuk `image_url`) |
| Produk | `DELETE /api/v1/products/:id` | Bearer | Soft delete produk |
| Produk | `DELETE /api/v1/products/:id/permanent` | Bearer | Hapus produk permanen |
| Inventory | `POST /api/v1/adjustment-stocks` | Bearer | Adjustment stok masuk/keluar |
| Inventory | `GET /api/v1/adjustment-stocks` | Bearer | List adjustment (filter produk) |
| Order | `POST /api/v1/orders` | Bearer | Buat order (opsional diskon `discount_type`/`discount_value`) |
| Order | `GET /api/v1/orders` | Bearer | List order + filter status/search customer |
| Order | `GET /api/v1/orders/:id` | Bearer | Detail order |
| Order | `PUT /api/v1/orders/:id` | Bearer | Update order (termasuk diskon) |
| Order | `POST /api/v1/orders/:id/validate` | Bearer | Validasi order |
| Order | `GET /api/v1/orders/:id/payments` | Bearer | Riwayat pembayaran order |
| Order | `POST /api/v1/orders/:id/payments` | Bearer | Buat pembayaran order |
| Payment | `GET /api/v1/payments` | Bearer | List pembayaran order (filter status/metode/order_id, pagination) |
| Payment | `GET /api/v1/payments/:id` | Bearer | Detail pembayaran |
| Payment | `POST /api/v1/payments/:id/complete` | Bearer | Selesaikan pembayaran |
| Payment | `POST /api/v1/payments/:id/cancel` | Bearer | Batalkan pembayaran |
| Payment | `POST /api/v1/payments/:id/sync` | Bearer | Sync status ke gateway |
| Dashboard | `GET /api/v1/dashboard/summary` | Bearer | Ringkasan dashboard (opsional `from`/`to` format `YYYY-MM-DD`) |
| Notification | `GET /api/v1/notifications` | Bearer | Notifikasi turunan: low stock, kasbon overdue, payment pending |
| Debt | `POST /api/v1/debts` | Bearer | Buat kasbon |
| Debt | `GET /api/v1/debts` | Bearer | List kasbon |
| Debt | `GET /api/v1/debts/:id` | Bearer | Detail kasbon |
| Debt | `POST /api/v1/debts/:id/payments` | Bearer | Bayar kasbon (cash/QRIS) |
| Debt | `POST /api/v1/debts/:id/payments/:paymentId/sync` | Bearer | Sync pembayaran kasbon |
| Debt | `POST /api/v1/debts/:id/payments/:paymentId/cancel` | Bearer | Batalkan pembayaran kasbon |
| Webhook | `POST /api/v1/webhooks/payments/:provider` | - | Webhook notifikasi payment gateway |

Response sukses: `{"success":true,"message":"Success","data":...}`. Response error: `{"success":false,"message":"...","error":{"code":"..."}}`.

### Alur singkat

1. `POST /api/v1/auth/login` → simpan `access_token` dan `refresh_token`.
2. Panggil endpoint protected dengan header `Authorization: Bearer <access_token>`.
3. Kalau access token kedaluwarsa, `POST /api/v1/auth/refresh` dengan refresh token.
   Untuk keluar, `POST /api/v1/auth/logout` dengan access token (session langsung di-revoke).
4. Notifikasi Midtrans masuk ke `POST /api/v1/webhooks/payments/:provider` (public, diverifikasi signature).
5. Kalau ganti password lewat `PUT /api/v1/users/me`, response berisi `user` + `token` baru; token lama otomatis tidak berlaku.

## API Collection

Request siap pakai ada di `api-collection/` (format Bruno):

- `01-auth` — login & refresh token
- `02-categories`, `03-products`, `04-inventory`, `05-orders` (termasuk list payments), `06-debts`, `07-users`, `08-dashboard`, `09-notifications`

Jalankan lewat Bruno, pilih environment `local` di `api-collection/environments/local.bru`. Script post-response otomatis menyimpan `access_token`/`refresh_token` ke environment.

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
| `MIDTRANS_NOTIFICATION_URL` | kosong | Override URL notifikasi Midtrans (opsional) |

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

## Testing

```sh
make test
```

Unit test ada di `auth/service`, `auth/middleware`, `inventory/provider`, `order/domain`, `order/service`, `dashboard/dto`, `notification/service`, `catalog/dto/product`, `debt/domain`, `debt/service`, `user/service`, `payment-gateway/midtrans`, `payment-gateway/provider`, `bootstrap`, `config`, `shared/httpx`, `shared/database`, dan `shared/middleware`.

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
4. Implementasi repository GORM; model GORM didefinisikan di `domain` (dengan `FromDomain`/`ToDomain` bila perlu).
5. Implementasi service dan handler.
6. Daftarkan handler + route di `module.go`, lalu wire modul di `internal/bootstrap/bootstrap.go`.
