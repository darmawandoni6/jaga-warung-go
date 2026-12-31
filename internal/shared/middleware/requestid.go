package middleware

import (
	"crypto/rand"
	"encoding/hex"
	applogger "jaga-warung-go/internal/shared/logger"

	"github.com/gin-gonic/gin"
)

const RequestIDKey = "request_id"

func RequestID() gin.HandlerFunc {
	return func(c *gin.Context) {
		id := c.GetHeader("X-Request-ID")
		if !validRequestID(id) {
			b := make([]byte, 16)
			_, _ = rand.Read(b)
			id = hex.EncodeToString(b)
		}
		c.Set(RequestIDKey, id)
		c.Header("X-Request-ID", id)

		params := make(map[string]any, len(c.Params))
		for _, param := range c.Params {
			params[param.Key] = param.Value
		}
		body, truncated := captureRequestBody(c.Request)
		c.Request = c.Request.WithContext(applogger.WithRequestInfo(c.Request.Context(), applogger.RequestInfo{
			RequestID:     id,
			Method:        c.Request.Method,
			Path:          c.Request.URL.Path,
			Params:        params,
			Query:         queryMap(c.Request),
			Body:          body,
			BodyTruncated: truncated,
		}))
		c.Next()
	}
}

func validRequestID(s string) bool {
	if len(s) == 0 || len(s) > 128 {
		return false
	}
	for _, r := range s {
		switch {
		case r >= 'a' && r <= 'z',
			r >= 'A' && r <= 'Z',
			r >= '0' && r <= '9',
			r == '-', r == '_', r == '.', r == ':':
		default:
			return false
		}
	}
	return true
}
