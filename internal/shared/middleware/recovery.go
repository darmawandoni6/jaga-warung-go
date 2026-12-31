package middleware

import (
	"fmt"
	"jaga-warung-go/internal/shared/apperr"
	applogger "jaga-warung-go/internal/shared/logger"
	"log/slog"
	"net/http"
	"runtime/debug"

	"github.com/gin-gonic/gin"
)

func Recovery() gin.HandlerFunc {
	return func(c *gin.Context) {
		defer func() {
			if r := recover(); r != nil {
				applogger.ErrorMsg(c.Request.Context(), "panic recovered",
					fmt.Errorf("panic recovered: %v", r),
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
