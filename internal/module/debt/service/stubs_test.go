package service

import (
	"context"
	"time"

	"jaga-warung-go/internal/module/debt/domain"
	gatewayProvider "jaga-warung-go/internal/module/payment-gateway/provider"

	"github.com/google/uuid"
)

type stubDebtRepo struct {
	created          *domain.Debt
	debt             *domain.Debt
	findErr          error
	updateCalled     bool
	updatedRemaining float64
	updatedStatus    domain.DebtStatus
	updatedPaidAt    *time.Time
}

func (r *stubDebtRepo) Create(_ context.Context, debt *domain.Debt) error {
	r.created = debt
	return nil
}

func (r *stubDebtRepo) FindByID(context.Context, uuid.UUID) (*domain.Debt, error) {
	if r.findErr != nil {
		return nil, r.findErr
	}
	if r.debt == nil {
		return nil, domain.ErrDebtNotFound
	}
	return r.debt, nil
}

func (r *stubDebtRepo) FindByIDForUpdate(ctx context.Context, id uuid.UUID) (*domain.Debt, error) {
	return r.FindByID(ctx, id)
}

func (r *stubDebtRepo) FindAll(context.Context, domain.DebtFilter) ([]domain.Debt, int64, error) {
	return nil, 0, nil
}

func (r *stubDebtRepo) UpdatePaymentState(_ context.Context, _ uuid.UUID, remaining float64, status domain.DebtStatus, paidAt *time.Time) error {
	r.updateCalled = true
	r.updatedRemaining = remaining
	r.updatedStatus = status
	r.updatedPaidAt = paidAt
	return nil
}

type stubDebtPaymentRepo struct {
	created   *domain.DebtPayment
	payment   *domain.DebtPayment
	findErr   error
	called    bool
	payments  []domain.DebtPayment
	updated   domain.DebtPaymentStatus
	updateErr error
}

func (r *stubDebtPaymentRepo) Create(_ context.Context, payment *domain.DebtPayment) error {
	r.created = payment
	return nil
}

func (r *stubDebtPaymentRepo) FindByID(context.Context, uuid.UUID) (*domain.DebtPayment, error) {
	r.called = true
	if r.findErr != nil {
		return nil, r.findErr
	}
	if r.payment == nil {
		return nil, domain.ErrDebtPaymentNotFound
	}
	return r.payment, nil
}

func (r *stubDebtPaymentRepo) FindByIDForUpdate(ctx context.Context, id uuid.UUID) (*domain.DebtPayment, error) {
	return r.FindByID(ctx, id)
}

func (r *stubDebtPaymentRepo) FindByDebtID(context.Context, uuid.UUID) ([]domain.DebtPayment, error) {
	return r.payments, nil
}

func (r *stubDebtPaymentRepo) UpdateStatus(_ context.Context, _ uuid.UUID, status domain.DebtPaymentStatus, _ *time.Time, _ *string) error {
	r.updated = status
	return r.updateErr
}

func (r *stubDebtPaymentRepo) UpdateGatewayCharge(context.Context, uuid.UUID, domain.DebtPaymentGatewayCharge) error {
	return nil
}

func (r *stubDebtPaymentRepo) UpdateGatewayStatus(context.Context, uuid.UUID, string) error {
	return nil
}

type stubDebtGateway struct {
	notification *gatewayProvider.Notification
	verifyErr    error
}

func (g stubDebtGateway) Name() string { return "midtrans" }

func (g stubDebtGateway) CreateQRIS(context.Context, gatewayProvider.QRISChargeInput) (*gatewayProvider.QRISChargeResult, error) {
	return nil, nil
}

func (g stubDebtGateway) Cancel(context.Context, string) error { return nil }

func (g stubDebtGateway) GetStatus(context.Context, string) (*gatewayProvider.GatewayStatus, error) {
	return nil, nil
}

func (g stubDebtGateway) VerifyNotification([]byte) (*gatewayProvider.Notification, error) {
	return g.notification, g.verifyErr
}
