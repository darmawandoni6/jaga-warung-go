package middleware_test

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"
	applogger "jaga-warung-go/internal/shared/logger"
	"jaga-warung-go/internal/shared/middleware"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
)

func setupLogCapture(t *testing.T) *bytes.Buffer {
	t.Helper()
	var buf bytes.Buffer
	previous := slog.Default()
	slog.SetDefault(slog.New(slog.NewJSONHandler(&buf, nil)))
	t.Cleanup(func() { slog.SetDefault(previous) })
	return &buf
}

func parseLogRecords(t *testing.T, buf *bytes.Buffer) []map[string]any {
	t.Helper()
	var records []map[string]any
	for _, line := range strings.Split(strings.TrimSpace(buf.String()), "\n") {
		if line == "" {
			continue
		}
		var record map[string]any
		if err := json.Unmarshal([]byte(line), &record); err != nil {
			t.Fatalf("decode log %q: %v", line, err)
		}
		records = append(records, record)
	}
	return records
}

func TestRequestLogsIncludeBodyQueryParamsAndRedactSecrets(t *testing.T) {
	buf := setupLogCapture(t)
	gin.SetMode(gin.TestMode)

	var receivedBody string
	router := gin.New()
	router.Use(middleware.RequestID(), middleware.Logger())
	router.POST("/orders/:id", func(c *gin.Context) {
		raw, _ := io.ReadAll(c.Request.Body)
		receivedBody = string(raw)
		httpx.Error(c, apperr.Wrap(apperr.CodeInternal, "pesan terjemahan",
			errors.New("raw database failure")))
	})

	body := `{"name":"kopi","password":"secret123","refresh_token":"rt-secret","nested":{"access_token":"at-secret"}}`
	req := httptest.NewRequest(http.MethodPost, "/orders/ord-123?page=2&api_token=query-secret", strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Request-ID", "req-123")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want 500", w.Code)
	}
	if receivedBody != body {
		t.Fatalf("handler received body = %q, want original", receivedBody)
	}

	records := parseLogRecords(t, buf)
	if len(records) != 2 {
		t.Fatalf("want 2 log records (error + access), got %d: %s", len(records), buf.String())
	}
	errorRecord, accessRecord := records[0], records[1]
	if errorRecord["msg"] != "request error" || accessRecord["msg"] != "http request" {
		t.Fatalf("unexpected messages: %v / %v", errorRecord["msg"], accessRecord["msg"])
	}
	if errorRecord["error"] != "raw database failure" {
		t.Fatalf("raw error missing: %v", errorRecord["error"])
	}
	if strings.Contains(buf.String(), "pesan terjemahan") {
		t.Fatalf("translated message leaked into log: %s", buf.String())
	}
	if strings.Contains(buf.String(), "secret123") || strings.Contains(buf.String(), "rt-secret") ||
		strings.Contains(buf.String(), "at-secret") || strings.Contains(buf.String(), "query-secret") {
		t.Fatalf("sensitive value leaked into log: %s", buf.String())
	}

	for _, record := range []map[string]any{errorRecord, accessRecord} {
		if record["request_id"] != "req-123" || record["method"] != http.MethodPost || record["path"] != "/orders/ord-123" {
			t.Fatalf("missing request fields: %v", record)
		}
		params, _ := record["params"].(map[string]any)
		if params["id"] != "ord-123" {
			t.Fatalf("params = %v", record["params"])
		}
		query, _ := record["query"].(map[string]any)
		if query["api_token"] != "[REDACTED]" {
			t.Fatalf("query not redacted: %v", record["query"])
		}
		bodyMap, _ := record["body"].(map[string]any)
		if bodyMap["name"] != "kopi" || bodyMap["password"] != "[REDACTED]" || bodyMap["refresh_token"] != "[REDACTED]" {
			t.Fatalf("body not logged/redacted: %v", record["body"])
		}
		nested, _ := bodyMap["nested"].(map[string]any)
		if nested["access_token"] != "[REDACTED]" {
			t.Fatalf("nested token not redacted: %v", bodyMap["nested"])
		}
	}
}

func TestRequestBodyTruncatedButHandlerReceivesFullBody(t *testing.T) {
	buf := setupLogCapture(t)
	gin.SetMode(gin.TestMode)

	const payloadSize = 20 << 10
	payload := strings.Repeat("a", payloadSize)
	var receivedLen int
	router := gin.New()
	router.Use(middleware.RequestID(), middleware.Logger())
	router.POST("/upload", func(c *gin.Context) {
		raw, _ := io.ReadAll(c.Request.Body)
		receivedLen = len(raw)
		c.Status(http.StatusOK)
	})

	req := httptest.NewRequest(http.MethodPost, "/upload", strings.NewReader(payload))
	req.Header.Set("Content-Type", "text/plain")
	req.Header.Set("X-Request-ID", "req-big")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if receivedLen != payloadSize {
		t.Fatalf("handler received %d bytes, want %d", receivedLen, payloadSize)
	}
	records := parseLogRecords(t, buf)
	if len(records) != 1 {
		t.Fatalf("want access log, got %d", len(records))
	}
	if records[0]["body_truncated"] != true {
		t.Fatalf("body_truncated = %v, want true", records[0]["body_truncated"])
	}
	body, _ := records[0]["body"].(string)
	if len(body) != 16<<10 {
		t.Fatalf("logged body length = %d, want 16384", len(body))
	}
}

func TestPanicRecoveredUsesCentralLogger(t *testing.T) {
	buf := setupLogCapture(t)
	gin.SetMode(gin.TestMode)

	router := gin.New()
	router.Use(middleware.RequestID(), middleware.Recovery())
	router.GET("/panic", func(*gin.Context) { panic("boom") })

	req := httptest.NewRequest(http.MethodGet, "/panic", nil)
	req.Header.Set("X-Request-ID", "req-panic")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want 500", w.Code)
	}
	records := parseLogRecords(t, buf)
	if len(records) != 1 || records[0]["msg"] != "panic recovered" || records[0]["request_id"] != "req-panic" {
		t.Fatalf("unexpected panic log: %v", records)
	}
	if stack, _ := records[0]["stack"].(string); stack == "" {
		t.Fatal("stack trace missing")
	}
}

func TestNewLoggerProducesJSON(t *testing.T) {
	oldStdout := os.Stdout
	reader, writer, err := os.Pipe()
	if err != nil {
		t.Fatalf("pipe: %v", err)
	}
	os.Stdout = writer
	t.Cleanup(func() { os.Stdout = oldStdout })

	log := applogger.NewLogger()
	log.Info("test")
	_ = writer.Close()
	os.Stdout = oldStdout

	output, err := io.ReadAll(reader)
	if err != nil {
		t.Fatalf("read stdout: %v", err)
	}
	var record map[string]any
	if err := json.Unmarshal(bytes.TrimSpace(output), &record); err != nil {
		t.Fatalf("log is not JSON: %q: %v", output, err)
	}
	if record["msg"] != "test" || record["level"] != "INFO" {
		t.Fatalf("unexpected record: %v", record)
	}
}
