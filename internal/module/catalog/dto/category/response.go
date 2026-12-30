package category

import (
	"jaga-warung-go/internal/module/catalog/domain"
	"time"

	"github.com/google/uuid"
)

type Response struct {
	ID        uuid.UUID `json:"id"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type ListResponse struct {
	List  []Response `json:"list"`
	Total int64      `json:"total"`
}

func ToResponse(category *domain.Category) Response {
	return Response{
		ID:        category.ID,
		Name:      category.Name,
		CreatedAt: category.CreatedAt,
		UpdatedAt: category.UpdatedAt,
	}
}

func ToListResponse(categories []domain.Category) ListResponse {
	list := make([]Response, len(categories))
	for i, category := range categories {
		list[i] = ToResponse(&category)
	}
	return ListResponse{
		List:  list,
		Total: int64(len(categories)),
	}
}
