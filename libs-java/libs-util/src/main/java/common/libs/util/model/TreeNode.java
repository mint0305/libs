package common.libs.util.model;

import com.google.common.collect.Lists;
import org.apache.commons.collections4.CollectionUtils;

import java.util.List;
import java.util.function.Consumer;
import java.util.stream.Collectors;

public interface TreeNode<T extends TreeNode<T>> {

    String nodeCode();

    void nodeCode(String nodeId);

    String parentNodeCode();

    List<T> children();

    void children(List<T> list);

    default void forEach(UnaryConsumer<T> operator) {
        if (CollectionUtils.isEmpty(children())) {
            return;
        }
        children().forEach(v -> {
            operator.consume((T) this, v);
            v.forEach(operator);
        });
    }

    default void forEach(Consumer<T> operator) {
        operator.accept((T) this);
        if (CollectionUtils.isEmpty(children())) {
            return;
        }
        children().forEach(v -> v.forEach(operator));
    }

    default List<T> toList() {
        return toList(Lists.newArrayList((T) this), children());
    }

    default List<T> toList(List<T> parent, List<T> children) {
        if (CollectionUtils.isEmpty(children)) {
            return parent;
        }
        children.forEach(v -> {
            if (CollectionUtils.isEmpty(v.children())) {
                v.children(Lists.newArrayList());
            }
        });
        List<T> newChildren = children.stream()
                .flatMap(v -> v.children().stream())
                .collect(Collectors.toList());
        parent.addAll(children);
        return toList(parent, newChildren);
    }

}
