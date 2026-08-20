package common.libs.langchain4j.client;

import java.util.List;

public record ToolCallResult(String finalContent, List<String> calledToolNames) {
}
