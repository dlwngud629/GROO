package com.groo.api.global.security.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.groo.common.error.ErrorCode;
import com.groo.common.response.ApiResult;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * 인증 실패 핸들러 (401 Unauthorized)
 *
 * [역할]
 * - 보호된 리소스에 '인증(로그인)' 없이 접근하려 할 때 스프링 시큐리티에 의해 호출.
 * - 주로 토큰이 없거나, 만료되었거나, 유효하지 않은 경우에 해당.
 *
 * [설계 이유 - 안정성 & 성능]
 * - Spring Security의 기본 동작은 /login 페이지로 리다이렉트하는 것이지만,
 *   우리 프로젝트는 프론트엔드와 분리된 REST API 서버이므로 JSON 응답을 주어야 함.
 * - Filter에서 발생한 구체적인 예외 정보를 request attribute에서 꺼내어 더 정확한 에러 코드를 내려줄 수 있음.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

    private final ObjectMapper objectMapper;

    @Override
    public void commence(
            HttpServletRequest request,
            HttpServletResponse response,
            AuthenticationException authException) throws IOException {

        log.warn("인증 실패(401) 발생: uri={}, message={}",
                request.getRequestURI(), authException.getMessage());

        // 1. 응답 헤더 설정 (JSON 타입, UTF-8)
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");

        // 2. 구체적인 에러 코드 결정
        // JwtAuthenticationFilter에서 넘겨준 예외가 있다면 그것을 사용하고, 없으면 기본값 사용
        ErrorCode errorCode = (ErrorCode) request.getAttribute("exception_code");
        if (errorCode == null) {
            errorCode = ErrorCode.UNAUTHORIZED_ACCESS;
        }

        // 3. 공통 응답 규격(ApiResult)에 맞춰 에러 객체 생성
        ApiResult<Void> errorResponse = ApiResult.error(
                String.valueOf(errorCode.getStatus()),
                errorCode.getMessage()
        );

        // 4. Jackson ObjectMapper를 사용하여 객체를 JSON 문자열로 변환 후 응답 바디에 쓰기
        // 효율성: 스트림을 직접 사용하여 불필요한 문자열 생성을 줄인다.
        response.getWriter().write(objectMapper.writeValueAsString(errorResponse));
    }
}
