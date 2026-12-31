package provider

import (
	"context"
	"errors"
	"time"
)

var (
	ErrGatewayNotFound      = errors.New("payment gateway tidak ditemukan")
	ErrGatewayNotConfigured = errors.New("payment gateway belum dikonfigurasi")
	ErrInvalidSignature     = errors.New("signature notifikasi tidak valid")
	ErrInvalidNotification  = errors.New("notifikasi gateway tidak valid")
)

type QRISChargeInput struct {
	OrderID       string
	Amount        int64
	CustomerName  string
	CustomerPhone string
}

type QRISChargeResult struct {
	TransactionID string
	Status        string
	QRString      string
	QRImageURL    string
	ExpiresAt     *time.Time
}

type GatewayStatus struct {
	OrderID           string
	TransactionID     string
	PaymentType       string
	TransactionStatus string
	GrossAmount       string
}

type Notification struct {
	OrderID           string
	StatusCode        string
	GrossAmount       string
	TransactionStatus string
	PaymentType       string
	SignatureKey      string
}

type PaymentGateway interface {
	Name() string
	CreateQRIS(ctx context.Context, input QRISChargeInput) (*QRISChargeResult, error)
	Cancel(ctx context.Context, gatewayOrderID string) error
	GetStatus(ctx context.Context, gatewayOrderID string) (*GatewayStatus, error)
	VerifyNotification(payload []byte) (*Notification, error)
}

type Registry interface {
	Get(name string) (PaymentGateway, error)
	Default() (PaymentGateway, error)
}

type registry struct {
	defaultName string
	gateways    map[string]PaymentGateway
}

func NewRegistry(defaultName string, gateways ...PaymentGateway) Registry {
	items := make(map[string]PaymentGateway, len(gateways))
	for _, gateway := range gateways {
		if gateway == nil || gateway.Name() == "" {
			continue
		}
		items[gateway.Name()] = gateway
	}

	return &registry{
		defaultName: defaultName,
		gateways:    items,
	}
}

func (r *registry) Get(name string) (PaymentGateway, error) {
	gateway, ok := r.gateways[name]
	if !ok {
		return nil, ErrGatewayNotFound
	}
	return gateway, nil
}

func (r *registry) Default() (PaymentGateway, error) {
	return r.Get(r.defaultName)
}
