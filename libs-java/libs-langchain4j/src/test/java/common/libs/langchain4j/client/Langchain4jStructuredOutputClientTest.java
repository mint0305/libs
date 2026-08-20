package common.libs.langchain4j.client;

import dev.langchain4j.data.message.AiMessage;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class Langchain4jStructuredOutputClientTest {

    record Sample(String name, int value) {}

    @Test
    void callDeserializesJson() {
        ChatModel model = mock(ChatModel.class);
        Langchain4jStructuredOutputClient client = new Langchain4jStructuredOutputClient(model);

        ChatResponse response = ChatResponse.builder()
                .aiMessage(AiMessage.from("{\"name\":\"test\",\"value\":42}"))
                .build();
        when(model.chat(any(ChatRequest.class))).thenReturn(response);

        Sample result = client.call("system", "user", Sample.class);
        assertThat(result).isEqualTo(new Sample("test", 42));
    }

    @Test
    void callThrowsOnBlankResponse() {
        ChatModel model = mock(ChatModel.class);
        Langchain4jStructuredOutputClient client = new Langchain4jStructuredOutputClient(model);

        ChatResponse response = ChatResponse.builder()
                .aiMessage(AiMessage.from(""))
                .build();
        when(model.chat(any(ChatRequest.class))).thenReturn(response);

        assertThatThrownBy(() -> client.call("system", "user", Sample.class))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("blank");
    }

    @Test
    void callThrowsOnInvalidJson() {
        ChatModel model = mock(ChatModel.class);
        Langchain4jStructuredOutputClient client = new Langchain4jStructuredOutputClient(model);

        ChatResponse response = ChatResponse.builder()
                .aiMessage(AiMessage.from("not json"))
                .build();
        when(model.chat(any(ChatRequest.class))).thenReturn(response);

        assertThatThrownBy(() -> client.call("system", "user", Sample.class))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("invalid JSON");
    }
}
