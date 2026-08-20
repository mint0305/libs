package common.libs.langchain4j.client;

import common.libs.util.JsonUtil;
import dev.langchain4j.data.message.ChatMessage;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.request.ResponseFormat;
import dev.langchain4j.model.chat.request.ResponseFormatType;
import lombok.RequiredArgsConstructor;

import java.util.List;

@RequiredArgsConstructor
public class Langchain4jStructuredOutputClient {

    private final ChatModel chatModel;

    public <T> T call(String systemPrompt, String userPrompt, Class<T> responseType) {
        List<ChatMessage> messages = Langchain4jMessages.build(systemPrompt, userPrompt);

        String content = chatModel.chat(ChatRequest.builder()
                        .messages(messages)
                        .responseFormat(ResponseFormat.builder().type(ResponseFormatType.JSON).build())
                        .build())
                .aiMessage()
                .text();
        if (content == null || content.isBlank()) {
            throw new IllegalStateException("LLM structured output response is blank");
        }
        try {
            return JsonUtil.fromJson(content, responseType);
        } catch (Exception ex) {
            throw new IllegalStateException("LLM structured output returned invalid JSON. contentPreview=" + preview(content), ex);
        }
    }

    private static String preview(String content) {
        String normalized = content.strip().replaceAll("\\s+", " ");
        return normalized.length() <= 300 ? normalized : normalized.substring(0, 300) + "...";
    }
}
