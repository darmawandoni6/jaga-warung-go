package main

import (
	"context"
	"errors"
	"jaga-warung-go/internal/bootstrap"
	"jaga-warung-go/internal/config"
	"jaga-warung-go/internal/shared/database"
	"jaga-warung-go/internal/shared/logger"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	os.Exit(run())
}

func run() int {
	cfg, err := config.Load()

	if err != nil {
		slog.Error("load config", slog.Any("error", err))
		return 1
	}

	log := logger.NewLogger(cfg.IsProd())
	slog.SetDefault(log)

	db, err := database.Connect(cfg)
	if err != nil {
		log.Error("connect database", slog.Any("error", err))
		return 1
	}
	defer func() {
		if err := db.Close(); err != nil {
			log.Error("close database", slog.Any("error", err))
		}
	}()

	router := bootstrap.NewRouter(bootstrap.Dependencies{
		Config: cfg,
		Logger: log,
		DB:     db,
	})

	srv := &http.Server{
		Addr:              ":" + cfg.HTTPPort,
		Handler:           router,
		ReadHeaderTimeout: 5 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	errCh := make(chan error, 1)
	go func() {
		errCh <- srv.ListenAndServe()
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)

	select {
	case err := <-errCh:
		if err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Error("server error", slog.Any("error", err))
			return 1
		}
		return 0
	case sig := <-stop:
		log.Info("shutdown signal received", slog.String("signal", sig.String()))
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Error("graceful shutdown", slog.Any("error", err))
		return 1
	}
	log.Info("server stopped")
	return 0
}
