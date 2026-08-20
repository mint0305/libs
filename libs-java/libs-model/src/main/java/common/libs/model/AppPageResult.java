package common.libs.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.stream.Collectors;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AppPageResult<T> {

    private Long totalElements;
    private List<T> content;

    public static <T> AppPageResult<T> of(long totalElements, List<T> content) {
        return AppPageResult.<T>builder()
            .totalElements(totalElements)
            .content(content)
            .build();
    }

    public <C> AppPageResult<C> map(Function<T, C> func) {
        List<C> mapped = this.content.stream().map(func).collect(Collectors.toList());
        return AppPageResult.<C>builder()
            .content(mapped)
            .totalElements(totalElements)
            .build();
    }

    public AppPageResult<T> handle(Consumer<List<T>> consumer) {
        consumer.accept(this.content);
        return this;
    }

    public static <C> AppPageResult<C> empty() {
        return AppPageResult.of(0L, new ArrayList<>());
    }

    public AppPageResult<T> wrapContent(Consumer<List<T>> consumer) {
        consumer.accept(content);
        return this;
    }

    public boolean hasContent() {
        return content != null && !content.isEmpty();
    }

    public int getContentSize() {
        return content != null ? content.size() : 0;
    }

    public boolean isEmpty() {
        return totalElements == null || totalElements == 0L;
    }

    public static <T> AppPageResult<T> ofSingle(T element) {
        return AppPageResult.<T>builder()
            .totalElements(1L)
            .content(List.of(element))
            .build();
    }

    public static <T> AppPageResult<T> ofList(List<T> elements) {
        return AppPageResult.<T>builder()
            .totalElements((long) elements.size())
            .content(elements)
            .build();
    }

    public PageResult<T> toPageResult() {
        return PageResult.of(
            content != null ? content : List.of(),
            totalElements != null ? totalElements : 0L
        );
    }
}
