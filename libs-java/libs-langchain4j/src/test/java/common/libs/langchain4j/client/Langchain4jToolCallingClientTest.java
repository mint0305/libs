package common.libs.langchain4j.client;

import dev.langchain4j.agent.tool.P;
import dev.langchain4j.agent.tool.Tool;
import dev.langchain4j.agent.tool.ToolExecutionRequest;
import dev.langchain4j.data.message.AiMessage;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class Langchain4jToolCallingClientTest {

    static class EchoTools {
        @Tool(name = "echo")
        public String echo(@P("input") String input) {
            return "echo:" + input;
        }
    }

    @Test
    void callExecutesToolAndReturnsFinalText() {
        ChatModel model = mock(ChatModel.class);

        ChatResponse toolCallResponse = ChatResponse.builder()
                .aiMessage(AiMessage.from(
                        ToolExecutionRequest.builder().id("1").name("echo").arguments("{\"input\":\"hello\"}").build()
                ))
                .build();

        ChatResponse finalResponse = ChatResponse.builder()
                .aiMessage(AiMessage.from("result"))
                .build();

        when(model.chat(any(ChatRequest.class)))
                .thenReturn(toolCallResponse)
                .thenReturn(finalResponse);

        ToolCallResult result = new Langchain4jToolCallingClient(model).call("system", "user", new EchoTools());

        assertThat(result.finalContent()).isEqualTo("result");
        assertThat(result.calledToolNames()).containsExactly("echo");
        verify(model, times(2)).chat(any(ChatRequest.class));
    }

    @Test
    void callReturnsDirectlyWhenNoToolCalls() {
        ChatModel model = mock(ChatModel.class);

        ChatResponse response = ChatResponse.builder()
                .aiMessage(AiMessage.from("direct answer"))
                .build();
        when(model.chat(any(ChatRequest.class))).thenReturn(response);

        ToolCallResult result = new Langchain4jToolCallingClient(model).call("system", "user", new EchoTools());

        assertThat(result.finalContent()).isEqualTo("direct answer");
        assertThat(result.calledToolNames()).isEmpty();
        verify(model, times(1)).chat(any(ChatRequest.class));
    }

    @Test
    void callRespectsMaxIterations() {
        ChatModel model = mock(ChatModel.class);

        ChatResponse toolCallResponse = ChatResponse.builder()
                .aiMessage(AiMessage.from(
                        ToolExecutionRequest.builder().id("1").name("echo").arguments("{\"input\":\"x\"}").build()
                ))
                .build();

        when(model.chat(any(ChatRequest.class))).thenReturn(toolCallResponse);

        Langchain4jToolCallingClient client = new Langchain4jToolCallingClient(model, 1);
        assertThatThrownBy(() -> client.call("system", "user", new EchoTools()))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("exceeded max tool iterations");
    }
}
