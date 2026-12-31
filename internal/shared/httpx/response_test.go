package httpx

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"jaga-warung-go/internal/shared/apperr"
	applogger "jaga-warung-go/internal/shared/logger"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
)

func captureLogs(t *testing.T) *bytes.Buffer {
	t.Helper()
	var buf bytes.Buffer
	previous := slog.Default()
	slog.SetDefault(slog.New(slog.NewJSONHandler(&buf, nil)))
	t.Cleanup(func() { slog.SetDefault(previous) })
	return &buf
}

func newTestContext(method, path string) (*gin.Context, *httptest.ResponseRecorder) {
	gin.SetMode(gin.TestMode)
	w := httptest.NewRecorder()
	c, _ := gin.CreateTestContext(w)
	req := httptest.NewRequest(method, path, nil)
	req = req.WithContext(applogger.WithRequestMeta(req.Context(), "req-test-1", method, path))
	c.Request = req
	return c, w
}

func decodeLog(t *testing.T, buf *bytes.Buffer) map[string]any {
	t.Helper()
	line := strings.TrimSpace(buf.String())
	var record map[string]any
	if err := json.Unmarshal([]byte(line), &record); err != nil {
		t.Fatalf("decode log %q: %v", line, err)
	}
	return record
}

func TestErrorLogsRawCauseAndKeepsTranslatedResponse(t *testing.T) {
	buf := captureLogs(t)
	c, w := newTestContext(http.MethodPost, "/api/v1/orders/x/payments")
	cause := errors.New("sdk timeout: dial tcp 1.2.3.4:443")
	err := apperr.Wrap(apperr.CodeInternal, "gagal membuat pembayaran QRIS", fmt.Errorf("midtrans charge qris: %w", cause))

	Error(c, err)

	if w.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want 500", w.Code)
	}
	if !strings.Contains(w.Body.String(), "gagal membuat pembayaran QRIS") {
		t.Fatalf("response should keep translated message, got %s", w.Body.String())
	}

	record := decodeLog(t, buf)
	if record["level"] != "ERROR" || record["msg"] != "request error" {
		t.Fatalf("unexpected level/msg: %v / %v", record["level"], record["msg"])
	}
	if record["request_id"] != "req-test-1" || record["path"] != "/api/v1/orders/x/payments" {
		t.Fatalf("missing request metadata: %v", record)
	}
	rawError, _ := record["error"].(string)
	if !strings.Contains(rawError, "midtrans charge qris: sdk timeout") {
		t.Fatalf("log error should contain raw cause, got %q", rawError)
	}
	if strings.Contains(rawError, "gagal membuat") {
		t.Fatalf("log error must not contain translated message, got %q", rawError)
	}
	chain, _ := record["error_chain"].(string)
	if !strings.Contains(chain, "sdk timeout") || strings.Contains(chain, "gagal membuat") {
		t.Fatalf("error_chain = %q", chain)
	}
}

func TestErrorLogs400AtErrorLevel(t *testing.T) {
	buf := captureLogs(t)
	c, w := newTestContext(http.MethodGet, "/api/v1/orders/bad")

	Error(c, apperr.New(apperr.CodeInvalidInput, "invalid ID format"))

	if w.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want 400", w.Code)
	}
	record := decodeLog(t, buf)
	if record["level"] != "ERROR" {
		t.Fatalf("level = %v, want ERROR", record["level"])
	}
	if record["code"] != "INVALID_INPUT" || record["error"] != "invalid ID format" {
		t.Fatalf("unexpected log fields: %v", record)
	}
}

func TestErrorLogsUnhandledErrorRaw(t *testing.T) {
	buf := captureLogs(t)
	c, w := newTestContext(http.MethodGet, "/api/v1/orders")

	Error(c, errors.New("database is down"))

	if w.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want 500", w.Code)
	}
	if strings.Contains(w.Body.String(), "database is down") {
		t.Fatalf("response leaked raw error: %s", w.Body.String())
	}
	record := decodeLog(t, buf)
	if record["level"] != "ERROR" || record["error"] != "database is down" {
		t.Fatalf("unexpected log: %v", record)
	}
}
