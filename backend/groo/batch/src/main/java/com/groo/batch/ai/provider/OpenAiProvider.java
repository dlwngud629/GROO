package com.groo.batch.ai.provider;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.groo.batch.ai.client.AiChatClient;
import com.groo.batch.ai.config.AiProperties;
import com.groo.batch.ai.prompt.DailyReportPrompt;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Slf4j
public class OpenAiProvider implements AiChatClient {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;
    private final AiProperties properties;

    public OpenAiProvider(WebClient webClient, ObjectMapper objectMapper, AiProperties properties) {
        this.webClient = webClient;
        this.objectMapper = objectMapper;
        this.properties = properties;
    }

    @Override
    public String generate(DailyReportPrompt prompt) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("model", properties.getOpenai().getModel());
        payload.put("input", List.of(
                Map.of(
                        "role", "system",
                        "content", List.of(
                                Map.of("type", "input_text", "text", prompt.getSystemPrompt())
                        )
                ),
                Map.of(
                        "role", "user",
                        "content", List.of(
                                Map.of("type", "input_text", "text", prompt.getUserPrompt())
                        )
                )
        ));
        if (properties.getOpenai().getTemperature() != null) {
            payload.put("temperature", properties.getOpenai().getTemperature());
        }
        if (prompt.getSchemaJson() != null && !prompt.getSchemaJson().isBlank()) {
            try {
                Map<String, Object> schema = objectMapper.readValue(prompt.getSchemaJson(), new TypeReference<>() {});
                payload.put("text", Map.of(
                        "format", Map.of(
                                "type", "json_schema",
                                "name", "daily_report",
                                "schema", schema,
                                "strict", true
                        )
                ));
            } catch (Exception e) {
                log.warn("[OpenAI] JSON schema parse failed. Fallback to prompt-only schema.", e);
            }
        }

        String response;
        try {
            response = webClient.post()
                    .uri("/v1/responses")
                    .bodyValue(payload)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();
        } catch (org.springframework.web.reactive.function.client.WebClientResponseException e) {
            log.error("[OpenAI] request failed. status={}, body={}", e.getStatusCode(), e.getResponseBodyAsString(), e);
            throw e;
        }

        if (response == null) {
            return "";
        }
        return extractText(response);
    }

    private String extractText(String response) {
        try {
            JsonNode root = objectMapper.readTree(response);
            if (root.has("output_text")) {
                return root.path("output_text").asText("");
            }
            JsonNode output = root.path("output");
            if (output.isArray()) {
                StringBuilder builder = new StringBuilder();
                for (JsonNode item : output) {
                    JsonNode content = item.path("content");
                    if (content.isArray()) {
                        for (JsonNode part : content) {
                            if (part.has("text")) {
                                builder.append(part.path("text").asText(""));
                            }
                        }
                    }
                }
                if (!builder.isEmpty()) {
                    return builder.toString();
                }
            }
            JsonNode choices = root.path("choices");
            if (choices.isArray() && choices.size() > 0) {
                JsonNode message = choices.get(0).path("message");
                if (message.has("content")) {
                    return message.path("content").asText("");
                }
            }
        } catch (Exception e) {
            log.warn("[OpenAI] Failed to parse response text.", e);
        }
        return response;
    }
}
