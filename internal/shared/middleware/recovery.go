package middleware

import (
	"jaga-warung-go/internal/shared/apperr"
	"log/slog"
	"net/http"
	"runtime/debug"

	"github.com/gin-gonic/gin"
)

func Recovery(log *slog.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		defer func() {
			if r := recover(); r != nil {
				log.Error("panic recovered",
					slog.Any("error", r),
					slog.String("request_id", c.GetString(RequestIDKey)),
					slog.String("method", c.Request.Method),
					slog.String("path", c.Request.URL.Path),
					slog.String("stack", string(debug.Stack())),
				)
				if !c.Writer.Written() {
					c.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{
						"success": false,
						"message": "internal server error",
						"error":   gin.H{"code": apperr.CodeInternal},
					})
					return
				}
				c.Abort()
			}
		}()
		c.Next()
	}
}
