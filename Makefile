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
MIGRATIONS_ROOT := migrations
DSN             := postgres://$(PG_USER):$(PG_PASSWORD)@$(PG_HOST):$(PG_PORT)/$(PG_DB)?sslmode=$(PG_SSLMODE)

.PHONY: help run dev build test vet fmt gate db-up db-down db-logs migrate migrate-up migrate-down migrate-status migrate-create

help:
	@echo 'Targets:'
	@echo '  make db-up    — start postgres in background (podman-compose)'
	@echo '  make db-down  — stop and remove compose stack'
	@echo '  make db-logs  — follow postgres logs'
	@echo '  make migrate       — apply migrations for all modules (alias: migrate-up)'
	@echo '  make migrate-down module=<module>   — roll back latest migration of a module'
	@echo '  make migrate-status — show migration status for all modules'
	@echo '  make migrate-create module=<module> name=<name> — create new SQL migration'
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

migrate: migrate-up

migrate-up:
	@for dir in $(MIGRATIONS_ROOT)/*/; do \
		[ -d "$$dir" ] || continue; \
		mod=$$(basename "$$dir"); \
		table=$$(echo "goose_$${mod}_version" | tr '-' '_'); \
		echo "==> $$mod"; \
		$(GOOSE) -dir "$$dir" -table "$$table" postgres "$(DSN)" up || exit 1; \
	done

migrate-down:
	@test -n "$(module)" || { echo 'usage: make migrate-down module=<module>'; exit 1; }
	@test -d "$(MIGRATIONS_ROOT)/$(module)" || { echo 'unknown module: $(module)'; exit 1; }
	@table=$$(echo "goose_$(module)_version" | tr '-' '_'); \
		$(GOOSE) -dir "$(MIGRATIONS_ROOT)/$(module)" -table "$$table" postgres "$(DSN)" down

migrate-status:
	@for dir in $(MIGRATIONS_ROOT)/*/; do \
		[ -d "$$dir" ] || continue; \
		mod=$$(basename "$$dir"); \
		table=$$(echo "goose_$${mod}_version" | tr '-' '_'); \
		echo "==> $$mod"; \
		$(GOOSE) -dir "$$dir" -table "$$table" postgres "$(DSN)" status || exit 1; \
	done

migrate-create:
	@test -n "$(module)" || { echo 'usage: make migrate-create module=<module> name=<name>'; exit 1; }
	@test -n "$(name)" || { echo 'usage: make migrate-create module=<module> name=<name>'; exit 1; }
	mkdir -p "$(MIGRATIONS_ROOT)/$(module)"
	$(GOOSE) -dir "$(MIGRATIONS_ROOT)/$(module)" -s create $(name) sql
