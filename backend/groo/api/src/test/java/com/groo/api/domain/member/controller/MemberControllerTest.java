package com.groo.api.domain.member.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.groo.api.domain.auth.dto.EmailSendRequest;
import com.groo.api.domain.auth.dto.EmailVerifyRequest;
import com.groo.api.domain.member.dto.*;
import com.groo.api.domain.member.service.MemberApiService;
import com.groo.api.global.security.context.AuthUser;
import com.groo.api.global.security.jwt.JwtTokenProvider;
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
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.Collections;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(MemberController.class)
@AutoConfigureMockMvc(addFilters = false)
class MemberControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private MemberApiService memberApiService;

    @MockitoBean
    private JwtTokenProvider jwtTokenProvider;

    @Test
    @DisplayName("비밀번호 재설정 요청 성공")
    void requestPasswordReset_Success() throws Exception {
        // given
        EmailSendRequest request = EmailSendRequest.builder()
                .email("test@groo.com")
                .build();

        // when & then
        mockMvc.perform(post("/api/v1/members/password/reset/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"));

        verify(memberApiService).requestPasswordReset("test@groo.com");
    }

    @Test
    @DisplayName("비밀번호 재설정 인증 성공")
    void verifyPasswordReset_Success() throws Exception {
        // given
        EmailVerifyRequest request = EmailVerifyRequest.builder()
                .email("test@groo.com")
                .code("123456")
                .build();

        // when & then
        mockMvc.perform(post("/api/v1/members/password/reset/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"));

        verify(memberApiService).verifyPasswordReset("test@groo.com", "123456");
    }

    @Test
    @DisplayName("비밀번호 최종 재설정 성공")
    void confirmPasswordReset_Success() throws Exception {
        // given
        PasswordResetConfirmRequest request = PasswordResetConfirmRequest.builder()
                .email("test@groo.com")
                .newPassword("newPass123!")
                .build();

        // when & then
        mockMvc.perform(patch("/api/v1/members/password/reset")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"));

        verify(memberApiService).confirmPasswordReset(any(PasswordResetConfirmRequest.class));
    }

    @Test
    @DisplayName("내 정보 조회 성공 (마이페이지)")
    void getMyProfile_Success() throws Exception {
        // given
        Long memberId = 1L;
        AuthUser authUser = AuthUser.of(memberId, false, false);

        // SecurityContext에 인증 정보 설정 (HandlerMethodArgumentResolver가 동작하도록)
        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                authUser, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        MemberResponse response = MemberResponse.builder()
                .memberId(memberId)
                .email("test@groo.com")
                .nickname("테스트유저")
                .birthDate(LocalDate.of(2020, 1, 1))
                .gender("M")
                .region("서울")
                .city("강남구")
                .profileImageUrl("http://example.com/profile.jpg")
                .mileage(100L)
                .socialLoginYn(false)
                .build();

        given(memberApiService.getMember(memberId)).willReturn(response);

        // when & then
        mockMvc.perform(get("/api/v1/members/me"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.data.memberId").value(memberId))
                .andExpect(jsonPath("$.data.mileage").value(100))
                .andExpect(jsonPath("$.data.email").value("test@groo.com"));
    }

    @Test
    @DisplayName("내 정보 수정 성공")
    void updateProfile_Success() throws Exception {
        // given
        Long memberId = 1L;
        AuthUser authUser = AuthUser.of(memberId, false, false);

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                authUser, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        MemberUpdateRequest request = MemberUpdateRequest.builder()
                .nickname("변경닉네임")
                .region("부산")
                .build();

        // when & then
        mockMvc.perform(patch("/api/v1/members/me")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"));

        verify(memberApiService).updateMember(eq(memberId), any(MemberUpdateRequest.class));
    }

    @Test
    @DisplayName("비밀번호 변경 성공")
    void changePassword_Success() throws Exception {
        // given
        Long memberId = 1L;
        AuthUser authUser = AuthUser.of(memberId, false, false);

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                authUser, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        PasswordChangeRequest request = PasswordChangeRequest.builder()
                .currentPassword("oldPassword")
                .newPassword("newPassword")
                .build();

        // when & then
        mockMvc.perform(patch("/api/v1/members/me/password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"));

        verify(memberApiService).changePassword(eq(memberId), any(PasswordChangeRequest.class));
    }

    @Test
    @DisplayName("회원 탈퇴 성공")
    void deleteMember_Success() throws Exception {
        // given
        Long memberId = 1L;
        AuthUser authUser = AuthUser.of(memberId, false, false);

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                authUser, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        MemberDeleteRequest request = MemberDeleteRequest.builder()
                .password("password123!")
                .build();

        // when & then
        mockMvc.perform(delete("/api/v1/members/me")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("SUCCESS"));

        verify(memberApiService).deleteMember(eq(memberId), any(MemberDeleteRequest.class));
    }
}
