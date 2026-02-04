package com.groo.batch.ai.provider;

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
public class GeminiProvider implements AiChatClient {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;
    private final AiProperties properties;

    public GeminiProvider(WebClient webClient, ObjectMapper objectMapper, AiProperties properties) {
        this.webClient = webClient;
        this.objectMapper = objectMapper;
        this.properties = properties;
    }

    @Override
    public String generate(DailyReportPrompt prompt) {
        String combinedPrompt = "SYSTEM:\n" + prompt.getSystemPrompt()
                + "\n\nUSER:\n" + prompt.getUserPrompt();

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("contents", List.of(
                Map.of("parts", List.of(
                        Map.of("text", combinedPrompt)
                ))
        ));
        if (properties.getGemini().getTemperature() != null) {
            payload.put("generationConfig", Map.of("temperature", properties.getGemini().getTemperature()));
        }

        String response = webClient.post()
                .uri("/v1beta/models/" + properties.getGemini().getModel() + ":generateContent")
                .bodyValue(payload)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        if (response == null) {
            return "";
        }
        return extractText(response);
    }

    private String extractText(String response) {
        try {
            JsonNode root = objectMapper.readTree(response);
            JsonNode candidates = root.path("candidates");
            if (candidates.isArray() && candidates.size() > 0) {
                JsonNode parts = candidates.get(0).path("content").path("parts");
                if (parts.isArray()) {
                    StringBuilder builder = new StringBuilder();
                    for (JsonNode part : parts) {
                        if (part.has("text")) {
                            builder.append(part.path("text").asText(""));
                        }
                    }
                    if (!builder.isEmpty()) {
                        return builder.toString();
                    }
                }
            }
        } catch (Exception e) {
            log.warn("[Gemini] Failed to parse response text.", e);
        }
        return response;
    }
}
