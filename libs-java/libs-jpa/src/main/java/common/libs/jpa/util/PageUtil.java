package common.libs.jpa.util;

import common.libs.jpa.exception.JpaInvalidParamException;
import common.libs.model.AppPageResult;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

import java.util.Comparator;
import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class PageUtil {

    public static int startIndex(int pageIndex, int pageSize) {
        return (pageIndex - 1) * pageSize;
    }

    public static int endIndex(int pageIndex, int pageSize, long total) {
        return Math.min((pageIndex - 1) * pageSize + pageSize, (int) total);
    }

    public static void checkPageParam(Integer pageIndex, Integer pageSize) {
        validatePageParams(pageIndex, pageSize);
    }

    public static <T> AppPageResult<T> fromList(List<T> list, int pageSize, int pageIndex) {
        Comparator comparing = Comparator.comparing(Function.identity());
        return fromList(list, comparing, pageSize, pageIndex);
    }

    public static <T> AppPageResult<T> fromList(List<T> list, Comparator<T> comparator, int pageSize, int pageIndex) {
        if (list == null || list.isEmpty()) {
            return AppPageResult.of(0L, List.of());
        }
        validatePageParams(pageIndex, pageSize);

        List<T> sorted = list.stream().sorted(comparator).collect(Collectors.toList());
        int start = pageSize * (pageIndex - 1);
        if (start >= sorted.size()) {
            return AppPageResult.of((long) sorted.size(), List.of());
        }

        int end = Math.min(start + pageSize, sorted.size());
        return AppPageResult.of((long) sorted.size(), sorted.subList(start, end));
    }

    public static void validatePageParams(Integer pageIndex, Integer pageSize) {
        if (pageIndex == null) {
            throw new JpaInvalidParamException("pageIndex must not be null");
        }
        if (pageIndex < 1) {
            throw new JpaInvalidParamException("pageIndex must be >= 1");
        }
        if (pageSize == null) {
            throw new JpaInvalidParamException("pageSize must not be null");
        }
        if (pageSize < 1) {
            throw new JpaInvalidParamException("pageSize must be >= 1");
        }
    }

    public static int calculateTotalPages(long totalElements, int pageSize) {
        if (pageSize <= 0) {
            throw new JpaInvalidParamException("pageSize must be > 0");
        }
        return (int) Math.ceil((double) totalElements / pageSize);
    }

    public static boolean isValidPage(int pageIndex, long totalElements, int pageSize) {
        if (pageIndex < 1) {
            return false;
        }
        int totalPages = calculateTotalPages(totalElements, pageSize);
        return pageIndex <= totalPages;
    }

    public static <T> AppPageResult<T> createPageResult(List<T> content, long totalElements, int pageIndex, int pageSize) {
        validatePageParams(pageIndex, pageSize);
        return AppPageResult.<T>builder()
                .content(content)
                .totalElements(totalElements)
                .build();
    }
}
