package service

import (
	"context"
	"errors"
	"testing"
	"time"

	"jaga-warung-go/internal/module/auth/domain"

	"github.com/google/uuid"
)

type fakeSessionRepository struct {
	session *domain.Session
	revoked bool
	used    map[string]uuid.UUID
}

func (r *fakeSessionRepository) CreateSession(context.Context, *domain.Session) error {
	return nil
}

func (r *fakeSessionRepository) DeleteSession(context.Context, uuid.UUID) error {
	r.revoked = true
	return nil
}

func (r *fakeSessionRepository) RevokeSessionsByPhone(context.Context, string) error {
	r.revoked = true
	return nil
}

func (r *fakeSessionRepository) RotateRefreshToken(_ context.Context, id uuid.UUID, oldHash, newHash string, expiresAt time.Time) error {
	if r.session == nil || r.revoked || r.session.ID != id || r.session.RefreshTokenHash != oldHash || !r.session.ExpiresAt.After(time.Now()) {
		return domain.ErrRefreshTokenInvalid
	}
	if r.used == nil {
		r.used = make(map[string]uuid.UUID)
	}
	r.used[oldHash] = id
	r.session.RefreshTokenHash = newHash
	r.session.ExpiresAt = expiresAt
	return nil
}

func (r *fakeSessionRepository) IsRefreshTokenUsed(_ context.Context, tokenHash string) (bool, error) {
	_, ok := r.used[tokenHash]
	return ok, nil
}

func (r *fakeSessionRepository) GetSessionByID(_ context.Context, id uuid.UUID) (*domain.Session, error) {
	if r.session == nil || r.revoked || r.session.ID != id {
		return nil, domain.ErrSessionNotFound
	}
	copy := *r.session
	return &copy, nil
}

func (r *fakeSessionRepository) GetSessionByPhone(context.Context, string) (*domain.Session, error) {
	return nil, domain.ErrSessionNotFound
}

func TestLogoutRevokesSession(t *testing.T) {
	repo := &fakeSessionRepository{}
	svc := NewSessionService(nil, repo, nil, nil)

	if err := svc.Logout(context.Background(), uuid.New()); err != nil {
		t.Fatalf("Logout() error = %v", err)
	}
	if !repo.revoked {
		t.Fatal("Logout should revoke session")
	}
}

func TestRefreshRotatesTokenAndRejectsReplay(t *testing.T) {
	ctx := context.Background()
	tokenService := newTestTokenService(time.Hour, 24*time.Hour)
	sessionID := uuid.New()
	initial, err := tokenService.Generate(domain.TokenInput{Phone: "081234567890", SessionID: sessionID})
	if err != nil {
		t.Fatalf("generate initial: %v", err)
	}

	repo := &fakeSessionRepository{
		session: &domain.Session{
			ID:               sessionID,
			Phone:            "081234567890",
			RefreshTokenHash: hashToken(initial.RefreshToken),
			ExpiresAt:        initial.RefreshTokenExpiredAt,
		},
	}
	svc := NewSessionService(nil, repo, nil, tokenService)

	result, err := svc.Refresh(ctx, initial.RefreshToken)
	if err != nil {
		t.Fatalf("Refresh() error = %v", err)
	}
	if result.AccessToken == "" || result.RefreshToken == "" || result.RefreshToken == initial.RefreshToken {
		t.Fatalf("unexpected tokens: %+v", result)
	}
	if claims, err := tokenService.VerifyAccess(result.AccessToken); err != nil || claims.SessionID != sessionID {
		t.Fatalf("new access token invalid: claims=%+v err=%v", claims, err)
	}
	if claims, err := tokenService.VerifyRefresh(result.RefreshToken); err != nil || claims.SessionID != sessionID {
		t.Fatalf("new refresh token invalid: claims=%+v err=%v", claims, err)
	}

	next, err := svc.Refresh(ctx, result.RefreshToken)
	if err != nil {
		t.Fatalf("second Refresh() error = %v", err)
	}
	if next.RefreshToken == result.RefreshToken {
		t.Fatal("second refresh should rotate token again")
	}

	if _, err := svc.Refresh(ctx, initial.RefreshToken); !errors.Is(err, domain.ErrRefreshTokenInvalid) {
		t.Fatalf("replay error = %v, want ErrRefreshTokenInvalid", err)
	}
	if !repo.revoked {
		t.Fatal("replay should revoke session")
	}
	if _, err := svc.Refresh(ctx, next.RefreshToken); !errors.Is(err, domain.ErrRefreshTokenInvalid) {
		t.Fatalf("revoked session error = %v, want ErrRefreshTokenInvalid", err)
	}
}

func TestRefreshRejectsInvalidSession(t *testing.T) {
	ctx := context.Background()
	tokenService := newTestTokenService(time.Hour, 24*time.Hour)
	sessionID := uuid.New()
	tokens, err := tokenService.Generate(domain.TokenInput{Phone: "081234567890", SessionID: sessionID})
	if err != nil {
		t.Fatalf("generate: %v", err)
	}

	tests := []struct {
		name        string
		repo        *fakeSessionRepository
		token       string
		wantRevoked bool
	}{
		{
			name:  "access token",
			repo:  &fakeSessionRepository{session: &domain.Session{ID: sessionID, Phone: "081234567890", RefreshTokenHash: hashToken(tokens.RefreshToken), ExpiresAt: time.Now().Add(time.Hour)}},
			token: tokens.AccessToken,
		},
		{
			name:  "random token",
			repo:  &fakeSessionRepository{session: &domain.Session{ID: sessionID, Phone: "081234567890", RefreshTokenHash: hashToken(tokens.RefreshToken), ExpiresAt: time.Now().Add(time.Hour)}},
			token: "not-a-jwt",
		},
		{
			name:        "revoked",
			repo:        &fakeSessionRepository{revoked: true, session: &domain.Session{ID: sessionID, Phone: "081234567890", RefreshTokenHash: hashToken(tokens.RefreshToken), ExpiresAt: time.Now().Add(time.Hour)}},
			token:       tokens.RefreshToken,
			wantRevoked: true,
		},
		{
			name:  "expired session",
			repo:  &fakeSessionRepository{session: &domain.Session{ID: sessionID, Phone: "081234567890", RefreshTokenHash: hashToken(tokens.RefreshToken), ExpiresAt: time.Now().Add(-time.Minute)}},
			token: tokens.RefreshToken,
		},
		{
			name:  "hash mismatch",
			repo:  &fakeSessionRepository{session: &domain.Session{ID: sessionID, Phone: "081234567890", RefreshTokenHash: "other-hash", ExpiresAt: time.Now().Add(time.Hour)}},
			token: tokens.RefreshToken,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			svc := NewSessionService(nil, tt.repo, nil, tokenService)
			if _, err := svc.Refresh(ctx, tt.token); !errors.Is(err, domain.ErrRefreshTokenInvalid) {
				t.Fatalf("Refresh() error = %v, want ErrRefreshTokenInvalid", err)
			}
			if tt.repo.revoked != tt.wantRevoked {
				t.Fatalf("revoked = %v, want %v", tt.repo.revoked, tt.wantRevoked)
			}
		})
	}
}
