package paymentgateway

import (
	"jaga-warung-go/internal/config"
	"jaga-warung-go/internal/module/payment-gateway/midtrans"
	"jaga-warung-go/internal/module/payment-gateway/provider"
)

type Module struct {
	Registry provider.Registry
}

func NewModule(cfg config.PaymentConfig) *Module {
	adapter := midtrans.New(
		cfg.Midtrans.Environment,
		cfg.Midtrans.ServerKey,
		cfg.Midtrans.SignatureSecretKey,
		cfg.Midtrans.NotificationURL,
	)

	return &Module{
		Registry: provider.NewRegistry(cfg.DefaultGateway, adapter),
	}
}
