package com.groo.api.global.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    // 1. PasswordEncoder Bean 등록
    // 이 메서드가 있어야 'private final PasswordEncoder passwordEncoder;'에 주입.
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // 2. SecurityFilterChain 설정 (기본 보안 설정)
    // 현재 개발 단계이므로 모든 요청을 허용(permitAll).
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                // CSRF 비활성화 (REST API 서버는 보통 비활성화함)
                .csrf(AbstractHttpConfigurer::disable)
                // H2 Console 등 iframe 사용을 위해 비활성화 (필요시)
                .headers(headers -> headers.frameOptions(frameOptions -> frameOptions.disable()))
                // URL별 권한 설정
                .authorizeHttpRequests(auth -> auth
                        // 회원가입, 로그인, Swagger 등은 누구나 접근 가능
                        .requestMatchers("/api/v1/members/**").permitAll()
                        // 그 외 모든 요청은 인증 필요
                        .anyRequest().authenticated()
                );

        return http.build();
    }
}

