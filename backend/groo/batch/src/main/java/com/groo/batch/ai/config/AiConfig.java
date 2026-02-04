package com.groo.batch.ai.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.groo.batch.ai.client.AiChatClient;
import com.groo.batch.ai.provider.GeminiProvider;
import com.groo.batch.ai.provider.OpenAiProvider;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
@EnableConfigurationProperties(AiProperties.class)
public class AiConfig {

    @Bean
    public ObjectMapper objectMapper() {
        return new ObjectMapper();
    }

    @Bean
    @ConditionalOnProperty(prefix = "batch.ai", name = "provider", havingValue = "openai")
    public WebClient openAiWebClient(AiProperties properties) {
        return WebClient.builder()
                .baseUrl(properties.getOpenai().getBaseUrl())
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + properties.getGmsKey())
                .build();
    }

    @Bean
    @ConditionalOnProperty(prefix = "batch.ai", name = "provider", havingValue = "gemini")
    public WebClient geminiWebClient(AiProperties properties) {
        return WebClient.builder()
                .baseUrl(properties.getGemini().getBaseUrl())
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .defaultHeader("x-goog-api-key", properties.getGmsKey())
                .build();
    }

    @Bean
    @ConditionalOnProperty(prefix = "batch.ai", name = "provider", havingValue = "openai")
    public AiChatClient openAiChatClient(WebClient openAiWebClient,
                                         ObjectMapper objectMapper,
                                         AiProperties properties) {
        return new OpenAiProvider(openAiWebClient, objectMapper, properties);
    }

    @Bean
    @ConditionalOnProperty(prefix = "batch.ai", name = "provider", havingValue = "gemini")
    public AiChatClient geminiChatClient(WebClient geminiWebClient,
                                         ObjectMapper objectMapper,
                                         AiProperties properties) {
        return new GeminiProvider(geminiWebClient, objectMapper, properties);
    }
}
