package database

import (
	"context"
	"fmt"
	"jaga-warung-go/internal/config"
	"time"

	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

type DB struct {
	Postgres *gorm.DB
}

func Connect(cfg *config.Config) (*DB, error) {
	pg, err := OpenPostgres(cfg.Postgres.DSN(), cfg.Postgres.Pool)
	if err != nil {
		return nil, fmt.Errorf("connect postgres: %w", err)
	}

	db := &DB{Postgres: pg}
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := db.Ping(ctx); err != nil {
		_ = db.Close()
		return nil, err
	}
	return db, nil
}

func open(dialector gorm.Dialector, pool config.PoolConfig) (*gorm.DB, error) {
	db, err := gorm.Open(dialector, &gorm.Config{
		Logger:         logger.Default.LogMode(logger.Warn),
		TranslateError: true,
	})
	if err != nil {
		return nil, err
	}
	sqlDB, err := db.DB()
	if err != nil {
		return nil, err
	}
	sqlDB.SetMaxOpenConns(pool.MaxOpenConns)
	sqlDB.SetMaxIdleConns(pool.MaxIdleConns)
	sqlDB.SetConnMaxLifetime(pool.ConnMaxLifetime)
	return db, nil
}

func (d *DB) Ping(ctx context.Context) error {
	if err := ping(ctx, d.Postgres, "postgres"); err != nil {
		return err
	}
	return nil
}

func ping(ctx context.Context, db *gorm.DB, name string) error {
	sqlDB, err := db.DB()
	if err != nil {
		return fmt.Errorf("ping %s: %w", name, err)
	}
	if err := sqlDB.PingContext(ctx); err != nil {
		return fmt.Errorf("ping %s: %w", name, err)
	}
	return nil
}

func (d *DB) Close() error {
	return closeAll(d.Postgres)
}

func closeAll(dbs ...*gorm.DB) error {
	var firstErr error
	for _, db := range dbs {
		if db == nil {
			continue
		}
		sqlDB, err := db.DB()
		if err != nil {
			if firstErr == nil {
				firstErr = err
			}
			continue
		}
		if err := sqlDB.Close(); err != nil && firstErr == nil {
			firstErr = err
		}
	}
	return firstErr
}
