COMPOSE ?= podman-compose

-include .env

PG_HOST     ?= localhost
PG_PORT     ?= 5432
PG_USER     ?= postgres
PG_PASSWORD ?= postgres
PG_DB       ?= jaga_warung
PG_SSLMODE  ?= disable

AIR             := $(shell command -v air 2>/dev/null || printf '%s/bin/air' "$$(go env GOPATH)")
GOOSE           := go tool goose
MIGRATIONS_DIR  := migrations
BACKUP_DIR      ?= backups
BACKUP_FILE     ?= $(BACKUP_DIR)/$(PG_DB).dump
DSN             := postgres://$(PG_USER):$(PG_PASSWORD)@$(PG_HOST):$(PG_PORT)/$(PG_DB)?sslmode=$(PG_SSLMODE)

.PHONY: help run dev build test vet fmt gate db-up db-down db-logs db-backup db-restore migrate migrate-up migrate-down migrate-status migrate-create

help:
	@echo 'Targets:'
	@echo '  make db-up    — start postgres in background (podman-compose)'
	@echo '  make db-down  — stop and remove compose stack'
	@echo '  make db-logs  — follow postgres logs'
	@echo '  make db-backup — dump database ke $(BACKUP_FILE)'
	@echo '  make db-restore [file=<path>] — restore database dari dump'
	@echo '  make migrate       — apply migrations (alias: migrate-up)'
	@echo '  make migrate-down  — roll back latest migration'
	@echo '  make migrate-status — show migration status'
	@echo '  make migrate-create name=<name> — create new SQL migration'
	@echo '  make run      — go run ./cmd/api (reads .env)'
	@echo '  make dev      — live reload with air (reads .env)'
	@echo '  make build    — go build ./...'
	@echo '  make test     — go test ./...'
	@echo '  make vet      — go vet ./...'
	@echo '  make fmt      — gofmt -w . && go vet ./...'
	@echo '  make gate     — fmt + vet + build + test'

run:
	go run ./cmd/api

dev:
	@test -x "$(AIR)" || { echo 'air not installed: go install github.com/air-verse/air@latest'; exit 1; }
	$(AIR)

build:
	go build ./...

test:
	go test ./...

vet:
	go vet ./...

fmt:
	gofmt -w .
	@go vet ./...

gate: fmt vet build test

db-up:
	$(COMPOSE) up -d db

db-down:
	$(COMPOSE) down

db-logs:
	$(COMPOSE) logs -f db

db-backup:
	@mkdir -p "$(BACKUP_DIR)"
	@tmp="$(BACKUP_FILE).tmp"; \
		trap 'rm -f "$$tmp"' EXIT; \
		$(COMPOSE) exec -T db pg_dump -U "$(PG_USER)" -d "$(PG_DB)" -Fc > "$$tmp" && \
		mv "$$tmp" "$(BACKUP_FILE)" && \
		trap - EXIT && \
		echo "backup tersimpan: $(BACKUP_FILE)"

db-restore:
	@file="$(if $(file),$(file),$(BACKUP_FILE))"; \
		test -f "$$file" || { echo "backup tidak ditemukan: $$file"; exit 1; }; \
		echo "restore: $$file"; \
		$(COMPOSE) exec -T db dropdb -U "$(PG_USER)" --if-exists --force "$(PG_DB)" && \
		$(COMPOSE) exec -T db createdb -U "$(PG_USER)" "$(PG_DB)" && \
		$(COMPOSE) exec -T db pg_restore -U "$(PG_USER)" -d "$(PG_DB)" --no-owner --exit-on-error < "$$file"

migrate: migrate-up

migrate-up:
	$(GOOSE) -dir "$(MIGRATIONS_DIR)" postgres "$(DSN)" up

migrate-down:
	$(GOOSE) -dir "$(MIGRATIONS_DIR)" postgres "$(DSN)" down

migrate-status:
	$(GOOSE) -dir "$(MIGRATIONS_DIR)" postgres "$(DSN)" status

migrate-create:
	@test -n "$(name)" || { echo 'usage: make migrate-create name=<name>'; exit 1; }
	$(GOOSE) -dir "$(MIGRATIONS_DIR)" -s create $(name) sql
