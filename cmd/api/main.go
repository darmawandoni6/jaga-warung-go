package main

import (
	"context"
	"errors"
	"jaga-warung-go/internal/bootstrap"
	"jaga-warung-go/internal/config"
	"jaga-warung-go/internal/shared/database"
	applogger "jaga-warung-go/internal/shared/logger"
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
	slog.SetDefault(applogger.NewLogger())
	ctx := context.Background()

	cfg, err := config.Load()
	if err != nil {
		applogger.ErrorMsg(ctx, "load config", err)
		return 1
	}

	db, err := database.Connect(cfg)
	if err != nil {
		applogger.ErrorMsg(ctx, "connect database", err)
		return 1
	}
	defer func() {
		if err := db.Close(); err != nil {
			applogger.ErrorMsg(ctx, "close database", err)
		}
	}()

	router := bootstrap.NewRouter(bootstrap.Dependencies{
		Config: cfg,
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
			applogger.ErrorMsg(ctx, "server error", err)
			return 1
		}
		return 0
	case sig := <-stop:
		applogger.Info(ctx, "shutdown signal received", slog.String("signal", sig.String()))
	}

	shutdownCtx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		applogger.ErrorMsg(ctx, "graceful shutdown", err)
		return 1
	}
	applogger.Info(ctx, "server stopped")
	return 0
}
