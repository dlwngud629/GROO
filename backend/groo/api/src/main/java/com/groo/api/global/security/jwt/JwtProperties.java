package com.groo.api.global.security.jwt;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * JWT 설정값 바인딩 클래스
 *
 * [역할]
 * - application.properties(또는 yml)에 있는 'jwt.*' 설정값들을 자바 객체로 매핑.
 *
 * [이유 & 효율성]
 * - @Value("${jwt.secret-key}")를 여러 군데서 매번 쓰는 것보다,
 *   이렇게 한 곳에서 관리하는 것이 유지보수성과 가독성에 좋다.
 * - @ConfigurationProperties를 사용하면 Type-Safe하게 값을 가져올 수 있음.
 */
@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "jwt")
public class JwtProperties {

    /**
     * JWT 서명에 사용할 Secret Key
     * - 최소 256bit(32자) 이상이어야 HS256 알고리즘 사용 시 안전.
     */
    private String secretKey;

    /**
     * Access Token 만료 시간 (밀리초 단위)
     * - 기본값: 900000ms = 15분
     * - 짧게 설정하는 이유: 탈취되었을 때의 피해를 최소화하기 위함.
     */
    private Long accessTokenExpiration;

    /**
     * Refresh Token 만료 시간 (초 단위)
     * - 기본값: 1209600초 = 14일
     * - Redis TTL과 맞추기 위해 초 단위로 관리.
     */
    private Long refreshTokenExpiration;

    /**
     * JWT Issuer (발급자)
     * - 토큰을 누가 발급했는지 명시하여, 다른 서버의 토큰과 혼동되지 않게 함.
     */
    private String issuer;
}
