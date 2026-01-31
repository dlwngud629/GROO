package com.groo.api.global.security.jwt;

import com.groo.api.global.security.context.AuthUser;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.UnauthorizedException;
import com.groo.domain.member.entity.Member;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SecurityException;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Date;

/**
 * JWT 토큰 생성, 검증, 파싱을 담당하는 Provider
 *
 * [역할]
 * - JWT(Json Web Token)의 라이프사이클(생성->검증->정보추출)을 관리.
 *
 * [안정성 & 성능 고려사항]
 * 1. Key 객체 재사용: 매 요청마다 String -> SecretKey로 변환하는 비용을 줄이기 위해 @PostConstruct에서 한 번만 생성.
 * 2. 상세한 예외 처리: Expired, Malformed, Unsupported 등 JWT 관련 모든 예외를 세분화하여 로깅하고 처리.
 * 3. Thread-Safe: JJWT 라이브러리는 스레드 안전하므로, 이 빈(Bean)도 멀티스레드 환경에서 안전.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtTokenProvider {

    private final JwtProperties jwtProperties;
    private SecretKey signingKey;

    /**
     * 초기화 메서드
     * - 애플리케이션 시작 시 한 번만 실행되어 SecretKey를 생성.
     */
    @PostConstruct
    public void init() {
        byte[] keyBytes = jwtProperties.getSecretKey().getBytes(StandardCharsets.UTF_8);
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
        log.info("JWT Signing Key 초기화 완료");
    }

    /**
     * Access Token 생성
     *
     * [Claims 구성]
     * - memberId: 회원 식별자 (필수)
     * - adminYn: 관리자 여부 (권한 처리용)
     * - socialLoginYn: 소셜 회원 여부 (로직 분기용)
     *
     * @param member 회원 엔티티
     * @return 생성된 JWT 문자열
     */
    public String createAccessToken(Member member) {
        Date now = new Date();
        Date expiration = new Date(now.getTime() + jwtProperties.getAccessTokenExpiration());

        String token = Jwts.builder()
                .issuer(jwtProperties.getIssuer())
                .issuedAt(now)
                .expiration(expiration)
                // Claim은 Payload에 들어갈 정보. 최소한의 정보만 담는 것이 좋다.
                                .claim("memberId", member.getMemberId())
                                .claim("adminYn", "Y".equals(member.getAdminYn()))
                                .claim("socialLoginYn", member.getMemberIdentity() != null 
                                        && "Y".equals(member.getMemberIdentity().getSocialLoginYn()))
                .signWith(signingKey) // 미리 만들어둔 Key 사용
                .compact();

        log.debug("Access Token 생성 완료: memberId={}, exp={}", member.getMemberId(), expiration);
        return token;
    }

    /**
     * JWT 토큰 검증
     *
     * [안정성]
     * - 각 예외 상황에 대해 구체적인 로그 남기기.
     * - 사용자에게는 보안상 모호한 에러보다는, 명확한 에러 코드(TOKEN_EXPIRED 등)를 전달하도록
     *   UnauthorizedException으로 감싸서 던짐.
     *
     * @param token 검증할 JWT 토큰
     * @return 유효하면 true (예외 발생 시 false가 아니라 Exception을 던짐)
     */
    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                    .verifyWith(signingKey)
                    .build()
                    .parseSignedClaims(token);
            return true;

        } catch (ExpiredJwtException e) {
            log.warn("만료된 JWT 토큰입니다: {}", e.getMessage());
            throw new UnauthorizedException(ErrorCode.TOKEN_EXPIRED);

        } catch (UnsupportedJwtException e) {
            log.warn("지원하지 않는 JWT 토큰입니다: {}", e.getMessage());
            throw new UnauthorizedException(ErrorCode.TOKEN_INVALID);

        } catch (MalformedJwtException e) {
            log.warn("잘못된 형식의 JWT 토큰입니다: {}", e.getMessage());
            throw new UnauthorizedException(ErrorCode.TOKEN_INVALID);

        } catch (SecurityException | IllegalArgumentException e) {
            log.warn("유효하지 않은 JWT 서명 또는 인자입니다: {}", e.getMessage());
            throw new UnauthorizedException(ErrorCode.TOKEN_INVALID);
        }
    }

    /**
     * JWT 토큰에서 Authentication 객체 생성
     *
     * [활용]
     * - Spring Security가 인증된 사용자로 인식하게 하려면 Authentication 객체를 만들어야 함.
     * - 여기서 만든 객체가 SecurityContext에 저장.
     *
     * @param token JWT 토큰
     * @return Spring Security Authentication
     */
        public Authentication getAuthentication(String token) {
            Claims claims = parseClaims(token);

            // JSON 파싱 시 숫자가 Integer로 올 수도 있으므로 Number로 받아서 변환
            Number memberIdNum = claims.get("memberId", Number.class);
            Long memberId = memberIdNum.longValue();

            Boolean adminYn = claims.get("adminYn", Boolean.class);
            Boolean socialLoginYn = claims.get("socialLoginYn", Boolean.class);

        // AuthUser(Principal) 생성
        AuthUser authUser = AuthUser.builder()
                .memberId(memberId)
                .adminYn(adminYn != null && adminYn)
                .socialLoginYn(socialLoginYn != null && socialLoginYn)
                .build();

        // 권한(Role) 설정
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority(
                authUser.isAdminYn() ? "ROLE_ADMIN" : "ROLE_USER"
        );

        // UsernamePasswordAuthenticationToken: Security의 표준 인증 토큰 구현체
        // credentials(비밀번호)는 이미 인증되었으므로 null로.
        return new UsernamePasswordAuthenticationToken(
                authUser,
                null,
                Collections.singletonList(authority)
        );
    }

    /**
     * Claims 파싱 헬퍼 메서드
     * - 만료된 토큰이라도 Claims 정보(누구 것인지 등)가 필요할 때가 있어서
     *   ExpiredJwtException 발생 시에는 Claims를 반환하도록 처리.
     */
    private Claims parseClaims(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(signingKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (ExpiredJwtException e) {
            return e.getClaims();
        }
    }

    /**
     * (옵션) 토큰에서 memberId만 빠르게 추출
     */
    public Long getMemberIdFromToken(String token) {
        Claims claims = parseClaims(token);
        Number memberIdNum = claims.get("memberId", Number.class);
        return memberIdNum != null ? memberIdNum.longValue() : null;
    }
}
