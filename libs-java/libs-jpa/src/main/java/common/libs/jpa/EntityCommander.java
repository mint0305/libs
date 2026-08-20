package common.libs.jpa;

import java.util.List;

public interface EntityCommander {
    /**
     * 持久化实体（新增）
     */
    <T> void persist(T entity);

    /**
     * 根据ID更新实体
     */
    <T> void updateById(T entity);

    /**
     * 删除实体
     */
    <T> void delete(T entity);

    /**
     * 保存实体（如果存在则更新，否则新增）
     */
    <T> T save(T entity);

    /**
     * 批量保存实体
     */
    <T> List<T> saveAll(Iterable<T> entities);

    /**
     * 批量删除实体
     */
    <T> void deleteAll(Iterable<T> entities);

    <T> void deleteAllAndFlush(Iterable<T> entities);
}
