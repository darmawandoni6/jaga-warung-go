package middleware

import (
	"context"
	"jaga-warung-go/internal/module/auth/domain"
	"jaga-warung-go/internal/shared/httpx"
	"strings"

	"github.com/gin-gonic/gin"
)

const (
	UserPhoneKey = "user_phone"
	SessionIDKey = "session_id"
)

type Authenticator interface {
	Authenticate(ctx context.Context, token string) (*domain.AuthSession, error)
}

func JWTAuth(auth Authenticator) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			httpx.Error(c, domain.ErrInvalidToken)
			c.Abort()
			return
		}

		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) != 2 || !strings.EqualFold(parts[0], "Bearer") || strings.TrimSpace(parts[1]) == "" {
			httpx.Error(c, domain.ErrInvalidToken)
			c.Abort()
			return
		}

		session, err := auth.Authenticate(c.Request.Context(), strings.TrimSpace(parts[1]))
		if err != nil {
			httpx.Error(c, err)
			c.Abort()
			return
		}

		c.Set(UserPhoneKey, session.Phone)
		c.Set(SessionIDKey, session.SessionID)
		c.Next()
	}
}
