package common.libs.util.model;

import com.google.common.collect.Lists;
import common.libs.util.CollectionUtil;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.apache.commons.collections4.CollectionUtils;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class TreeUtil {

    public static <T extends TreeNode<T>> T from(Collection<T> collection) {
        if (CollectionUtils.isEmpty(collection)) {
            throw new IllegalArgumentException("数据集合不能为空");
        }
        List<T> roots = toForest(collection);

        if (roots.isEmpty()) {
            throw new RuntimeException("无此数据");
        } else if (roots.size() > 1) {
            throw new RuntimeException("树形数据错误，存在多个根节点");
        }

        return roots.get(0);
    }

    public static <T extends TreeNode<T>, V extends Comparable<V>> List<T> toForest(Collection<T> collection, Function<T, V> sorter) {
        if (CollectionUtils.isEmpty(collection)) {
            return Lists.newArrayList();
        }
        // Get the forest first (this handles tree construction)
        List<T> forest = toForest(collection);

        // If no sorter is provided, return the forest as-is
        if (sorter == null) {
            return forest;
        }

        // Sort the forest using the provided sorter
        forest.sort((a, b) -> {
            V aVal = sorter.apply(a);
            V bVal = sorter.apply(b);
            if (aVal == null && bVal == null) {
                return 0;
            }
            if (aVal == null) {
                return 1;
            }
            if (bVal == null) {
                return -1;
            }
            return aVal.compareTo(bVal);
        });

        // Sort all nodes recursively
        forest.forEach(node -> sortNodeRecursive(node, sorter));

        return forest;
    }

    private static <T extends TreeNode<T>, V extends Comparable<V>> void sortNodeRecursive(T node, Function<T, V> sorter) {
        if (node.children() == null || node.children().isEmpty()) {
            return;
        }

        // Sort children
        node.children().sort((a, b) -> {
            V aVal = sorter.apply(a);
            V bVal = sorter.apply(b);
            if (aVal == null && bVal == null) {
                return 0;
            }
            if (aVal == null) {
                return 1;
            }
            if (bVal == null) {
                return -1;
            }
            return aVal.compareTo(bVal);
        });

        // Recursively sort each child
        node.children().forEach(child -> sortNodeRecursive(child, sorter));
    }

    public static <T extends TreeNode<T>> List<T> toForest(Collection<T> collection) {
        if (CollectionUtils.isEmpty(collection)) {
            return Lists.newArrayList();
        }

        // 使用单次遍历构建树结构，提高性能
        Map<String, T> nodeMap = CollectionUtil.toMap(collection, TreeNode::nodeCode);

        // 第一次遍历：建立父子关系
        for (T node : collection) {
            String parentCode = node.parentNodeCode();
            if (parentCode != null && nodeMap.containsKey(parentCode)) {
                T parent = nodeMap.get(parentCode);
                if (parent.children() == null) {
                    parent.children(Lists.newArrayList());
                }
                parent.children().add(node);
            }
        }

        // 第二次遍历：找出所有根节点
        List<T> roots = collection
                .stream()
                .filter(node -> node.parentNodeCode() == null || !nodeMap.containsKey(node.parentNodeCode()))
                .collect(Collectors.toList());

        if (roots.isEmpty()) {
            throw new RuntimeException("无此数据");
        }

        return roots;
    }

}
