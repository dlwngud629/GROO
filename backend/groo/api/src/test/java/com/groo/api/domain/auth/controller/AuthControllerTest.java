package com.groo.api.domain.auth.controller;

import com.groo.api.domain.auth.dto.AuthMeResponse;
import com.groo.api.domain.auth.dto.LoginResponse;
import com.groo.api.domain.auth.service.AuthService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.api.global.security.jwt.JwtTokenProvider;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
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

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private JwtTokenProvider jwtTokenProvider;

    @Test
    @DisplayName("내 정보 조회 성공")
    void getMe_Success() throws Exception {
        // given
        Long memberId = 1L;
        // AuthUser 생성 시 boolean 값 사용 (DB Y/N은 Service/Entity Layer에서 이미 변환됨)
        AuthUser authUser = AuthUser.of(memberId, false, false);

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                authUser, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        AuthMeResponse response = AuthMeResponse.builder()
                .memberId(memberId)
                .email("test@groo.com")
                .nickname("테스트유저")
                .adminYn(false)       // Service가 이미 Y/N -> false로 변환해서 줌
                .socialLoginYn(false) // Service가 이미 Y/N -> false로 변환해서 줌
                .build();

        given(authService.getAuthMe(memberId)).willReturn(response);

        // when & then
        mockMvc.perform(get("/api/v1/auth/me"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.data.memberId").value(memberId))
                .andExpect(jsonPath("$.data.email").value("test@groo.com"))
                .andExpect(jsonPath("$.data.adminYn").value(false));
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
                .andExpect(cookie().maxAge("refreshToken", 0)) // 쿠키 만료 확인
                .andExpect(cookie().value("refreshToken", "")); // 값 초기화 확인
    }

    @Test
    @DisplayName("로그아웃 성공 - 쿠키가 없는 경우에도 정상 응답")
    void logout_Success_NoCookie() throws Exception {
        // when & then
        mockMvc.perform(post("/api/v1/auth/logout"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(cookie().maxAge("refreshToken", 0)); // 쿠키 만료 명령은 여전히 내려와야 함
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
                .andExpect(cookie().value("refreshToken", newRefreshToken))
                .andExpect(cookie().httpOnly("refreshToken", true));
    }

    @Test
    @DisplayName("토큰 재발급 실패 - 쿠키가 없는 경우 400 에러")
    void refresh_Fail_NoCookie() throws Exception {
        // when & then
        mockMvc.perform(post("/api/v1/auth/refresh"))
                .andDo(print())
                .andExpect(status().isBadRequest());
    }
}
