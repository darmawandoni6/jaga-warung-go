package httpx

import (
	"errors"
	"jaga-warung-go/internal/shared/apperr"
	"log/slog"
	"net/http"

	"github.com/gin-gonic/gin"
)

type successResponse struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
	Data    any    `json:"data,omitempty"`
}

type errorDetail struct {
	Code apperr.Code `json:"code"`
}

type errorResponse struct {
	Success bool        `json:"success"`
	Message string      `json:"message"`
	Error   errorDetail `json:"error"`
}

var statusByCode = map[apperr.Code]int{
	apperr.CodeNotFound:      http.StatusNotFound,
	apperr.CodeAlreadyExists: http.StatusConflict,
	apperr.CodeInvalidInput:  http.StatusBadRequest,
	apperr.CodeUnauthorized:  http.StatusUnauthorized,
	apperr.CodeForbidden:     http.StatusForbidden,
	apperr.CodeInternal:      http.StatusInternalServerError,
}

func OK(c *gin.Context, data any) {
	success(c, http.StatusOK, data)
}

func Created(c *gin.Context, data any) {
	success(c, http.StatusCreated, data)
}

func Accepted(c *gin.Context, data any) {
	success(c, http.StatusAccepted, data)
}

func success(c *gin.Context, status int, data any) {
	c.JSON(status, successResponse{
		Success: true,
		Message: "Success",
		Data:    data,
	})
}

func Error(c *gin.Context, err error) {
	var appErr *apperr.Error
	if !errors.As(err, &appErr) {
		slog.ErrorContext(c.Request.Context(), "unhandled error", slog.Any("error", err))
		c.JSON(http.StatusInternalServerError, errorResponse{
			Success: false,
			Message: "internal server error",
			Error:   errorDetail{Code: apperr.CodeInternal},
		})
		return
	}

	status, ok := statusByCode[appErr.Code]
	if !ok {
		status = http.StatusInternalServerError
	}
	if status >= http.StatusInternalServerError {
		slog.ErrorContext(c.Request.Context(), "request failed", slog.Any("error", appErr))
	}
	c.JSON(status, errorResponse{
		Success: false,
		Message: appErr.Message,
		Error:   errorDetail{Code: appErr.Code},
	})
}
