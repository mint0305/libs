package common.libs.langchain4j.client;

import dev.langchain4j.model.chat.request.json.JsonSchema;
import reactor.core.publisher.Flux;

public interface Langchain4jClient {
    String call(String systemPrompt, String userPrompt);
    String callJson(String systemPrompt, String userPrompt);
    String callJson(String systemPrompt, String userPrompt, JsonSchema jsonSchema);
    Flux<String> stream(String systemPrompt, String userPrompt);
}
