package com.groo.api.global.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Swagger (SpringDoc) 설정 클래스
 * API 문서 자동화를 위한 OpenAPI 설정을 정의합니다.
 * 접속 주소: /swagger-ui/index.html
 */
@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI grooOpenAPI() {
        // JWT 인증 방식 이름 정의
        String jwtSchemeName = "jwtAuth";

        // 1. API 요청 시 헤더에 인증 정보를 포함하도록 요구사항 설정
        // (모든 API에 자물쇠 아이콘이 생기며, 클릭 시 토큰 입력 가능)
        SecurityRequirement securityRequirement = new SecurityRequirement().addList(jwtSchemeName);

        // 2. SecurityScheme 설정 (JWT Bearer Token 방식)
        Components components = new Components()
                .addSecuritySchemes(jwtSchemeName, new SecurityScheme()
                        .name(jwtSchemeName) // 보안 스키마 이름
                        .type(SecurityScheme.Type.HTTP) // HTTP 방식
                        .scheme("bearer") // Bearer 토큰
                        .bearerFormat("JWT")); // 토큰 형식 지정

        // 3. OpenAPI 객체 생성 및 반환
        return new OpenAPI()
                .info(new Info()
                        .title("Groo API Document") // 문서 제목
                        .description("부모와 아이의 감정을 연결하는 육아 도우미 서비스, Groo 백엔드 API 명세서입니다.") // 문서 설명
                        .version("v1.0.0")) // API 버전
                .addSecurityItem(securityRequirement) // 인증 요구사항 등록
                .components(components); // 컴포넌트(보안 스키마 등) 등록
    }
}