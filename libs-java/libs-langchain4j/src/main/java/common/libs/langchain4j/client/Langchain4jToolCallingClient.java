package common.libs.langchain4j.client;

import dev.langchain4j.agent.tool.ToolExecutionRequest;
import dev.langchain4j.agent.tool.ToolSpecification;
import dev.langchain4j.agent.tool.ToolSpecifications;
import dev.langchain4j.data.message.AiMessage;
import dev.langchain4j.data.message.ChatMessage;
import dev.langchain4j.data.message.ToolExecutionResultMessage;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.service.tool.DefaultToolExecutor;

import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Langchain4jToolCallingClient {

    private static final int DEFAULT_MAX_TOOL_ITERATIONS = 12;

    private final ChatModel chatModel;
    private final int maxToolIterations;

    public Langchain4jToolCallingClient(ChatModel chatModel) {
        this(chatModel, DEFAULT_MAX_TOOL_ITERATIONS);
    }

    public Langchain4jToolCallingClient(ChatModel chatModel, int maxToolIterations) {
        this.chatModel = chatModel;
        this.maxToolIterations = maxToolIterations;
    }

    public ToolCallResult call(String systemPrompt, String userPrompt, Object tools) {
        List<ChatMessage> messages = Langchain4jMessages.build(systemPrompt, userPrompt);

        List<ToolSpecification> specifications = ToolSpecifications.toolSpecificationsFrom(tools);
        Map<String, DefaultToolExecutor> executors = executorsByName(tools);
        List<String> calledToolNames = new ArrayList<>();

        for (int iteration = 0; iteration < maxToolIterations; iteration++) {
            ChatResponse response = chatModel.chat(ChatRequest.builder()
                    .messages(messages)
                    .toolSpecifications(specifications)
                    .build());
            AiMessage aiMessage = response.aiMessage();
            messages.add(aiMessage);

            if (!aiMessage.hasToolExecutionRequests()) {
                return new ToolCallResult(aiMessage.text(), List.copyOf(calledToolNames));
            }

            for (ToolExecutionRequest request : aiMessage.toolExecutionRequests()) {
                DefaultToolExecutor executor = executors.get(request.name());
                if (executor == null) {
                    throw new IllegalStateException("No executor found for tool: " + request.name());
                }
                String result;
                try {
                    result = executor.execute(request, null);
                } catch (Exception e) {
                    result = "Tool execution failed: " + e.getMessage();
                }
                calledToolNames.add(request.name());
                messages.add(ToolExecutionResultMessage.from(request, result));
            }
        }

        throw new IllegalStateException("LLM tool calling exceeded max tool iterations. calledTools=" + calledToolNames);
    }

    private static Map<String, DefaultToolExecutor> executorsByName(Object tools) {
        Map<String, DefaultToolExecutor> executors = new HashMap<>();
        for (Method method : tools.getClass().getDeclaredMethods()) {
            dev.langchain4j.agent.tool.Tool annotation = method.getAnnotation(dev.langchain4j.agent.tool.Tool.class);
            if (annotation == null) {
                continue;
            }
            String name = annotation.name().isBlank() ? method.getName() : annotation.name();
            executors.put(name, new DefaultToolExecutor(tools, method));
        }
        return executors;
    }
}
