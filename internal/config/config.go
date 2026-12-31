package config

import (
	"fmt"
	"net/url"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/joho/godotenv"
)

type PoolConfig struct {
	MaxOpenConns    int
	MaxIdleConns    int
	ConnMaxLifetime time.Duration
}

const (
	defaultPoolMaxOpen     = 25
	defaultPoolMaxIdle     = 5
	defaultConnMaxLifetime = 30 * time.Minute
)

type Config struct {
	AppEnv           string
	HTTPPort         string
	CORSAllowOrigins []string
	Postgres         Postgres
	Session          SessionConfig
	Payment          PaymentConfig
}

type PaymentConfig struct {
	DefaultGateway string
	Midtrans       MidtransConfig
}

type MidtransConfig struct {
	Environment        string
	ServerKey          string
	SignatureSecretKey string
	NotificationURL    string
}

type Postgres struct {
	Host     string
	Port     string
	User     string
	Password string
	DB       string
	SSLMode  string
	Pool     PoolConfig
}

type SessionConfig struct {
	AccessTokenTTL  time.Duration
	RefreshTokenTTL time.Duration
	AccessSecret    string
	RefreshSecret   string
	SessionSalt     int
}

func (p Postgres) DSN() string {
	u := url.URL{
		Scheme:   "postgres",
		User:     url.UserPassword(p.User, p.Password),
		Host:     p.Host + ":" + p.Port,
		Path:     "/" + p.DB,
		RawQuery: url.Values{"sslmode": {p.SSLMode}}.Encode(),
	}
	return u.String()
}

func (c *Config) IsProd() bool {
	return strings.EqualFold(c.AppEnv, "prod") || strings.EqualFold(c.AppEnv, "production")
}

func Load() (*Config, error) {
	_ = godotenv.Load()

	required := []string{
		"PG_HOST", "PG_PORT", "PG_USER", "PG_PASSWORD", "PG_DB",
	}
	var missing []string
	for _, key := range required {
		if os.Getenv(key) == "" {
			missing = append(missing, key)
		}
	}
	if len(missing) > 0 {
		return nil, fmt.Errorf("missing required env vars: %s", strings.Join(missing, ", "))
	}

	httpPort := envOr("HTTP_PORT", "8080")
	if p, err := strconv.Atoi(httpPort); err != nil || p < 1 || p > 65535 {
		return nil, fmt.Errorf("invalid HTTP_PORT %q", httpPort)
	}

	pgPool, err := loadPool("PG")
	if err != nil {
		return nil, err
	}

	midtransEnv := strings.ToLower(strings.TrimSpace(envOr("MIDTRANS_ENV", "sandbox")))
	if midtransEnv != "sandbox" && midtransEnv != "production" {
		return nil, fmt.Errorf("invalid MIDTRANS_ENV %q: must be sandbox or production", midtransEnv)
	}

	cfg := &Config{
		AppEnv:   envOr("APP_ENV", "dev"),
		HTTPPort: httpPort,
		Postgres: Postgres{
			Host:     os.Getenv("PG_HOST"),
			Port:     os.Getenv("PG_PORT"),
			User:     os.Getenv("PG_USER"),
			Password: os.Getenv("PG_PASSWORD"),
			DB:       os.Getenv("PG_DB"),
			SSLMode:  envOr("PG_SSLMODE", "disable"),
			Pool:     pgPool,
		},
		Session: SessionConfig{
			AccessTokenTTL:  envDuration("SESSION_ACCESS_TOKEN_TTL", time.Hour*24),
			RefreshTokenTTL: envDuration("SESSION_REFRESH_TOKEN_TTL", time.Hour*24*7),
			AccessSecret:    envOr("SESSION_ACCESS_SECRET", "access-secret"),
			RefreshSecret:   envOr("SESSION_REFRESH_SECRET", "refresh-secret"),
			SessionSalt:     envInt("SESSION_BCRYPT_COST", 10),
		},
		Payment: PaymentConfig{
			DefaultGateway: strings.ToLower(strings.TrimSpace(envOr("PAYMENT_DEFAULT_GATEWAY", "midtrans"))),
			Midtrans: MidtransConfig{
				Environment:        midtransEnv,
				ServerKey:          os.Getenv("MIDTRANS_SERVER_KEY"),
				SignatureSecretKey: os.Getenv("MIDTRANS_SIGNATURE_SECRET_KEY"),
				NotificationURL:    strings.TrimSpace(os.Getenv("MIDTRANS_NOTIFICATION_URL")),
			},
		},
	}
	if cfg.IsProd() {
		if err := validateProductionSessionSecrets(cfg.Session); err != nil {
			return nil, err
		}
	}
	for _, origin := range strings.Split(os.Getenv("CORS_ALLOW_ORIGINS"), ",") {
		if origin = strings.TrimSpace(origin); origin != "" {
			cfg.CORSAllowOrigins = append(cfg.CORSAllowOrigins, origin)
		}
	}
	return cfg, nil
}

func validateProductionSessionSecrets(session SessionConfig) error {
	access := strings.TrimSpace(session.AccessSecret)
	refresh := strings.TrimSpace(session.RefreshSecret)
	if len(access) < 32 || len(refresh) < 32 {
		return fmt.Errorf("SESSION_ACCESS_SECRET dan SESSION_REFRESH_SECRET wajib minimal 32 karakter di production")
	}
	if isPlaceholderSecret(access) || isPlaceholderSecret(refresh) {
		return fmt.Errorf("SESSION_ACCESS_SECRET dan SESSION_REFRESH_SECRET tidak boleh memakai nilai default/placeholder")
	}
	if access == refresh {
		return fmt.Errorf("SESSION_ACCESS_SECRET dan SESSION_REFRESH_SECRET tidak boleh sama")
	}
	return nil
}

func isPlaceholderSecret(value string) bool {
	lower := strings.ToLower(value)
	return lower == "access-secret" ||
		lower == "refresh-secret" ||
		strings.Contains(lower, "change-me")
}

func loadPool(prefix string) (PoolConfig, error) {
	pool := PoolConfig{
		MaxOpenConns:    defaultPoolMaxOpen,
		MaxIdleConns:    defaultPoolMaxIdle,
		ConnMaxLifetime: defaultConnMaxLifetime,
	}
	if v := os.Getenv(prefix + "_MAX_OPEN_CONNS"); v != "" {
		n, err := strconv.Atoi(v)
		if err != nil {
			return PoolConfig{}, fmt.Errorf("invalid %s_MAX_OPEN_CONNS %q", prefix, v)
		}
		pool.MaxOpenConns = n
	}
	if v := os.Getenv(prefix + "_MAX_IDLE_CONNS"); v != "" {
		n, err := strconv.Atoi(v)
		if err != nil {
			return PoolConfig{}, fmt.Errorf("invalid %s_MAX_IDLE_CONNS %q", prefix, v)
		}
		pool.MaxIdleConns = n
	}
	if v := os.Getenv(prefix + "_CONN_MAX_LIFETIME"); v != "" {
		d, err := time.ParseDuration(v)
		if err != nil {
			return PoolConfig{}, fmt.Errorf("invalid %s_CONN_MAX_LIFETIME %q", prefix, v)
		}
		pool.ConnMaxLifetime = d
	}
	if pool.MaxOpenConns <= 0 {
		return PoolConfig{}, fmt.Errorf("%s_MAX_OPEN_CONNS must be greater than 0", prefix)
	}
	if pool.MaxIdleConns < 0 || pool.MaxIdleConns > pool.MaxOpenConns {
		return PoolConfig{}, fmt.Errorf("%s_MAX_IDLE_CONNS must be between 0 and %s_MAX_OPEN_CONNS", prefix, prefix)
	}
	if pool.ConnMaxLifetime <= 0 {
		return PoolConfig{}, fmt.Errorf("%s_CONN_MAX_LIFETIME must be greater than 0", prefix)
	}
	return pool, nil
}

func envOr(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func envDuration(key string, def time.Duration) time.Duration {
	if v := os.Getenv(key); v != "" {
		if d, err := time.ParseDuration(v); err == nil {
			return d
		}
	}

	return def
}

func envInt(key string, def int) int {
	if v := os.Getenv(key); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			return n
		}
	}

	return def
}
