package web

import (
	"fmt"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

// ListPagedResponse is a generic paged response payload.
type ListPagedResponse struct {
	Content       interface{} `json:"content"`
	TotalElements int         `json:"totalElements"`
}

// NewResponse creates a generic paged response.
func NewResponse(items interface{}, totalElements int) ListPagedResponse {
	return ListPagedResponse{
		Content:       items,
		TotalElements: totalElements,
	}
}

func parsePageParams(ctx *gin.Context, maxPageSize int) (pageIndex, pageSize int, ok bool) {
	pageSizeStr := ctx.Query("pageSize")
	pageIndexStr := ctx.Query("pageIndex")

	if pageSizeStr == "" {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "missing param", "details": "pageSize is required"})
		return 0, 0, false
	}
	if pageIndexStr == "" {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "missing param", "details": "pageIndex is required"})
		return 0, 0, false
	}

	pageSizeInt, err := strconv.Atoi(pageSizeStr)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid param", "details": "pageSize must be an integer"})
		return 0, 0, false
	}
	pageIndexInt, err := strconv.Atoi(pageIndexStr)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid param", "details": "pageIndex must be an integer"})
		return 0, 0, false
	}

	if pageSizeInt <= 0 {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid param", "details": "pageSize must be greater than 0"})
		return 0, 0, false
	}
	if maxPageSize > 0 && pageSizeInt > maxPageSize {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid param", "details": fmt.Sprintf("pageSize cannot exceed %d", maxPageSize)})
		return 0, 0, false
	}
	if pageIndexInt < 1 {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid param", "details": "pageIndex must be greater than or equal to 1"})
		return 0, 0, false
	}

	return pageIndexInt, pageSizeInt, true
}

// PaginationParams holds both page-based and offset-based pagination values.
type PaginationParams struct {
	PageIndex int
	PageSize  int
	Limit     int
	Offset    int
}

// ParsePagination parses pageSize/pageIndex query parameters and returns
// both page-based and offset-based representations.
func ParsePagination(ctx *gin.Context, maxPageSize int) (PaginationParams, bool) {
	pageIndex, pageSize, ok := parsePageParams(ctx, maxPageSize)
	if !ok {
		return PaginationParams{}, false
	}
	return PaginationParams{
		PageIndex: pageIndex,
		PageSize:  pageSize,
		Limit:     pageSize,
		Offset:    (pageIndex - 1) * pageSize,
	}, true
}

// Deprecated: Use ParsePagination instead.
// ParsePageSizeAndIndex parses pageSize/pageIndex and returns SQL limit/offset.
func ParsePageSizeAndIndex(ctx *gin.Context, maxPageSize int) (limit, offset int, ok bool) {
	pageIndex, pageSize, ok := parsePageParams(ctx, maxPageSize)
	if !ok {
		return 0, 0, false
	}
	limit = pageSize
	offset = (pageIndex - 1) * pageSize
	return limit, offset, true
}

// Deprecated: Use ParsePagination instead.
// ParsePageIndexAndSize parses pageIndex/pageSize and returns page index/size.
func ParsePageIndexAndSize(ctx *gin.Context, maxPageSize int) (pageIndex, pageSize int, ok bool) {
	return parsePageParams(ctx, maxPageSize)
}
