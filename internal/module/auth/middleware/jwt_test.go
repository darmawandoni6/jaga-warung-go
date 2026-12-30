package middleware

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"jaga-warung-go/internal/module/auth/domain"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type fakeAuth struct {
	session *domain.AuthSession
	err     error
}

func (f *fakeAuth) Authenticate(context.Context, string) (*domain.AuthSession, error) {
	return f.session, f.err
}

func doRequest(auth Authenticator, header string) (int, map[string]any, *gin.Context) {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	var ctx *gin.Context
	r.GET("/protected", JWTAuth(auth), func(c *gin.Context) {
		ctx = c
		c.Status(http.StatusOK)
	})

	req := httptest.NewRequest(http.MethodGet, "/protected", nil)
	if header != "" {
		req.Header.Set("Authorization", header)
	}
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)

	var body map[string]any
	_ = json.Unmarshal(w.Body.Bytes(), &body)
	return w.Code, body, ctx
}

func TestJWTAuth(t *testing.T) {
	sessionID := uuid.New()
	valid := &fakeAuth{session: &domain.AuthSession{Phone: "081234567890", SessionID: sessionID}}

	tests := []struct {
		name       string
		auth       Authenticator
		header     string
		wantStatus int
	}{
		{name: "missing header", auth: valid, header: "", wantStatus: http.StatusUnauthorized},
		{name: "bad format", auth: valid, header: "Token abc", wantStatus: http.StatusUnauthorized},
		{name: "invalid token", auth: &fakeAuth{err: domain.ErrInvalidToken}, header: "Bearer abc", wantStatus: http.StatusUnauthorized},
		{name: "expired token", auth: &fakeAuth{err: domain.ErrTokenExpired}, header: "Bearer abc", wantStatus: http.StatusUnauthorized},
		{name: "ok", auth: valid, header: "Bearer abc", wantStatus: http.StatusOK},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			status, body, ctx := doRequest(tt.auth, tt.header)
			if status != tt.wantStatus {
				t.Fatalf("status = %d, want %d (body %v)", status, tt.wantStatus, body)
			}
			if status == http.StatusUnauthorized {
				errObj, ok := body["error"].(map[string]any)
				if !ok || errObj["code"] != "UNAUTHORIZED" {
					t.Fatalf("error = %v, want UNAUTHORIZED", body["error"])
				}
				return
			}
			if got := ctx.GetString(UserPhoneKey); got != "081234567890" {
				t.Fatalf("user_phone = %q", got)
			}
			if got := ctx.MustGet(SessionIDKey); got != sessionID {
				t.Fatalf("session_id = %v", got)
			}
		})
	}
}
