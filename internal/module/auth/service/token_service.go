package service

import (
	"errors"
	"jaga-warung-go/internal/module/auth/domain"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

type Claims struct {
	Phone     string    `json:"phone"`
	SessionID uuid.UUID `json:"session_id"`
	Type      string    `json:"type"`
	jwt.RegisteredClaims
}

type TokenService interface {
	Generate(input domain.TokenInput) (*domain.GeneratedToken, error)
	VerifyAccess(token string) (*domain.AccessClaims, error)
	VerifyRefresh(token string) (*domain.RefreshClaims, error)
}

type SecretConfig struct {
	Secret    []byte
	ExpiredIn time.Duration
}

type jwtService struct {
	accessToken  *SecretConfig
	refreshToken *SecretConfig
}

func NewTokenService(accessToken, refreshToken *SecretConfig) TokenService {
	return &jwtService{
		accessToken:  accessToken,
		refreshToken: refreshToken,
	}
}

func (s *jwtService) Generate(input domain.TokenInput) (*domain.GeneratedToken, error) {
	now := time.Now()

	accessExp := now.Add(s.accessToken.ExpiredIn)
	accessToken, err := s.sign(input, domain.TokenTypeAccess, now, accessExp, s.accessToken.Secret)
	if err != nil {
		return nil, err
	}

	refreshExp := now.Add(s.refreshToken.ExpiredIn)
	refreshToken, err := s.sign(input, domain.TokenTypeRefresh, now, refreshExp, s.refreshToken.Secret)
	if err != nil {
		return nil, err
	}

	return &domain.GeneratedToken{
		AccessToken:           accessToken,
		RefreshToken:          refreshToken,
		AccessTokenExpiredAt:  accessExp,
		RefreshTokenExpiredAt: refreshExp,
	}, nil
}

func (s *jwtService) sign(input domain.TokenInput, typ string, now, exp time.Time, secret []byte) (string, error) {
	claims := Claims{
		Phone:     input.Phone,
		SessionID: input.SessionID,
		Type:      typ,
		RegisteredClaims: jwt.RegisteredClaims{
			ID:        uuid.NewString(),
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(exp),
			Subject:   input.Phone,
		},
	}
	return jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString(secret)
}

func (s *jwtService) VerifyAccess(tokenString string) (*domain.AccessClaims, error) {
	claims, err := s.verify(tokenString, s.accessToken.Secret, domain.TokenTypeAccess)
	if err != nil {
		if errors.Is(err, jwt.ErrTokenExpired) {
			return nil, domain.ErrTokenExpired
		}
		return nil, domain.ErrInvalidToken
	}
	return &domain.AccessClaims{
		Phone:     claims.Phone,
		SessionID: claims.SessionID,
	}, nil
}

func (s *jwtService) VerifyRefresh(tokenString string) (*domain.RefreshClaims, error) {
	claims, err := s.verify(tokenString, s.refreshToken.Secret, domain.TokenTypeRefresh)
	if err != nil {
		return nil, domain.ErrRefreshTokenInvalid
	}
	return &domain.RefreshClaims{
		Phone:     claims.Phone,
		SessionID: claims.SessionID,
	}, nil
}

func (s *jwtService) verify(tokenString string, secret []byte, tokenType string) (*Claims, error) {
	claims := &Claims{}
	token, err := jwt.ParseWithClaims(tokenString, claims, func(t *jwt.Token) (any, error) {
		if t.Method != jwt.SigningMethodHS256 {
			return nil, errors.New("unexpected signing method")
		}
		return secret, nil
	})
	if err != nil {
		return nil, err
	}
	if !token.Valid || claims.Type != tokenType || claims.SessionID == uuid.Nil || claims.Phone == "" {
		return nil, errors.New("invalid token claims")
	}
	return claims, nil
}
