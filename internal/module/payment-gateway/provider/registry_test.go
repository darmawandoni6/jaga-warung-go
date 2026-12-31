package provider

import (
	"context"
	"errors"
	"testing"
)

type stubGateway struct {
	name string
}

func (g stubGateway) Name() string { return g.name }
func (stubGateway) CreateQRIS(context.Context, QRISChargeInput) (*QRISChargeResult, error) {
	return nil, nil
}
func (stubGateway) Cancel(context.Context, string) error                      { return nil }
func (stubGateway) GetStatus(context.Context, string) (*GatewayStatus, error) { return nil, nil }
func (stubGateway) VerifyNotification([]byte) (*Notification, error)          { return nil, nil }

func TestRegistryGetAndDefault(t *testing.T) {
	registry := NewRegistry("midtrans", stubGateway{name: "midtrans"})

	gateway, err := registry.Default()
	if err != nil || gateway.Name() != "midtrans" {
		t.Fatalf("Default() = %v, %v", gateway, err)
	}
	if _, err := registry.Get("xendit"); !errors.Is(err, ErrGatewayNotFound) {
		t.Fatalf("Get(unknown) error = %v, want ErrGatewayNotFound", err)
	}

	missingDefault := NewRegistry("xendit", stubGateway{name: "midtrans"})
	if _, err := missingDefault.Default(); !errors.Is(err, ErrGatewayNotFound) {
		t.Fatalf("Default() error = %v, want ErrGatewayNotFound", err)
	}
}
