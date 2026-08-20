package common.libs.jpa;

import common.libs.jpa.condition.QueryBuilder;
import common.libs.jpa.condition.QueryManager;
import common.libs.jpa.exception.JpaInvalidParamException;
import common.libs.model.AppPageParam;
import common.libs.model.AppPageResult;
import common.libs.util.ClassScanner;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;

import java.util.List;
import java.util.Optional;
import java.util.function.Consumer;
import java.util.function.Supplier;

public abstract class BaseRepository<T> {

    @Autowired
    protected EntityCommander entityCommander;

    @Autowired
    protected QueryManager queryManager;

    @Autowired
    private EntityManager entityManager;

    @Autowired(required = false)
    private CacheManager cacheManager;

    @Autowired(required = false)
    private List<JpaDeleteHook<?>> deleteHooks = List.of();

    @Autowired(required = false)
    private List<JpaQueryHook<?>> queryHooks = List.of();

    public final Class<T> entityClass;

    public BaseRepository() {
        this.entityClass = ClassScanner.gaCls1(this.getClass());
    }

    public List<T> list(Consumer<QueryBuilder<T>> specBuilder) {
        QueryBuilder<T> spec = buildSpec(specBuilder);
        return queryManager.list(spec);
    }

    public AppPageResult<T> page(AppPageParam page, Consumer<QueryBuilder<T>> specBuilder) {
        AppPageParam normalized = normalizePage(page);
        QueryBuilder<T> spec = buildSpec(specBuilder);
        spec.page(normalized.safePageIndex(), normalized.safePageSize());
        return queryManager.listPaged(spec);
    }

    @Deprecated(forRemoval = true)
    public AppPageResult<T> pageContains(AppPageParam page, Consumer<QueryBuilder<T>> specBuilder) {
        return page(page, specBuilder);
    }

    public Optional<T> findOne(Consumer<QueryBuilder<T>> specBuilder) {
        QueryBuilder<T> spec = buildSpec(specBuilder);
        return queryManager.find(spec);
    }

    public long count(Consumer<QueryBuilder<T>> specBuilder) {
        QueryBuilder<T> spec = buildSpec(specBuilder);
        return queryManager.count(spec);
    }

    public boolean exists(Consumer<QueryBuilder<T>> specBuilder) {
        QueryBuilder<T> spec = buildSpec(specBuilder);
        return queryManager.exists(spec);
    }

    public T getById(Object value) {
        return queryManager.getById(value, entityClass);
    }

    public void persist(T entity) {
        entityCommander.persist(entity);
    }

    public T save(T entity) {
        return entityCommander.save(entity);
    }

    @Transactional
    public void updateById(T entity) {
        entityCommander.updateById(entity);
    }

    public Optional<T> findById(Object id) {
        return queryManager.findById(id, entityClass);
    }

    @Transactional
    public void deleteById(Object id) {
        T byId = getById(id);
        delete(byId);
    }

    @Transactional
    public void delete(T entity) {
        List<JpaDeleteHook<?>> matches = deleteHooks.stream()
            .filter(hook -> hook.supports(entityClass))
            .toList();
        if (matches.size() > 1) {
            throw new IllegalArgumentException("multiple delete hooks matched entity: " + entityClass.getName());
        }
        if (matches.size() == 1) {
            @SuppressWarnings("unchecked")
            JpaDeleteHook<T> hook = (JpaDeleteHook<T>) matches.getFirst();
            hook.delete(entityManager, entity);
            return;
        }
        entityCommander.delete(entity);
    }

    public List<T> saveAll(Iterable<T> entities) {
        return entityCommander.saveAll(entities);
    }

    @Transactional
    public void deleteAll(Iterable<T> entities) {
        if (entities == null) {
            throw new JpaInvalidParamException("entities must not be null");
        }
        for (T entity : entities) {
            if (entity != null) {
                delete(entity);
            }
        }
    }

    @Transactional
    public void deleteAllAndFlush(Iterable<T> entities) {
        deleteAll(entities);
        entityManager.flush();
    }

    protected <R> R cacheable(String cacheName, Object key, Supplier<R> loader) {
        if (loader == null) {
            throw new JpaInvalidParamException("cache loader must not be null");
        }
        if (cacheManager == null || cacheName == null || cacheName.isBlank() || key == null) {
            return loader.get();
        }
        Cache cache = cacheManager.getCache(cacheName);
        if (cache == null) {
            return loader.get();
        }
        Cache.ValueWrapper cached = cache.get(key);
        if (cached != null) {
            @SuppressWarnings("unchecked")
            R value = (R) cached.get();
            return value;
        }
        R value = loader.get();
        if (value != null) {
            cache.put(key, value);
        }
        return value;
    }

    protected void evictCache(String cacheName, Object key) {
        if (cacheManager == null || cacheName == null || cacheName.isBlank() || key == null) {
            return;
        }
        Cache cache = cacheManager.getCache(cacheName);
        if (cache != null) {
            cache.evict(key);
        }
    }

    protected void evictAllCache(String cacheName) {
        if (cacheManager == null || cacheName == null || cacheName.isBlank()) {
            return;
        }
        Cache cache = cacheManager.getCache(cacheName);
        if (cache != null) {
            cache.clear();
        }
    }

    private QueryBuilder<T> buildSpec(Consumer<QueryBuilder<T>> specBuilder) {
        QueryBuilder<T> spec = new QueryBuilder<>(entityClass);
        if (specBuilder != null) {
            specBuilder.accept(spec);
        }
        applyQueryHooks(spec);
        return spec;
    }

    private void applyQueryHooks(QueryBuilder<T> spec) {
        for (JpaQueryHook<?> hook : queryHooks) {
            if (hook.supports(entityClass)) {
                @SuppressWarnings("unchecked")
                JpaQueryHook<T> typed = (JpaQueryHook<T>) hook;
                typed.apply(spec);
            }
        }
    }

    private AppPageParam normalizePage(AppPageParam page) {
        if (page == null) {
            throw new JpaInvalidParamException("page param must not be null");
        }
        return page.normalizeOrDefault();
    }
}
