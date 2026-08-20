package common.libs.langchain4j.client;

import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.output.Response;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class Langchain4jEmbeddingClientTest {

    @Test
    void embedReturnsFloatVector() {
        EmbeddingModel model = mock(EmbeddingModel.class);
        float[] vector = {0.1f, 0.2f, 0.3f};
        when(model.embed("test")).thenReturn(Response.from(Embedding.from(vector)));

        Langchain4jEmbeddingClient client = new Langchain4jEmbeddingClient(model);
        float[] result = client.embed("test");

        assertThat(result).containsExactly(0.1f, 0.2f, 0.3f);
    }
}
