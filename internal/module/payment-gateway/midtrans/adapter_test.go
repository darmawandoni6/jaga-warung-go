package midtrans

import (
	"context"
	"crypto/sha512"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"strings"
	"testing"
	"time"

	gatewayProvider "jaga-warung-go/internal/module/payment-gateway/provider"

	sdk "github.com/midtrans/midtrans-go"
	"github.com/midtrans/midtrans-go/coreapi"
)

type fakeHTTPClient struct {
	charge coreapi.ChargeResponse
	status coreapi.TransactionStatusResponse
	cancel coreapi.CancelResponse
	err    *sdk.Error

	lastMethod  string
	lastURL     string
	lastAPIKey  *string
	lastOptions *sdk.ConfigOptions
	lastBody    []byte
}

func (f *fakeHTTPClient) Call(method string, url string, apiKey *string, options *sdk.ConfigOptions, body io.Reader, result interface{}) *sdk.Error {
	f.lastMethod = method
	f.lastURL = url
	f.lastAPIKey = apiKey
	f.lastOptions = options
	f.lastBody = nil
	if body != nil {
		f.lastBody, _ = io.ReadAll(body)
	}
	if f.err != nil {
		return f.err
	}
	switch {
	case strings.HasSuffix(url, "/v2/charge"):
		*result.(*coreapi.ChargeResponse) = f.charge
	case strings.HasSuffix(url, "/status"):
		*result.(*coreapi.TransactionStatusResponse) = f.status
	case strings.HasSuffix(url, "/cancel"):
		*result.(*coreapi.CancelResponse) = f.cancel
	}
	return nil
}

func TestCreateQRISBuildsRequestAndMapsResult(t *testing.T) {
	fake := &fakeHTTPClient{
		charge: coreapi.ChargeResponse{
			TransactionID:     "trx-1",
			TransactionStatus: "pending",
			QRString:          "000201QR",
			ExpiryTime:        "2026-12-31 12:00:00",
			Actions: []coreapi.Action{
				{Name: "generate-qr-code", URL: "https://img/fallback.png"},
				{Name: "generate-qr-code-v2", URL: "https://img/v2.png"},
			},
		},
	}
	notificationURL := "https://example.test/api/v1/webhooks/payments/midtrans"
	adapter := New("sandbox", "server-key", "signature-secret", notificationURL)
	adapter.client.HttpClient = fake

	result, err := adapter.CreateQRIS(context.Background(), gatewayProvider.QRISChargeInput{
		OrderID:       "00000000-0000-0000-0000-000000000001",
		Amount:        15000,
		CustomerName:  "Budi",
		CustomerPhone: "08123456789",
	})
	if err != nil {
		t.Fatalf("CreateQRIS() error = %v", err)
	}
	if fake.lastMethod != "POST" || !strings.HasSuffix(fake.lastURL, "/v2/charge") {
		t.Fatalf("request = %s %s, want POST .../v2/charge", fake.lastMethod, fake.lastURL)
	}
	if fake.lastAPIKey == nil || *fake.lastAPIKey != "server-key" {
		t.Fatalf("api key = %v, want server-key", fake.lastAPIKey)
	}
	if fake.lastOptions == nil || fake.lastOptions.PaymentOverrideNotification == nil || *fake.lastOptions.PaymentOverrideNotification != notificationURL {
		t.Fatalf("override notification = %+v, want %q", fake.lastOptions, notificationURL)
	}

	var payload map[string]any
	if err := json.Unmarshal(fake.lastBody, &payload); err != nil {
		t.Fatalf("unmarshal request: %v", err)
	}
	if payload["payment_type"] != "qris" {
		t.Fatalf("payment_type = %v, want qris", payload["payment_type"])
	}
	details, _ := payload["transaction_details"].(map[string]any)
	if details["order_id"] != "00000000-0000-0000-0000-000000000001" {
		t.Fatalf("order_id = %v", details["order_id"])
	}
	if details["gross_amount"] != float64(15000) {
		t.Fatalf("gross_amount = %v, want 15000", details["gross_amount"])
	}
	customer, _ := payload["customer_details"].(map[string]any)
	if customer["first_name"] != "Budi" || customer["phone"] != "08123456789" {
		t.Fatalf("customer_details = %v", customer)
	}

	if result.TransactionID != "trx-1" || result.QRString != "000201QR" || result.QRImageURL != "https://img/v2.png" {
		t.Fatalf("result = %+v", result)
	}
	wantExpiry := time.Date(2026, 12, 31, 5, 0, 0, 0, time.UTC)
	if result.ExpiresAt == nil || !result.ExpiresAt.Equal(wantExpiry) {
		t.Fatalf("expires_at = %v, want %v", result.ExpiresAt, wantExpiry)
	}
}

func TestGetStatusAndCancelUseExpectedEndpoints(t *testing.T) {
	fake := &fakeHTTPClient{
		status: coreapi.TransactionStatusResponse{
			OrderID:           "pay-1",
			TransactionID:     "trx-1",
			PaymentType:       "qris",
			TransactionStatus: "settlement",
			GrossAmount:       "15000.00",
		},
	}
	adapter := New("production", "server-key", "signature-secret", "")
	adapter.client.HttpClient = fake

	status, err := adapter.GetStatus(context.Background(), "pay-1")
	if err != nil {
		t.Fatalf("GetStatus() error = %v", err)
	}
	if fake.lastMethod != "GET" || !strings.HasSuffix(fake.lastURL, "/v2/pay-1/status") {
		t.Fatalf("status request = %s %s", fake.lastMethod, fake.lastURL)
	}
	if status.TransactionStatus != "settlement" || status.GrossAmount != "15000.00" || status.PaymentType != "qris" {
		t.Fatalf("status = %+v", status)
	}

	if err := adapter.Cancel(context.Background(), "pay-1"); err != nil {
		t.Fatalf("Cancel() error = %v", err)
	}
	if fake.lastMethod != "POST" || !strings.HasSuffix(fake.lastURL, "/v2/pay-1/cancel") {
		t.Fatalf("cancel request = %s %s", fake.lastMethod, fake.lastURL)
	}
}

func TestVerifyNotificationSignature(t *testing.T) {
	const secret = "signature-secret"
	payload := []byte(`{
		"order_id": "pay-1",
		"status_code": "200",
		"gross_amount": "15000.00",
		"transaction_status": "settlement",
		"payment_type": "qris",
		"signature_key": "` + signature(secret, "pay-1", "200", "15000.00") + `"
	}`)

	adapter := New("sandbox", "server-key", secret, "")
	notification, err := adapter.VerifyNotification(payload)
	if err != nil {
		t.Fatalf("VerifyNotification() error = %v", err)
	}
	if notification.OrderID != "pay-1" || notification.GrossAmount != "15000.00" {
		t.Fatalf("notification = %+v", notification)
	}

	tampered := []byte(strings.Replace(string(payload), "15000.00", "999.00", 1))
	if _, err := adapter.VerifyNotification(tampered); !errors.Is(err, gatewayProvider.ErrInvalidSignature) {
		t.Fatalf("tampered error = %v, want ErrInvalidSignature", err)
	}
	if _, err := adapter.VerifyNotification([]byte(`{"order_id":"pay-1"}`)); !errors.Is(err, gatewayProvider.ErrInvalidNotification) {
		t.Fatalf("missing fields error = %v, want ErrInvalidNotification", err)
	}

	unconfigured := New("sandbox", "server-key", "", "")
	if _, err := unconfigured.VerifyNotification(payload); !errors.Is(err, gatewayProvider.ErrGatewayNotConfigured) {
		t.Fatalf("empty secret error = %v, want ErrGatewayNotConfigured", err)
	}
}

func signature(secret, orderID, statusCode, grossAmount string) string {
	hash := sha512.Sum512([]byte(orderID + statusCode + grossAmount + secret))
	return hex.EncodeToString(hash[:])
}
