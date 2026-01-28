package com.groo.api.global.security.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.groo.common.error.ErrorCode;
import com.groo.common.response.ApiResult;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * 인가 실패 핸들러 (403 Forbidden)
 *
 * [역할]
 * - 사용자가 인증은 되었으나(로그인 함), 요청한 리소스에 접근할 권한이 없는 경우 호출.
 * - 예: ROLE_USER가 ROLE_ADMIN 전용 API를 호출할 때.
 *
 * [설계 의도]
 * - 401(누구냐?)과 403(권한없다)을 명확히 구분하여 프론트엔드에서 각각 다른 처리를 할 수 있게.
 * - 프로젝트 전역 에러 코드(ErrorCode.FORBIDDEN_ACCESS)를 활용하여 일관된 메시지를 전달.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAccessDeniedHandler implements AccessDeniedHandler {

    private final ObjectMapper objectMapper;

    @Override
    public void handle(
            HttpServletRequest request,
            HttpServletResponse response,
            AccessDeniedException accessDeniedException) throws IOException {

        log.warn("권한 부족(403) 발생: uri={}, message={}",
                request.getRequestURI(), accessDeniedException.getMessage());

        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");

        ErrorCode errorCode = ErrorCode.FORBIDDEN_ACCESS;

        ApiResult<Void> errorResponse = ApiResult.error(
                String.valueOf(errorCode.getStatus()),
                errorCode.getMessage()
        );

        response.getWriter().write(objectMapper.writeValueAsString(errorResponse));
    }
}
