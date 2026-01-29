package com.groo.api.domain.auth.controller;

import com.groo.api.domain.auth.dto.AuthMeResponse;
import com.groo.api.domain.auth.service.AuthService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.api.global.security.jwt.JwtTokenProvider;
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
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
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
}
