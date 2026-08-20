package common.libs.langchain4j.config;

import common.libs.langchain4j.client.*;
import dev.langchain4j.http.client.spring.restclient.SpringRestClient;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.StreamingChatModel;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.openai.OpenAiChatModel;
import dev.langchain4j.model.openai.OpenAiEmbeddingModel;
import dev.langchain4j.model.openai.OpenAiStreamingChatModel;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;

@Configuration
@EnableConfigurationProperties(Langchain4jProperties.class)
public class Langchain4jConfiguration {

    @Bean
    @ConditionalOnMissingBean(ChatModel.class)
    public ChatModel chatModel(Langchain4jProperties props) {
        int timeout = props.getTimeoutSeconds() != null ? props.getTimeoutSeconds() : 120;
        int retries = props.getMaxRetries() != null ? props.getMaxRetries() : 2;
        double temp = props.getTemperature() != null ? props.getTemperature() : 0.5;
        var builder = OpenAiChatModel.builder()
                .httpClientBuilder(SpringRestClient.builder())
                .baseUrl(props.getBaseUrl())
                .apiKey(props.getApiKey())
                .modelName(props.getModelName())
                .temperature(temp)
                .parallelToolCalls(false)
                .timeout(Duration.ofSeconds(timeout))
                .maxRetries(retries);
        if (props.getMaxTokens() != null) {
            builder.maxTokens(props.getMaxTokens());
        }
        return builder.build();
    }

    @Bean
    @ConditionalOnMissingBean(StreamingChatModel.class)
    public StreamingChatModel streamingChatModel(Langchain4jProperties props) {
        int timeout = props.getStreamingTimeoutSeconds() != null ? props.getStreamingTimeoutSeconds() : 300;
        double temp = props.getTemperature() != null ? props.getTemperature() : 0.5;
        var builder = OpenAiStreamingChatModel.builder()
                .httpClientBuilder(SpringRestClient.builder())
                .baseUrl(props.getBaseUrl())
                .apiKey(props.getApiKey())
                .modelName(props.getModelName())
                .temperature(temp)
                .parallelToolCalls(false)
                .timeout(Duration.ofSeconds(timeout));
        if (props.getMaxTokens() != null) {
            builder.maxTokens(props.getMaxTokens());
        }
        return builder.build();
    }

    @Configuration
    @ConditionalOnProperty(prefix = "langchain4j", name = {"embedding-base-url", "embedding-model-name"})
    public static class EmbeddingConfiguration {
        @Bean
        @ConditionalOnMissingBean(EmbeddingModel.class)
        public EmbeddingModel embeddingModel(Langchain4jProperties props) {
            int timeout = props.getEmbeddingTimeoutSeconds() != null ? props.getEmbeddingTimeoutSeconds() : 60;
            int retries = props.getEmbeddingMaxRetries() != null ? props.getEmbeddingMaxRetries() : 2;
            return OpenAiEmbeddingModel.builder()
                    .httpClientBuilder(SpringRestClient.builder())
                    .baseUrl(props.getEmbeddingBaseUrl())
                    .apiKey(props.getApiKey())
                    .modelName(props.getEmbeddingModelName())
                    .timeout(Duration.ofSeconds(timeout))
                    .maxRetries(retries)
                    .build();
        }

        @Bean
        @ConditionalOnMissingBean(EmbeddingClient.class)
        public EmbeddingClient embeddingClient(EmbeddingModel embeddingModel) {
            return new Langchain4jEmbeddingClient(embeddingModel);
        }
    }

    @Bean
    @ConditionalOnMissingBean(Langchain4jClient.class)
    public Langchain4jClient langchain4jClient(ChatModel chatModel, StreamingChatModel streamingChatModel) {
        return new DefaultLangchain4jClient(chatModel, streamingChatModel);
    }

    @Bean
    @ConditionalOnMissingBean(Langchain4jStructuredOutputClient.class)
    public Langchain4jStructuredOutputClient structuredOutputClient(ChatModel chatModel) {
        return new Langchain4jStructuredOutputClient(chatModel);
    }

    @Bean
    @ConditionalOnMissingBean(Langchain4jToolCallingClient.class)
    public Langchain4jToolCallingClient toolCallingClient(ChatModel chatModel) {
        return new Langchain4jToolCallingClient(chatModel);
    }
}
