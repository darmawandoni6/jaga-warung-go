package logger

import (
	"context"
	"errors"
	"jaga-warung-go/internal/shared/apperr"
	"log/slog"
	"strings"
)

type contextKey int

const requestMetaKey contextKey = iota

type requestMeta struct {
	requestID     string
	method        string
	path          string
	params        map[string]any
	query         map[string]any
	body          any
	bodyTruncated bool
}

// RequestInfo carries HTTP request data for logs. Values are sanitized before
// being stored in context.
type RequestInfo struct {
	RequestID     string
	Method        string
	Path          string
	Params        map[string]any
	Query         map[string]any
	Body          any
	BodyTruncated bool
}

// WithRequestInfo stores sanitized request metadata in context so access logs,
// error logs, service logs, and DB logs share the same fields.
func WithRequestInfo(ctx context.Context, info RequestInfo) context.Context {
	return context.WithValue(ctx, requestMetaKey, requestMeta{
		requestID:     info.RequestID,
		method:        info.Method,
		path:          info.Path,
		params:        redactMap(info.Params),
		query:         redactMap(info.Query),
		body:          Redact(info.Body),
		bodyTruncated: info.BodyTruncated,
	})
}

func WithRequestMeta(ctx context.Context, requestID, method, path string) context.Context {
	return WithRequestInfo(ctx, RequestInfo{
		RequestID: requestID,
		Method:    method,
		Path:      path,
	})
}

func contextAttrs(ctx context.Context) []slog.Attr {
	meta, ok := ctx.Value(requestMetaKey).(requestMeta)
	if !ok {
		return nil
	}

	attrs := []slog.Attr{
		slog.String("request_id", meta.requestID),
		slog.String("method", meta.method),
		slog.String("path", meta.path),
	}
	if meta.requestID != "" {
		attrs = append(attrs,
			slog.Any("params", meta.params),
			slog.Any("query", meta.query),
			slog.Any("body", meta.body),
		)
		if meta.bodyTruncated {
			attrs = append(attrs, slog.Bool("body_truncated", true))
		}
	}
	return attrs
}

func sensitiveKey(key string) bool {
	lower := strings.ToLower(key)
	for _, needle := range []string{
		"password", "token", "secret", "signature_key", "server_key", "authorization",
	} {
		if strings.Contains(lower, needle) {
			return true
		}
	}
	return false
}

func redactMap(input map[string]any) map[string]any {
	if input == nil {
		return nil
	}
	out := make(map[string]any, len(input))
	for key, value := range input {
		if sensitiveKey(key) {
			out[key] = "[REDACTED]"
			continue
		}
		out[key] = Redact(value)
	}
	return out
}

// Redact recursively masks sensitive keys in maps before they are logged.
func Redact(value any) any {
	switch v := value.(type) {
	case map[string]any:
		return redactMap(v)
	case []any:
		out := make([]any, len(v))
		for i, item := range v {
			out[i] = Redact(item)
		}
		return out
	case []string:
		out := make([]string, len(v))
		copy(out, v)
		return out
	default:
		return value
	}
}

// Info logs an informational event with request metadata.
func Info(ctx context.Context, msg string, attrs ...slog.Attr) {
	slog.Default().LogAttrs(ctx, slog.LevelInfo, msg, append(contextAttrs(ctx), attrs...)...)
}

// Error is the single entry point for error logs. For *apperr.Error it logs
// the raw wrapped cause, never the translated response message.
func Error(ctx context.Context, err error, attrs ...slog.Attr) {
	ErrorMsg(ctx, "request error", err, attrs...)
}

func ErrorMsg(ctx context.Context, msg string, err error, attrs ...slog.Attr) {
	if err == nil {
		return
	}

	logAttrs := contextAttrs(ctx)
	var appErr *apperr.Error
	if errors.As(err, &appErr) {
		logAttrs = append(logAttrs, slog.String("code", string(appErr.Code)))
		if appErr.Err != nil {
			logAttrs = append(logAttrs,
				slog.String("error", appErr.Err.Error()),
				slog.String("error_chain", errorChain(appErr.Err)),
			)
		} else {
			logAttrs = append(logAttrs, slog.String("error", appErr.Message))
		}
	} else {
		logAttrs = append(logAttrs,
			slog.String("code", string(apperr.CodeInternal)),
			slog.String("error", err.Error()),
			slog.String("error_chain", errorChain(err)),
		)
	}

	slog.Default().LogAttrs(ctx, slog.LevelError, msg, append(logAttrs, attrs...)...)
}

// Warn logs a non-fatal event with the same request metadata.
func Warn(ctx context.Context, msg string, attrs ...slog.Attr) {
	slog.Default().LogAttrs(ctx, slog.LevelWarn, msg, append(contextAttrs(ctx), attrs...)...)
}

func errorChain(err error) string {
	var parts []string
	for err != nil {
		parts = append(parts, err.Error())
		err = errors.Unwrap(err)
	}
	return strings.Join(parts, " <- ")
}
