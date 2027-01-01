package service

import (
	"context"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"errors"
	"jaga-warung-go/internal/module/auth/domain"
	"jaga-warung-go/internal/module/auth/dto/login"
	userDomain "jaga-warung-go/internal/module/user/domain"
	"jaga-warung-go/internal/module/user/provider"
	appLogger "jaga-warung-go/internal/shared/logger"
	"log/slog"
	"time"

	"github.com/google/uuid"
)

type SessionService struct {
	userProvider provider.UserProvider
	repository   domain.SessionRepository
	hasher       PasswordHasher
	jwt          TokenService
}

func NewSessionService(userProvider provider.UserProvider, repository domain.SessionRepository, hasher PasswordHasher, jwt TokenService) *SessionService {
	return &SessionService{
		userProvider: userProvider,
		repository:   repository,
		hasher:       hasher,
		jwt:          jwt,
	}
}

func (s *SessionService) Login(ctx context.Context, phone, password string) (*login.LoginResponse, error) {
	user, err := s.userProvider.GetUserByPhone(ctx, phone)
	if err != nil {
		if errors.Is(err, userDomain.ErrUserNotFound) {
			return nil, domain.ErrInvalidCredentials
		}
		return nil, err
	}
	if user == nil {
		return nil, domain.ErrInvalidCredentials
	}
	if err := s.hasher.Compare(user.PasswordHash, password); err != nil {
		return nil, domain.ErrInvalidCredentials
	}

	existing, err := s.repository.GetSessionByPhone(ctx, user.Phone)
	if err != nil && !errors.Is(err, domain.ErrSessionNotFound) {
		return nil, err
	}
	if existing != nil {
		if err := s.repository.DeleteSession(ctx, existing.ID); err != nil {
			return nil, err
		}
	}

	sessionID, err := uuid.NewV7()
	if err != nil {
		return nil, err
	}
	generatedToken, err := s.jwt.Generate(domain.TokenInput{
		Phone:     user.Phone,
		SessionID: sessionID,
	})
	if err != nil {
		return nil, err
	}

	session := &domain.Session{
		ID:               sessionID,
		Phone:            user.Phone,
		RefreshTokenHash: hashToken(generatedToken.RefreshToken),
		ExpiresAt:        generatedToken.RefreshTokenExpiredAt,
	}
	if err := s.repository.CreateSession(ctx, session); err != nil {
		return nil, err
	}

	return tokenResponse(generatedToken), nil
}

func (s *SessionService) Logout(ctx context.Context, sessionID uuid.UUID) error {
	if err := s.repository.DeleteSession(ctx, sessionID); err != nil && !errors.Is(err, domain.ErrSessionNotFound) {
		return err
	}
	return nil
}

// RotateSession revokes semua session aktif user lalu membuat session + token baru.
func (s *SessionService) RotateSession(ctx context.Context, phone string) (*login.LoginResponse, error) {
	if err := s.repository.RevokeSessionsByPhone(ctx, phone); err != nil {
		return nil, err
	}

	sessionID, err := uuid.NewV7()
	if err != nil {
		return nil, err
	}
	generatedToken, err := s.jwt.Generate(domain.TokenInput{
		Phone:     phone,
		SessionID: sessionID,
	})
	if err != nil {
		return nil, err
	}

	session := &domain.Session{
		ID:               sessionID,
		Phone:            phone,
		RefreshTokenHash: hashToken(generatedToken.RefreshToken),
		ExpiresAt:        generatedToken.RefreshTokenExpiredAt,
	}
	if err := s.repository.CreateSession(ctx, session); err != nil {
		return nil, err
	}

	return tokenResponse(generatedToken), nil
}

func (s *SessionService) Refresh(ctx context.Context, refreshToken string) (*login.LoginResponse, error) {
	claims, err := s.jwt.VerifyRefresh(refreshToken)
	if err != nil {
		return nil, err
	}

	session, err := s.repository.GetSessionByID(ctx, claims.SessionID)
	if err != nil {
		if errors.Is(err, domain.ErrSessionNotFound) {
			return nil, domain.ErrRefreshTokenInvalid
		}
		return nil, err
	}
	if session.Phone != claims.Phone {
		return nil, domain.ErrRefreshTokenInvalid
	}
	if !session.ExpiresAt.IsZero() && time.Now().After(session.ExpiresAt) {
		return nil, domain.ErrRefreshTokenInvalid
	}

	tokenHash := hashToken(refreshToken)
	if subtle.ConstantTimeCompare([]byte(tokenHash), []byte(session.RefreshTokenHash)) != 1 {
		return s.rejectRefreshToken(ctx, session.ID, tokenHash)
	}

	generatedToken, err := s.jwt.Generate(domain.TokenInput{
		Phone:     session.Phone,
		SessionID: session.ID,
	})
	if err != nil {
		return nil, err
	}

	err = s.repository.RotateRefreshToken(
		ctx,
		session.ID,
		session.RefreshTokenHash,
		hashToken(generatedToken.RefreshToken),
		generatedToken.RefreshTokenExpiredAt,
	)
	if err != nil {
		if errors.Is(err, domain.ErrRefreshTokenInvalid) {
			return s.rejectRefreshToken(ctx, session.ID, tokenHash)
		}
		return nil, err
	}

	return tokenResponse(generatedToken), nil
}

func (s *SessionService) rejectRefreshToken(ctx context.Context, sessionID uuid.UUID, tokenHash string) (*login.LoginResponse, error) {
	used, err := s.repository.IsRefreshTokenUsed(ctx, tokenHash)
	if err != nil {
		return nil, err
	}
	if used {
		if err := s.repository.DeleteSession(ctx, sessionID); err != nil && !errors.Is(err, domain.ErrSessionNotFound) {
			return nil, err
		}
		appLogger.Warn(ctx, "refresh_token_reuse_detected", slog.String("session_id", sessionID.String()))
	}
	return nil, domain.ErrRefreshTokenInvalid
}

func tokenResponse(generatedToken *domain.GeneratedToken) *login.LoginResponse {
	return &login.LoginResponse{
		AccessToken:  generatedToken.AccessToken,
		RefreshToken: generatedToken.RefreshToken,
		ExpiresIn:    int64(time.Until(generatedToken.AccessTokenExpiredAt).Seconds()),
		TokenType:    "Bearer",
	}
}

func (s *SessionService) Authenticate(ctx context.Context, token string) (*domain.AuthSession, error) {
	claims, err := s.jwt.VerifyAccess(token)
	if err != nil {
		return nil, err
	}

	session, err := s.repository.GetSessionByID(ctx, claims.SessionID)
	if err != nil {
		if errors.Is(err, domain.ErrSessionNotFound) {
			return nil, domain.ErrSessionRevoked
		}
		return nil, err
	}
	if session.RevokedAt != nil {
		return nil, domain.ErrSessionRevoked
	}
	if !session.ExpiresAt.IsZero() && time.Now().After(session.ExpiresAt) {
		return nil, domain.ErrTokenExpired
	}
	if session.Phone != claims.Phone {
		return nil, domain.ErrInvalidToken
	}

	return &domain.AuthSession{
		Phone:     claims.Phone,
		SessionID: claims.SessionID,
	}, nil
}

func hashToken(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:])
}
