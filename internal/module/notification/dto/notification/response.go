package notification

import (
	"jaga-warung-go/internal/module/notification/domain"

	"github.com/google/uuid"
)

type Item struct {
	Type        string    `json:"type"`
	Severity    string    `json:"severity"`
	Title       string    `json:"title"`
	Message     string    `json:"message"`
	ReferenceID uuid.UUID `json:"reference_id"`
}

type ListResponse struct {
	List  []Item `json:"list"`
	Total int    `json:"total"`
}

func ToListResponse(items []domain.Notification) ListResponse {
	list := make([]Item, len(items))
	for i, item := range items {
		list[i] = Item{
			Type:        string(item.Type),
			Severity:    string(item.Severity),
			Title:       item.Title,
			Message:     item.Message,
			ReferenceID: item.ReferenceID,
		}
	}
	return ListResponse{
		List:  list,
		Total: len(list),
	}
}
