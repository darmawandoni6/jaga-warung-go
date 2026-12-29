package database

import (
	"jaga-warung-go/internal/config"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func OpenPostgres(dsn string, pool config.PoolConfig) (*gorm.DB, error) {
	return open(postgres.Open(dsn), pool)
}
