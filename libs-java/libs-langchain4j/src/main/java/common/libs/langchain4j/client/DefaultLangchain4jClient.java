package common.libs.langchain4j.client;

import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.StreamingChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.request.ResponseFormat;
import dev.langchain4j.model.chat.request.json.JsonSchema;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.model.chat.response.StreamingChatResponseHandler;
import lombok.RequiredArgsConstructor;
import reactor.core.publisher.Flux;

import static dev.langchain4j.model.chat.request.ResponseFormatType.JSON;

@RequiredArgsConstructor
public class DefaultLangchain4jClient implements Langchain4jClient {

    private final ChatModel chatModel;
    private final StreamingChatModel streamingChatModel;

    @Override
    public String call(String systemPrompt, String userPrompt) {
        var messages = Langchain4jMessages.build(systemPrompt, userPrompt);
        ChatRequest request = ChatRequest.builder().messages(messages).build();
        ChatResponse response = chatModel.chat(request);
        return response.aiMessage().text();
    }

    @Override
    public String callJson(String systemPrompt, String userPrompt) {
        return callJson(systemPrompt, userPrompt, null);
    }

    @Override
    public String callJson(String systemPrompt, String userPrompt, JsonSchema jsonSchema) {
        var messages = Langchain4jMessages.build(systemPrompt, userPrompt);
        ResponseFormat.Builder responseFormat = ResponseFormat.builder().type(JSON);
        if (jsonSchema != null) {
            responseFormat.jsonSchema(jsonSchema);
        }
        ChatRequest request = ChatRequest.builder().messages(messages).responseFormat(responseFormat.build()).build();
        ChatResponse response = chatModel.chat(request);
        return response.aiMessage().text();
    }

    @Override
    public Flux<String> stream(String systemPrompt, String userPrompt) {
        var messages = Langchain4jMessages.build(systemPrompt, userPrompt);
        ChatRequest request = ChatRequest.builder().messages(messages).build();

        return Flux.create(sink ->
            streamingChatModel.chat(request, new StreamingChatResponseHandler() {
                @Override
                public void onPartialResponse(String token) {
                    sink.next(token);
                }

                @Override
                public void onCompleteResponse(ChatResponse response) {
                    sink.complete();
                }

                @Override
                public void onError(Throwable error) {
                    sink.error(error);
                }
            })
        );
    }
}
