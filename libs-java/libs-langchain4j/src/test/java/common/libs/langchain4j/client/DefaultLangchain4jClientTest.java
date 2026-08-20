package common.libs.langchain4j.client;

import dev.langchain4j.data.message.AiMessage;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.StreamingChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.model.chat.response.StreamingChatResponseHandler;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class DefaultLangchain4jClientTest {

    @Test
    void callReturnsAiText() {
        ChatModel chatModel = mock(ChatModel.class);
        StreamingChatModel streamingModel = mock(StreamingChatModel.class);
        DefaultLangchain4jClient client = new DefaultLangchain4jClient(chatModel, streamingModel);

        ChatResponse response = ChatResponse.builder().aiMessage(AiMessage.from("hello")).build();
        when(chatModel.chat(any(ChatRequest.class))).thenReturn(response);

        String result = client.call("system", "user");

        assertThat(result).isEqualTo("hello");
        verify(chatModel).chat(any(ChatRequest.class));
    }

    @Test
    void callJsonReturnsJsonText() {
        ChatModel chatModel = mock(ChatModel.class);
        StreamingChatModel streamingModel = mock(StreamingChatModel.class);
        DefaultLangchain4jClient client = new DefaultLangchain4jClient(chatModel, streamingModel);

        ChatResponse response = ChatResponse.builder().aiMessage(AiMessage.from("{\"key\":\"value\"}")).build();
        when(chatModel.chat(any(ChatRequest.class))).thenReturn(response);

        String result = client.callJson("system", "user");

        assertThat(result).isEqualTo("{\"key\":\"value\"}");
    }

    @Test
    void streamEmitsTokensAndCompletes() {
        ChatModel chatModel = mock(ChatModel.class);
        StreamingChatModel streamingModel = mock(StreamingChatModel.class);
        DefaultLangchain4jClient client = new DefaultLangchain4jClient(chatModel, streamingModel);

        doAnswer(inv -> {
            StreamingChatResponseHandler handler = inv.getArgument(1);
            handler.onPartialResponse("hel");
            handler.onPartialResponse("lo");
            handler.onCompleteResponse(ChatResponse.builder().aiMessage(AiMessage.from("hello")).build());
            return null;
        }).when(streamingModel).chat(any(ChatRequest.class), any(StreamingChatResponseHandler.class));

        var tokens = client.stream(null, "hi").collectList().block();
        assertThat(tokens).containsExactly("hel", "lo");
    }
}
