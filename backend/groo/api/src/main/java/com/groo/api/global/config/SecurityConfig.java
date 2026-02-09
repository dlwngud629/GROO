package com.groo.api.global.config;

import com.groo.api.global.security.handler.JwtAccessDeniedHandler;
import com.groo.api.global.security.handler.JwtAuthenticationEntryPoint;
import com.groo.api.global.security.jwt.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * Spring Security 통합 설정 클래스
 *
 * [역할]
 * - 보안 필터 체인(Security Filter Chain)의 전체 구조를 설계.
 * - 인증(Authentication)과 인가(Authorization)의 규칙을 정의.
 *
 * [설계 포인트 - 안정성 & 확장성]
 * 1. Stateless: 서버 세션을 사용하지 않고 JWT 기반으로 인증. (서버 부하 감소, 확장 용이)
 * 2. HttpOnly Cookie CORS: 쿠키를 통한 Refresh Token 전송을 위해 allowCredentials 설정을 포함한 세밀한 CORS 설정을 적용.
 * 3. Filter 배치: JwtAuthenticationFilter를 표준 로그인 필터(UsernamePasswordAuthenticationFilter) 앞에 배치하여 모든 요청을 가로채 검사.
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;
    private final JwtAccessDeniedHandler jwtAccessDeniedHandler;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // 1. 보안 설정 비활성화 (Stateless 인증에 불필요한 기능들)
            .csrf(AbstractHttpConfigurer::disable) // CSRF 공격은 세션 기반 인증에서 위험하므로 토큰 방식에선 끔.
            .formLogin(AbstractHttpConfigurer::disable) // 기본 제공 로그인 폼 안 씀
            .httpBasic(AbstractHttpConfigurer::disable) // HTTP Basic 인증 안 씀

            // 2. CORS 설정 적용
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))

            // 3. 세션 정책: 사용 안 함 (STATELESS)
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

            // 4. 예외 처리 핸들러 등록
            .exceptionHandling(exception -> exception
                .authenticationEntryPoint(jwtAuthenticationEntryPoint) // 401 에러 담당
                .accessDeniedHandler(jwtAccessDeniedHandler)) // 403 에러 담당

            // 5. URL별 권한 설정 (인가)
            .authorizeHttpRequests(auth -> auth
                // 인증 없이 허용할 엔드포인트들
                .requestMatchers(
                    "/api/v1/auth/login/**",  // 일반 로그인, 카카오 로그인 등
                    "/api/v1/auth/refresh",   // 토큰 재발급
                    "/api/v1/auth/email/**",  // 이메일 인증 (추가됨)
                    "/api/v1/members/**",     // 회원가입 등
                    "/api/v1/files/upload",   // 회원가입 프로필 업로드
                    "/actuator/**",           // 헬스체크 등 서버 모니터링
                    "/v3/api-docs/**",        // Swagger API Docs
                    "/swagger-ui/**",         // Swagger UI
                    "/swagger-ui.html",       // Swagger HTML
                    "/swagger-resources/**",  // Swagger Resources
                    "/webjars/**"             // Swagger Static Content
                ).permitAll()

                // 정책 조회는 GET만 비인증 허용
                .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/v1/policies/**").permitAll()

                // 관리자 전용 API
                .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")

                // 그 외 모든 요청은 인증 필수
                .anyRequest().authenticated())

            // 6. JWT 필터 위치 설정
            // UsernamePasswordAuthenticationFilter 실행 전에 토큰이 있는지 먼저 검사.
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /**
     * CORS 설정 소스 정의
     *
     * [보안 포인트]
     * - HttpOnly Cookie를 사용하려면 .setAllowCredentials(true)가 필수.
     * - 주의: allowCredentials가 true일 때는 allowedOrigins에 "*"를 쓸 수 없으므로
     *   패턴(AllowedOriginPatterns)을 사용하여 허용 범위를 명시.
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        // 프론트엔드 도메인들 허용 (개발 시에는 로컬호스트 등 명시 필요)
        configuration.setAllowedOriginPatterns(List.of(
            "http://localhost:5173", // Vite 기본 포트
            "https://i14c108.p.ssafy.io"      // 운영 도메인
        ));

        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setExposedHeaders(List.of("Authorization", "Set-Cookie")); // 클라이언트가 볼 수 있게 허용할 헤더

        // 중요: 쿠키 전송 허용
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L); // 프리플라이트 요청 캐싱 시간

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    /**
     * 비밀번호 암호화 빈 등록
     * - BCrypt 알고리즘을 사용하여 단방향 해싱.
     * - 회원가입, 로그인 시 이 빈을 주입받아 사용.
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
