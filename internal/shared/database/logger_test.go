package database

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	applogger "jaga-warung-go/internal/shared/logger"
	"log/slog"
	"strings"
	"testing"
	"time"

	"gorm.io/gorm"
)

func TestGormLoggerSkipsRecordNotFound(t *testing.T) {
	var buf bytes.Buffer
	previous := slog.Default()
	slog.SetDefault(slog.New(slog.NewJSONHandler(&buf, nil)))
	t.Cleanup(func() { slog.SetDefault(previous) })

	l := newGormLogger()
	l.Trace(context.Background(), time.Now(), func() (string, int64) {
		return `SELECT * FROM "session"`, 0
	}, gorm.ErrRecordNotFound)

	if buf.Len() != 0 {
		t.Fatalf("record not found should not be logged, got %s", buf.String())
	}
}

func TestGormLoggerLogsRawSQLErrorWithRequestID(t *testing.T) {
	var buf bytes.Buffer
	previous := slog.Default()
	slog.SetDefault(slog.New(slog.NewJSONHandler(&buf, nil)))
	t.Cleanup(func() { slog.SetDefault(previous) })

	ctx := applogger.WithRequestMeta(context.Background(), "req-db-1", "POST", "/api/v1/orders")
	l := newGormLogger()
	l.Trace(ctx, time.Now(), func() (string, int64) {
		return `UPDATE "order" SET status = 'paid'`, 0
	}, errors.New("ERROR: deadlock detected (SQLSTATE 40P01)"))

	var record map[string]any
	if err := json.Unmarshal([]byte(strings.TrimSpace(buf.String())), &record); err != nil {
		t.Fatalf("decode log: %v", err)
	}
	if record["level"] != "ERROR" || record["request_id"] != "req-db-1" {
		t.Fatalf("unexpected log: %v", record)
	}
	if record["error"] != "ERROR: deadlock detected (SQLSTATE 40P01)" {
		t.Fatalf("raw error missing: %v", record["error"])
	}
	if record["sql"] != `UPDATE "order" SET status = 'paid'` {
		t.Fatalf("sql = %v", record["sql"])
	}
}
