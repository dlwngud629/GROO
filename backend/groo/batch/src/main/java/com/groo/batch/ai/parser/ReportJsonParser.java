package com.groo.batch.ai.parser;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReportJsonParser {

    private final ObjectMapper objectMapper;

    public ReportPayload parse(String rawText) {
        if (rawText == null || rawText.isBlank()) {
            return new ReportPayload();
        }
        String json = extractJson(rawText);
        try {
            ReportPayload payload = objectMapper.readValue(json, ReportPayload.class);
            payload.normalize();
            return payload;
        } catch (Exception e) {
            log.warn("[ReportJsonParser] JSON parse failed. rawText={}", rawText, e);
            return new ReportPayload();
        }
    }

    public String toJson(ReportPayload payload) {
        try {
            return objectMapper.writeValueAsString(payload);
        } catch (Exception e) {
            log.warn("[ReportJsonParser] JSON serialize failed.", e);
            return "{}";
        }
    }

    private String extractJson(String text) {
        String trimmed = text.trim();
        if (trimmed.startsWith("```")) {
            int first = trimmed.indexOf('{');
            int last = trimmed.lastIndexOf('}');
            if (first >= 0 && last > first) {
                return trimmed.substring(first, last + 1);
            }
        }
        int start = trimmed.indexOf('{');
        int end = trimmed.lastIndexOf('}');
        if (start >= 0 && end > start) {
            return trimmed.substring(start, end + 1);
        }
        return trimmed;
    }

    @Getter
    @NoArgsConstructor
    public static class ReportPayload {
        @JsonProperty("top_post")
        private String topPost;

        @JsonProperty("event")
        private String event;

        @JsonProperty("subsidy")
        private String subsidy;

        @JsonProperty("subsidy_url")
        private String subsidyUrl;

        @JsonProperty("summary")
        private String summary;

        @JsonProperty("emotion_score")
        private Integer emotionScore;

        private void normalize() {
            if (topPost == null) {
                topPost = "";
            }
            if (event == null) {
                event = "";
            }
            if (subsidy == null) {
                subsidy = "";
            }
            if (subsidyUrl == null) {
                subsidyUrl = "";
            }
            if (summary == null) {
                summary = "";
            }
            if (emotionScore != null) {
                if (emotionScore < 1) {
                    emotionScore = 1;
                } else if (emotionScore > 5) {
                    emotionScore = 5;
                }
            } else {
                emotionScore = 3;
            }
        }
    }
}
