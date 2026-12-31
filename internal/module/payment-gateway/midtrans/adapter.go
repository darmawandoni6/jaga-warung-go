package midtrans

import (
	"context"
	"crypto/sha512"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	gatewayProvider "jaga-warung-go/internal/module/payment-gateway/provider"

	"github.com/midtrans/midtrans-go"
	"github.com/midtrans/midtrans-go/coreapi"
)

const GatewayName = "midtrans"

type Adapter struct {
	client          coreapi.Client
	signatureSecret string
	serverKey       string
}

type notificationPayload struct {
	OrderID           string `json:"order_id"`
	StatusCode        string `json:"status_code"`
	GrossAmount       string `json:"gross_amount"`
	TransactionStatus string `json:"transaction_status"`
	PaymentType       string `json:"payment_type"`
	SignatureKey      string `json:"signature_key"`
}

func New(environment, serverKey, signatureSecret, notificationURL string) *Adapter {
	env := midtrans.Sandbox
	if strings.EqualFold(environment, "production") {
		env = midtrans.Production
	}

	client := coreapi.Client{}
	client.New(serverKey, env)
	if notificationURL != "" {
		client.Options.SetPaymentOverrideNotification(notificationURL)
	}
	// SDK default sandbox logger dumps Authorization header at debug level.
	client.HttpClient = &midtrans.HttpClientImplementation{
		HttpClient: &http.Client{Timeout: 30 * time.Second},
		Logger:     midtrans.GetDefaultLogger(midtrans.Production),
	}

	return &Adapter{
		client:          client,
		signatureSecret: signatureSecret,
		serverKey:       serverKey,
	}
}

func (a *Adapter) Name() string {
	return GatewayName
}

func (a *Adapter) CreateQRIS(ctx context.Context, input gatewayProvider.QRISChargeInput) (*gatewayProvider.QRISChargeResult, error) {
	if a.serverKey == "" {
		return nil, gatewayProvider.ErrGatewayNotConfigured
	}

	req := &coreapi.ChargeReq{
		PaymentType: coreapi.PaymentTypeQris,
		TransactionDetails: midtrans.TransactionDetails{
			OrderID:  input.OrderID,
			GrossAmt: input.Amount,
		},
	}
	if input.CustomerName != "" || input.CustomerPhone != "" {
		req.CustomerDetails = &midtrans.CustomerDetails{
			FName: input.CustomerName,
			Phone: input.CustomerPhone,
		}
	}

	// ponytail: SDK ignores ctx (req.WithContext result dropped); fix upstream or use custom HTTP if cancellation matters.
	_ = ctx
	resp, err := a.client.ChargeTransaction(req)
	if err != nil {
		return nil, fmt.Errorf("midtrans charge qris: %w", err)
	}
	if resp == nil {
		return nil, fmt.Errorf("midtrans charge qris: empty response")
	}
	if resp.QRString == "" && resp.TransactionID == "" {
		return nil, fmt.Errorf("midtrans charge qris: response tanpa transaksi")
	}

	return &gatewayProvider.QRISChargeResult{
		TransactionID: resp.TransactionID,
		Status:        resp.TransactionStatus,
		QRString:      resp.QRString,
		QRImageURL:    qrImageURL(resp.Actions),
		ExpiresAt:     parseTime(resp.ExpiryTime),
	}, nil
}

func (a *Adapter) Cancel(ctx context.Context, gatewayOrderID string) error {
	if a.serverKey == "" {
		return gatewayProvider.ErrGatewayNotConfigured
	}

	// ponytail: SDK ignores ctx; see CreateQRIS.
	_ = ctx
	if _, err := a.client.CancelTransaction(gatewayOrderID); err != nil {
		return fmt.Errorf("midtrans cancel: %w", err)
	}
	return nil
}

func (a *Adapter) GetStatus(ctx context.Context, gatewayOrderID string) (*gatewayProvider.GatewayStatus, error) {
	if a.serverKey == "" {
		return nil, gatewayProvider.ErrGatewayNotConfigured
	}

	// ponytail: SDK ignores ctx; see CreateQRIS.
	_ = ctx
	resp, err := a.client.CheckTransaction(gatewayOrderID)
	if err != nil {
		return nil, fmt.Errorf("midtrans status: %w", err)
	}
	if resp == nil {
		return nil, fmt.Errorf("midtrans status: empty response")
	}

	return &gatewayProvider.GatewayStatus{
		OrderID:           resp.OrderID,
		TransactionID:     resp.TransactionID,
		PaymentType:       resp.PaymentType,
		TransactionStatus: resp.TransactionStatus,
		GrossAmount:       resp.GrossAmount,
	}, nil
}

func (a *Adapter) VerifyNotification(payload []byte) (*gatewayProvider.Notification, error) {
	if a.signatureSecret == "" {
		return nil, gatewayProvider.ErrGatewayNotConfigured
	}

	var data notificationPayload
	if err := json.Unmarshal(payload, &data); err != nil {
		return nil, fmt.Errorf("%w: %v", gatewayProvider.ErrInvalidNotification, err)
	}
	if data.OrderID == "" || data.StatusCode == "" || data.GrossAmount == "" || data.SignatureKey == "" {
		return nil, fmt.Errorf("%w: field wajib kosong", gatewayProvider.ErrInvalidNotification)
	}

	hash := sha512.Sum512([]byte(data.OrderID + data.StatusCode + data.GrossAmount + a.signatureSecret))
	expected := hex.EncodeToString(hash[:])
	actual := strings.ToLower(strings.TrimSpace(data.SignatureKey))
	if subtle.ConstantTimeCompare([]byte(expected), []byte(actual)) != 1 {
		return nil, gatewayProvider.ErrInvalidSignature
	}

	return &gatewayProvider.Notification{
		OrderID:           data.OrderID,
		StatusCode:        data.StatusCode,
		GrossAmount:       data.GrossAmount,
		TransactionStatus: data.TransactionStatus,
		PaymentType:       data.PaymentType,
		SignatureKey:      data.SignatureKey,
	}, nil
}

func qrImageURL(actions []coreapi.Action) string {
	var fallback string
	for _, action := range actions {
		if action.Name == "generate-qr-code-v2" {
			return action.URL
		}
		if action.Name == "generate-qr-code" && fallback == "" {
			fallback = action.URL
		}
	}
	return fallback
}

func parseTime(value string) *time.Time {
	if strings.TrimSpace(value) == "" {
		return nil
	}

	jakarta := time.FixedZone("WIB", 7*60*60)
	layouts := []string{
		"2006-01-02 15:04:05",
		time.RFC3339,
		"2006-01-02T15:04:05",
	}
	for _, layout := range layouts {
		var parsed time.Time
		var err error
		if strings.Contains(layout, "Z07:00") {
			parsed, err = time.Parse(layout, value)
		} else {
			parsed, err = time.ParseInLocation(layout, value, jakarta)
		}
		if err == nil {
			utc := parsed.UTC()
			return &utc
		}
	}
	return nil
}
