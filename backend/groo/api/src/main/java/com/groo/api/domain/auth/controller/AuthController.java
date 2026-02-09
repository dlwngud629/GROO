package com.groo.api.domain.auth.controller;

import com.groo.api.domain.auth.dto.AuthMeResponse;
import com.groo.api.domain.auth.dto.EmailSendRequest;
import com.groo.api.domain.auth.dto.EmailVerifyRequest;
import com.groo.api.domain.auth.dto.LoginRequest;
import com.groo.api.domain.auth.dto.LoginResponse;
import com.groo.api.domain.auth.service.AuthService;
import com.groo.api.domain.auth.service.EmailVerificationService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.common.response.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;


import com.groo.api.domain.auth.dto.KakaoLoginRequest;

/**
 * 인증 관련 API 컨트롤러
 */
@Tag(name = "Auth", description = "인증 관련 API (로그인, 로그아웃, 토큰 재발급 등)")
@Slf4j
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;
    private final EmailVerificationService emailVerificationService;

    // Refresh Token 쿠키 이름
    private static final String REFRESH_TOKEN_COOKIE_NAME = "refreshToken";
    // Refresh Token 쿠키 만료 시간 (14일) - 초 단위
    private static final int REFRESH_TOKEN_COOKIE_MAX_AGE = 14 * 24 * 60 * 60;

    /**
     * 카카오 로그인 API
     * [POST] /api/v1/auth/login/kakao
     * - 카카오 Access Token을 받아 검증 후 로그인 또는 가입 유도(409)
     */
    @Operation(summary = "카카오 로그인", description = "카카오 Access Token을 이용하여 로그인합니다. 미가입 회원이면 409 Conflict와 함께 가입 정보를 반환합니다.")
    @PostMapping("/login/kakao")
    public ResponseEntity<ApiResult<LoginResponse>> loginKakao(
            @Valid @RequestBody KakaoLoginRequest request,
            HttpServletResponse response) {
        LoginResponse loginResponse = authService.loginKakao(request);
        // Refresh Token을 HttpOnly Cookie로 설정
        setRefreshTokenCookie(response, loginResponse.getRefreshToken());
        return ResponseEntity.ok(ApiResult.success("카카오 로그인 성공", loginResponse));
    }

    /**
     * 일반 로그인 API
     * [POST] /api/v1/auth/login
     * - AccessToken은 Body로 반환
     * - RefreshToken은 HttpOnly Cookie로 반환
     */
    @Operation(summary = "일반 로그인", description = "이메일과 비밀번호를 이용해 로그인합니다. Access Token은 바디로, Refresh Token은 HttpOnly 쿠키로 반환됩니다.")
    @PostMapping("/login")
    public ResponseEntity<ApiResult<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response) {
        LoginResponse loginResponse = authService.login(request);
        // Refresh Token을 HttpOnly Cookie로 설정
        setRefreshTokenCookie(response, loginResponse.getRefreshToken());
        return ResponseEntity.ok(ApiResult.success("로그인 성공", loginResponse));

    }



    /**
     * 현재 로그인 사용자 정보 조회
     * [GET] /api/v1/auth/me
     */
    @Operation(summary = "현재 로그인 사용자 정보 조회", description = "토큰을 통해 현재 로그인한 사용자의 간단한 정보를 조회합니다.")
    @GetMapping("/me")
    public ResponseEntity<ApiResult<AuthMeResponse>> getMe(@AuthenticationPrincipal AuthUser authUser) {
        AuthMeResponse response = authService.getAuthMe(authUser.getMemberId());
        return ResponseEntity.ok(ApiResult.success("사용자 정보 조회 성공", response));
    }

    /**
     * 로그아웃 API
     * [POST] /api/v1/auth/logout
     * - Redis Refresh Token 삭제
     * - 클라이언트 쿠키 만료 처리
     */
    @Operation(summary = "로그아웃", description = "로그아웃을 수행하고 Refresh Token을 무효화합니다.")
    @PostMapping("/logout")
    public ResponseEntity<ApiResult<Void>> logout(
            @CookieValue(name = REFRESH_TOKEN_COOKIE_NAME, required = false) String refreshToken,
            HttpServletResponse response) {
        // 1. 서비스 로그아웃 처리 (Redis 토큰 삭제)
        authService.logout(refreshToken);
        // 2. 쿠키 만료 처리 (MaxAge = 0)
        expireRefreshTokenCookie(response);
        return ResponseEntity.ok(ApiResult.success("로그아웃 성공", null));
    }



    /**
     * 토큰 재발급 API
     * [POST] /api/v1/auth/refresh
     * - Refresh Token Rotation 적용
     * - 새로운 Access Token (Body) + 새로운 Refresh Token (Cookie) 반환
     */
    @Operation(summary = "토큰 재발급", description = "쿠키의 Refresh Token을 이용해 새로운 Access/Refresh 토큰 쌍을 발급받습니다. (RTR 적용)")
    @PostMapping("/refresh")
    public ResponseEntity<ApiResult<LoginResponse>> refresh(
            @CookieValue(name = REFRESH_TOKEN_COOKIE_NAME) String refreshToken,
            HttpServletResponse response) {
        LoginResponse loginResponse = authService.refresh(refreshToken);
        // 새로운 Refresh Token을 HttpOnly Cookie로 설정 (Rotation)
        setRefreshTokenCookie(response, loginResponse.getRefreshToken());
        return ResponseEntity.ok(ApiResult.success("토큰 재발급 성공", loginResponse));

    }

    /**
     * 이메일 인증 코드 발송
     * [POST] /api/v1/auth/email/send
     */
    @Operation(summary = "이메일 인증 코드 발송", description = "회원가입용 이메일 인증 코드를 발송합니다.")
    @PostMapping("/email/send")
    public ResponseEntity<ApiResult<Void>> sendEmailVerification(@Valid @RequestBody EmailSendRequest request) {
        emailVerificationService.sendVerificationCode(request.getEmail());
        return ResponseEntity.ok(ApiResult.success("인증 코드가 전송되었습니다.", null));
    }

    /**
     * 이메일 인증 코드 검증
     * [POST] /api/v1/auth/email/verify
     */
    @Operation(summary = "이메일 인증 코드 검증", description = "발송된 이메일 인증 코드를 검증합니다.")
    @PostMapping("/email/verify")
    public ResponseEntity<ApiResult<Void>> verifyEmailCode(@Valid @RequestBody EmailVerifyRequest request) {
        emailVerificationService.verifyCode(request.getEmail(), request.getCode());
        return ResponseEntity.ok(ApiResult.success("이메일 인증이 완료되었습니다.", null));
    }

    /**
     * Refresh Token 쿠키 설정 유틸 메서드
     */
    private void setRefreshTokenCookie(HttpServletResponse response, String refreshToken) {
        Cookie cookie = new Cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken);
        cookie.setHttpOnly(true);  // XSS 공격 방지
        cookie.setSecure(false);    // HTTPS에서만 전송 (개발 환경이 http라면 false로 변경 필요할 수 있음)
        cookie.setPath("/");       // 모든 경로에서 쿠키 전송
        cookie.setMaxAge(REFRESH_TOKEN_COOKIE_MAX_AGE);
        // SameSite 설정은 Spring Boot 버전에 따라 Cookie 클래스 지원 여부가 다를 수 있음.
        // 필요 시 ResponseHeader에 직접 추가해야 함. 여기서는 기본 설정 사용.
        response.addCookie(cookie);
    }

    /**
     * Refresh Token 쿠키 만료(삭제) 처리
     */
    private void expireRefreshTokenCookie(HttpServletResponse response) {
        Cookie cookie = new Cookie(REFRESH_TOKEN_COOKIE_NAME, "");
        cookie.setHttpOnly(true);
        cookie.setSecure(false);
        cookie.setPath("/");
        cookie.setMaxAge(0); // 즉시 만료
        response.addCookie(cookie);
    }

}
