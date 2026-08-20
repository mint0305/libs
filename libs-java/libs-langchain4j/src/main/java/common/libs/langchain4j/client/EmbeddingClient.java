package common.libs.langchain4j.client;

public interface EmbeddingClient {
    float[] embed(String text);
}
