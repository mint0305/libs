package common.libs.langchain4j.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public sealed interface SSEEvent permits SSEEvent.Start, SSEEvent.Chunk, SSEEvent.Done {

    String type();

    record Start(String type, String traceId, String sessionId) implements SSEEvent {
        public Start(String traceId, String sessionId) {
            this("start", traceId, sessionId);
        }
    }

    record Chunk(String type, String text) implements SSEEvent {
        public Chunk(String text) {
            this("chunk", text);
        }
    }

    record Done(String type, boolean success, String errorCode) implements SSEEvent {
        public Done(boolean success) {
            this("done", success, null);
        }

        public Done(boolean success, String errorCode) {
            this("done", success, errorCode);
        }
    }
}
