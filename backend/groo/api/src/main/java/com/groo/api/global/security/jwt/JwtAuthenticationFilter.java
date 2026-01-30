package com.groo.api.global.security.jwt;

import com.groo.api.global.security.context.AuthUser;
import com.groo.common.exception.UnauthorizedException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * JWT 인증 필터
 *
 * [역할]
 * - HTTP 요청이 들어올 때마다 헤더에서 토큰을 꺼내 검증.
 * - 유효한 토큰이면 SecurityContext에 인증 정보를 심어주고, 아니면 그냥 통과.
 *   (인증이 없는 상태로 통과되면, SecurityConfig에서 설정한 권한 규칙에 의해 나중에 막힘.)
 *
 * [안정성]
 * - OncePerRequestFilter: 한 요청당 딱 한 번만 실행됨을 보장. (서블릿 포워딩 시 중복 실행 방지)
 * - 예외 처리: 인증 과정에서 예외가 발생하면 SecurityContext를 확실히 비워서(clearContext)
 *   혹시라도 잘못된 인증 정보가 남는 것을 방지.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;

    private static final String AUTHORIZATION_HEADER = "Authorization";
    private static final String BEARER_PREFIX = "Bearer ";

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        try {
            // 1. Request Header에서 토큰 추출
            String token = resolveToken(request);

            // 2. 토큰이 있고 유효한지 검증
            if (StringUtils.hasText(token) && jwtTokenProvider.validateToken(token)) {
                // 3. 인증 객체(Authentication) 생성
                Authentication authentication = jwtTokenProvider.getAuthentication(token);

                // 4. SecurityContext에 저장 (이제 Spring Security는 이 사용자를 로그인한 것으로 간주)
                SecurityContextHolder.getContext().setAuthentication(authentication);

                AuthUser authUser = (AuthUser) authentication.getPrincipal();
                log.debug("JWT 인증 성공: memberId={}, uri={}",
                        authUser.getMemberId(), request.getRequestURI());
            }

        } catch (UnauthorizedException e) {
            // 토큰 만료 등의 명시적인 인증 에러 발생 시
            log.warn("JWT 인증 실패: code={}, message={}, uri={}",
                    e.getErrorCode().getStatus(), e.getMessage(), request.getRequestURI());
            // 중요: 컨텍스트를 비워야 함
            SecurityContextHolder.clearContext();
            // 여기서 response를 직접 보내지 않고, ExceptionTranslationFilter(EntryPoint)로 넘김.
            request.setAttribute("exception", e);

        } catch (Exception e) {
            log.error("JWT 인증 처리 중 예상치 못한 에러: ", e);
            SecurityContextHolder.clearContext();
            request.setAttribute("exception", e);
        }

        // 5. 다음 필터로 진행
        filterChain.doFilter(request, response);
    }

    /**
     * Request Header에서 토큰 추출
     * - "Authorization: Bearer <token>" 형태에서 <token>만 추출.
     */
    private String resolveToken(HttpServletRequest request) {
        String bearerToken = request.getHeader(AUTHORIZATION_HEADER);

        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith(BEARER_PREFIX)) {
            return bearerToken.substring(BEARER_PREFIX.length());
        }

        return null;
    }
}
