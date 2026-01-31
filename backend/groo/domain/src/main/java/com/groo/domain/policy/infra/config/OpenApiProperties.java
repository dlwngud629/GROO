package com.groo.domain.policy.infra.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * [Open API 설정] 사회보장정보원 복지서비스정보 API 설정값 바인딩
 * application.properties의 openapi.* 프로퍼티를 자동으로 주입받습니다.
 *
 * API Key 설정 방법:
 * 1. .env 파일에 OPENAPI_BOKJIRO_KEY=발급받은키 추가
 * 2. 또는 환경변수로 OPENAPI_BOKJIRO_KEY 설정
 */
@Getter
@Setter
@Configuration
@ConfigurationProperties(prefix = "openapi")
public class OpenApiProperties {

    private Bokjiro bokjiro = new Bokjiro();
    private int connectTimeout = 10000;
    private int readTimeout = 30000;

    @Getter
    @Setter
    public static class Bokjiro {
        /**
         * 사회보장정보원 API Base URL
         * 기본값: https://apis.data.go.kr/1383000/gmis
         */
        private String baseUrl = "https://apis.data.go.kr/1383000/gmis";

        /**
         * API 서비스 키 (인코딩된 키 사용)
         * 발급처: https://www.data.go.kr/data/15083323/openapi.do
         */
        private String serviceKey;
    }
}
