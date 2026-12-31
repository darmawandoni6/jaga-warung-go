package service

import (
	"context"
	"jaga-warung-go/internal/module/debt/domain"
	debtDTO "jaga-warung-go/internal/module/debt/dto/debt"
	"jaga-warung-go/internal/shared/apperr"
	"time"

	"github.com/google/uuid"
)

type DebtService struct {
	debtRepo    domain.DebtRepository
	paymentRepo domain.DebtPaymentRepository
}

func NewDebtService(debtRepo domain.DebtRepository, paymentRepo domain.DebtPaymentRepository) *DebtService {
	return &DebtService{
		debtRepo:    debtRepo,
		paymentRepo: paymentRepo,
	}
}

func (s *DebtService) CreateDebt(ctx context.Context, userPhone string, req *debtDTO.CreateRequest) (*domain.Debt, error) {
	if req.Amount <= 0 {
		return nil, domain.ErrDebtInvalidAmount
	}
	dueDate, err := time.Parse("2006-01-02", req.DueDate)
	if err != nil {
		return nil, apperr.New(apperr.CodeInvalidInput, "tanggal target lunas tidak valid")
	}

	debt := &domain.Debt{
		UserPhone:       userPhone,
		CustomerName:    req.CustomerName,
		CustomerPhone:   req.CustomerPhone,
		Amount:          req.Amount,
		RemainingAmount: req.Amount,
		DueDate:         dueDate,
		Reason:          req.Reason,
		Status:          domain.DebtStatusActive,
	}
	if err := s.debtRepo.Create(ctx, debt); err != nil {
		return nil, err
	}

	return debt, nil
}

func (s *DebtService) ListDebts(ctx context.Context, userPhone string, req *debtDTO.ListRequest) (debtDTO.ListResponse, error) {
	filter := domain.DebtFilter{
		UserPhone: userPhone,
		Page:      req.Page,
		PerPage:   req.PerPage,
	}
	if req.Status != nil {
		status := domain.DebtStatus(*req.Status)
		filter.Status = &status
	}
	if req.Search != nil {
		filter.Search = *req.Search
	}

	debts, total, err := s.debtRepo.FindAll(ctx, filter)
	if err != nil {
		return debtDTO.ListResponse{}, err
	}

	return debtDTO.ToListResponse(debts, total, req.Page, req.PerPage), nil
}

func (s *DebtService) GetDebt(ctx context.Context, userPhone string, id uuid.UUID) (*domain.Debt, error) {
	debt, err := s.debtRepo.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}
	if debt.UserPhone != userPhone {
		return nil, domain.ErrDebtNotFound
	}

	payments, err := s.paymentRepo.FindByDebtID(ctx, debt.ID)
	if err != nil {
		return nil, err
	}
	debt.Payments = payments

	return debt, nil
}
