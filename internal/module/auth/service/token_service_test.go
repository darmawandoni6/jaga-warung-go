package service

import (
	"errors"
	"testing"
	"time"

	"jaga-warung-go/internal/module/auth/domain"

	"github.com/google/uuid"
)

func newTestTokenService(accessTTL, refreshTTL time.Duration) TokenService {
	return NewTokenService(
		&SecretConfig{Secret: []byte("access-secret"), ExpiredIn: accessTTL},
		&SecretConfig{Secret: []byte("refresh-secret"), ExpiredIn: refreshTTL},
	)
}

func TestGenerateAndVerifyAccess(t *testing.T) {
	svc := newTestTokenService(time.Hour, 24*time.Hour)
	sessionID := uuid.New()

	tokens, err := svc.Generate(domain.TokenInput{Phone: "081234567890", SessionID: sessionID})
	if err != nil {
		t.Fatalf("generate: %v", err)
	}

	claims, err := svc.VerifyAccess(tokens.AccessToken)
	if err != nil {
		t.Fatalf("verify: %v", err)
	}
	if claims.Phone != "081234567890" || claims.SessionID != sessionID {
		t.Fatalf("claims = %+v", claims)
	}
}

func TestVerifyAccessRejectsRefreshToken(t *testing.T) {
	svc := newTestTokenService(time.Hour, 24*time.Hour)
	tokens, err := svc.Generate(domain.TokenInput{Phone: "081234567890", SessionID: uuid.New()})
	if err != nil {
		t.Fatalf("generate: %v", err)
	}

	_, err = svc.VerifyAccess(tokens.RefreshToken)
	if !errors.Is(err, domain.ErrInvalidToken) {
		t.Fatalf("err = %v, want ErrInvalidToken", err)
	}
}

func TestVerifyAccessExpired(t *testing.T) {
	svc := newTestTokenService(-time.Minute, 24*time.Hour)
	tokens, err := svc.Generate(domain.TokenInput{Phone: "081234567890", SessionID: uuid.New()})
	if err != nil {
		t.Fatalf("generate: %v", err)
	}

	_, err = svc.VerifyAccess(tokens.AccessToken)
	if !errors.Is(err, domain.ErrTokenExpired) {
		t.Fatalf("err = %v, want ErrTokenExpired", err)
	}
}
