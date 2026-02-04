package com.groo.batch.ai.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "batch.ai")
public class AiProperties {

    private String provider;
    private String gmsKey;
    private OpenAi openai = new OpenAi();
    private Gemini gemini = new Gemini();

    @Getter
    @Setter
    public static class OpenAi {
        private String baseUrl;
        private String model;
        private Double temperature = 0.2;
    }

    @Getter
    @Setter
    public static class Gemini {
        private String baseUrl;
        private String model;
        private Double temperature = 0.2;
    }
}
