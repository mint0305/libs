package common.libs.langchain4j.dto;

import java.util.List;

public record ChatRequest(
    String appId,
    String userId,
    String sessionId,
    List<ChatMessage> messages
) {
    public record ChatMessage(
        String id,
        String role,
        String content,
        String status,
        long createdAt
    ) {}

    public String lastUserMessage() {
        if (messages == null || messages.isEmpty()) {
            return "";
        }
        for (int i = messages.size() - 1; i >= 0; i--) {
            ChatMessage msg = messages.get(i);
            if ("user".equals(msg.role()) && msg.content() != null && !msg.content().isBlank()) {
                return msg.content();
            }
        }
        return "";
    }
}
