package service

import (
	"context"
	"jaga-warung-go/internal/module/dashboard/domain"
	"time"
)

type DashboardService struct {
	repo domain.Repository
}

func NewService(repo domain.Repository) *DashboardService {
	return &DashboardService{repo: repo}
}

func (s *DashboardService) GetDashboard(ctx context.Context, userPhone string, from, to time.Time) (*domain.Dashboard, error) {
	return s.repo.GetDashboard(ctx, userPhone, from, to)
}
