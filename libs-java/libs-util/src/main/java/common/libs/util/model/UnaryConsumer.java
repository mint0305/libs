package common.libs.util.model;

@FunctionalInterface
public interface UnaryConsumer<T> {

    void consume(T a, T b);

}
