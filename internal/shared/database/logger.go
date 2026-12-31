package database

import (
	"context"
	"errors"
	appLogger "jaga-warung-go/internal/shared/logger"
	"log/slog"
	"time"

	"gorm.io/gorm"
	gormLogger "gorm.io/gorm/logger"
)

// ponytail: only SQL errors are logged; slow-query warnings intentionally
// skipped. Add a threshold here if slow-query visibility is needed.
type logger struct{}

func newGormLogger() gormLogger.Interface {
	return &logger{}
}

func (l *logger) LogMode(gormLogger.LogLevel) gormLogger.Interface {
	return l
}

func (l *logger) Info(context.Context, string, ...any) {}

func (l *logger) Warn(context.Context, string, ...any) {}

func (l *logger) Error(ctx context.Context, msg string, data ...any) {
	appLogger.Error(ctx, errors.New(msg), slog.Any("data", data))
}

func (l *logger) Trace(ctx context.Context, begin time.Time, fc func() (string, int64), err error) {
	if err == nil || errors.Is(err, gorm.ErrRecordNotFound) {
		return
	}
	sql, rows := fc()
	appLogger.Error(ctx, err,
		slog.String("sql", sql),
		slog.Int64("rows", rows),
		slog.Duration("elapsed", time.Since(begin)),
	)
}
