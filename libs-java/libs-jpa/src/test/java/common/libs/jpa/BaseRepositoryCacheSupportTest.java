package common.libs.jpa;

import org.junit.jupiter.api.Test;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;

import java.lang.reflect.Field;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;

class BaseRepositoryCacheSupportTest {

    @Test
    void cacheableShouldBypassWhenCacheManagerMissing() {
        TestRepository repository = new TestRepository();
        AtomicInteger counter = new AtomicInteger();

        String value1 = repository.callCacheable("users", "u1", () -> "v" + counter.incrementAndGet());
        String value2 = repository.callCacheable("users", "u1", () -> "v" + counter.incrementAndGet());

        assertEquals("v1", value1);
        assertEquals("v2", value2);
    }

    @Test
    void cacheableShouldReturnCachedValue() throws Exception {
        TestRepository repository = new TestRepository();
        setField(repository, "cacheManager", new ConcurrentMapCacheManager("users"));
        AtomicInteger counter = new AtomicInteger();

        String value1 = repository.callCacheable("users", "u1", () -> "v" + counter.incrementAndGet());
        String value2 = repository.callCacheable("users", "u1", () -> "v" + counter.incrementAndGet());

        assertEquals("v1", value1);
        assertEquals("v1", value2);
        assertEquals(1, counter.get());
    }

    @Test
    void evictMethodsShouldClearCache() throws Exception {
        TestRepository repository = new TestRepository();
        setField(repository, "cacheManager", new ConcurrentMapCacheManager("users"));
        AtomicInteger counter = new AtomicInteger();

        repository.callCacheable("users", "u1", () -> "v" + counter.incrementAndGet());
        repository.callEvict("users", "u1");
        repository.callCacheable("users", "u1", () -> "v" + counter.incrementAndGet());
        assertEquals(2, counter.get());

        repository.callCacheable("users", "u2", () -> "v" + counter.incrementAndGet());
        repository.callEvictAll("users");
        repository.callCacheable("users", "u1", () -> "v" + counter.incrementAndGet());
        repository.callCacheable("users", "u2", () -> "v" + counter.incrementAndGet());
        assertEquals(5, counter.get());
    }

    private static void setField(Object target, String fieldName, Object value) throws Exception {
        Field field = BaseRepository.class.getDeclaredField(fieldName);
        field.setAccessible(true);
        field.set(target, value);
    }

    static class TestRepository extends BaseRepository<TestEntity> {
        <R> R callCacheable(String cacheName, Object key, java.util.function.Supplier<R> loader) {
            return cacheable(cacheName, key, loader);
        }

        void callEvict(String cacheName, Object key) {
            evictCache(cacheName, key);
        }

        void callEvictAll(String cacheName) {
            evictAllCache(cacheName);
        }
    }

    static class TestEntity {
    }
}

