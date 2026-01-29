package com.groo.api.domain.auth.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.groo.api.domain.auth.dto.AuthMeResponse;
import com.groo.api.domain.auth.dto.EmailSendRequest;
import com.groo.api.domain.auth.dto.EmailVerifyRequest;
import com.groo.api.domain.auth.dto.LoginResponse;
import com.groo.api.domain.auth.service.AuthService;
import com.groo.api.domain.auth.service.EmailVerificationService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.api.global.security.jwt.JwtTokenProvider;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;

import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private EmailVerificationService emailVerificationService;

    @MockitoBean
    private JwtTokenProvider jwtTokenProvider;

    @Test
    @DisplayName("내 정보 조회 성공")
    void getMe_Success() throws Exception {
        // given
        Long memberId = 1L;
        AuthUser authUser = AuthUser.of(memberId, false, false);

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                authUser, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        AuthMeResponse response = AuthMeResponse.builder()
                .memberId(memberId)
                .email("test@groo.com")
                .nickname("테스트유저")
                .adminYn(false)
                .socialLoginYn(false)
                .build();

        given(authService.getAuthMe(memberId)).willReturn(response);

        // when & then
        mockMvc.perform(get("/api/v1/auth/me"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.data.memberId").value(memberId));
    }

    @Test
    @DisplayName("로그아웃 성공 - 쿠키가 있는 경우")
    void logout_Success() throws Exception {
        // given
        String refreshToken = "valid-refresh-token";
        Cookie requestCookie = new Cookie("refreshToken", refreshToken);

        // when & then
        mockMvc.perform(post("/api/v1/auth/logout")
                        .cookie(requestCookie))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(cookie().maxAge("refreshToken", 0));
    }

    @Test
    @DisplayName("로그아웃 성공 - 쿠키가 없는 경우에도 정상 응답")
    void logout_Success_NoCookie() throws Exception {
        // when & then
        mockMvc.perform(post("/api/v1/auth/logout"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(cookie().maxAge("refreshToken", 0));
    }

    @Test
    @DisplayName("토큰 재발급 성공")
    void refresh_Success() throws Exception {
        // given
        String oldRefreshToken = "old-token";
        String newRefreshToken = "new-token";
        String newAccessToken = "new-access-token";
        Cookie requestCookie = new Cookie("refreshToken", oldRefreshToken);

        LoginResponse response = LoginResponse.of(newAccessToken, newRefreshToken);
        given(authService.refresh(oldRefreshToken)).willReturn(response);

        // when & then
        mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(requestCookie))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.data.accessToken").value(newAccessToken))
                .andExpect(cookie().value("refreshToken", newRefreshToken));
    }

    @Test
    @DisplayName("토큰 재발급 실패 - 쿠키가 없는 경우 400 에러")
    void refresh_Fail_NoCookie() throws Exception {
        mockMvc.perform(post("/api/v1/auth/refresh"))
                .andDo(print())
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("이메일 인증 코드 발송 성공")
    void sendEmailVerification_Success() throws Exception {
        // given
        EmailSendRequest request = new EmailSendRequest();
        ReflectionTestUtils.setField(request, "email", "test@groo.com");

        // when & then
        mockMvc.perform(post("/api/v1/auth/email/send")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"));
    }

    @Test
    @DisplayName("이메일 인증 코드 검증 성공")
    void verifyEmailCode_Success() throws Exception {
        // given
        EmailVerifyRequest request = new EmailVerifyRequest();
        ReflectionTestUtils.setField(request, "email", "test@groo.com");
        ReflectionTestUtils.setField(request, "code", "123456");

        // when & then
        mockMvc.perform(post("/api/v1/auth/email/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"));
    }
}