package common.libs.jpa;

import common.libs.jpa.exception.JpaInvalidParamException;
import jakarta.persistence.EntityManager;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/**
 * 通用的实体管理器实现类，只提供基本的增删改功能
 * 仿照 Spring Data JPA 的 SimpleJpaRepository 实现方式添加事务支持
 */
@Transactional
public class EntityCommanderImpl implements EntityCommander {

    private final EntityManager entityManager;

    public EntityCommanderImpl(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public EntityManager entityManager() {
        return entityManager;
    }

    @Override
    public <T> void persist(T entity) {
        if (entity == null) {
            throw new JpaInvalidParamException("Entity must not be null");
        }
        entityManager.persist(entity);
    }

    @Override
    public <T> void updateById(T entity) {
        if (entity == null) {
            throw new JpaInvalidParamException("Entity must not be null");
        }
        entityManager.merge(entity);
    }

    @Override
    public <T> void delete(T entity) {
        if (entity == null) {
            throw new JpaInvalidParamException("Entity must not be null");
        }
        entityManager.remove(entity);
    }

    @Override
    public <T> T save(T entity) {
        if (entity == null) {
            throw new JpaInvalidParamException("Entity must not be null");
        }
        return entityManager.merge(entity);
    }

    @Override
    public <T> List<T> saveAll(Iterable<T> entities) {
        if (entities == null) {
            throw new JpaInvalidParamException("Entities must not be null");
        }
        List<T> result = new ArrayList<>();
        int count = 0;
        for (T entity : entities) {
            if (entity == null) {
                continue;
            }
            result.add(entityManager.merge(entity));
            count++;
            if (count % 50 == 0) {
                entityManager.flush();
                entityManager.clear();
            }
        }
        return result;
    }

    @Override
    public <T> void deleteAll(Iterable<T> entities) {
        if (entities == null) {
            throw new JpaInvalidParamException("Entities must not be null");
        }
        int count = 0;
        for (T entity : entities) {
            if (entity != null) {
                entityManager.remove(entity);
                count++;
                if (count % 50 == 0) {
                    entityManager.flush();
                    entityManager.clear();
                }
            }
        }
    }

    @Override
    public <T> void deleteAllAndFlush(Iterable<T> entities) {
        deleteAll(entities);
        entityManager.flush();
    }

}
