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

func TestVerifyRefresh(t *testing.T) {
	svc := newTestTokenService(time.Hour, 24*time.Hour)
	sessionID := uuid.New()
	tokens, err := svc.Generate(domain.TokenInput{Phone: "081234567890", SessionID: sessionID})
	if err != nil {
		t.Fatalf("generate: %v", err)
	}

	claims, err := svc.VerifyRefresh(tokens.RefreshToken)
	if err != nil {
		t.Fatalf("verify refresh: %v", err)
	}
	if claims.Phone != "081234567890" || claims.SessionID != sessionID {
		t.Fatalf("claims = %+v", claims)
	}

	if _, err := svc.VerifyRefresh(tokens.AccessToken); !errors.Is(err, domain.ErrRefreshTokenInvalid) {
		t.Fatalf("access token as refresh error = %v, want ErrRefreshTokenInvalid", err)
	}

	expired := newTestTokenService(time.Hour, -time.Minute)
	expiredTokens, err := expired.Generate(domain.TokenInput{Phone: "081234567890", SessionID: sessionID})
	if err != nil {
		t.Fatalf("generate expired: %v", err)
	}
	if _, err := expired.VerifyRefresh(expiredTokens.RefreshToken); !errors.Is(err, domain.ErrRefreshTokenInvalid) {
		t.Fatalf("expired refresh error = %v, want ErrRefreshTokenInvalid", err)
	}
}

func TestGenerateProducesUniqueRefreshTokens(t *testing.T) {
	svc := newTestTokenService(time.Hour, 24*time.Hour)
	input := domain.TokenInput{Phone: "081234567890", SessionID: uuid.New()}

	first, err := svc.Generate(input)
	if err != nil {
		t.Fatalf("generate first: %v", err)
	}
	second, err := svc.Generate(input)
	if err != nil {
		t.Fatalf("generate second: %v", err)
	}
	if first.RefreshToken == second.RefreshToken {
		t.Fatal("refresh tokens should be unique")
	}
}
