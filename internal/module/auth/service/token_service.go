package service

import (
	"jaga-warung-go/internal/module/auth/domain"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

type Claims struct {
	Phone string `json:"phone"`
	jwt.RegisteredClaims
}

type TokenService interface {
	Generate(phone string) (*domain.GeneratedToken, error)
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

func (s *jwtService) Generate(phone string) (*domain.GeneratedToken, error) {
	now := time.Now()
	accessTokenClaims := Claims{
		Phone: phone,
		RegisteredClaims: jwt.RegisteredClaims{
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(s.accessToken.ExpiredIn)),
			Subject:   phone,
		},
	}

	var generatedToken domain.GeneratedToken
	accessToken, err := jwt.NewWithClaims(jwt.SigningMethodHS256, accessTokenClaims).SignedString(s.accessToken.Secret)
	if err != nil {
		return nil, err
	}
	generatedToken.AccessToken = accessToken
	generatedToken.AccessTokenExpiredAt = accessTokenClaims.ExpiresAt.Time

	refreshTokenClaims := Claims{
		Phone: phone,
		RegisteredClaims: jwt.RegisteredClaims{
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(s.refreshToken.ExpiredIn)),
			Subject:   phone,
		},
	}
	refreshToken, err := jwt.NewWithClaims(jwt.SigningMethodHS256, refreshTokenClaims).SignedString(s.refreshToken.Secret)
	if err != nil {
		return nil, err
	}
	generatedToken.RefreshToken = refreshToken
	generatedToken.RefreshTokenExpiredAt = refreshTokenClaims.ExpiresAt.Time

	return &generatedToken, nil
}
