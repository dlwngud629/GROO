package com.groo.api.domain.auth.service;

import com.groo.api.domain.auth.dto.AuthMeResponse;
import com.groo.api.domain.auth.dto.LoginRequest;
import com.groo.api.domain.auth.dto.LoginResponse;
import com.groo.api.global.security.jwt.JwtTokenProvider;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.entity.MemberIdentity;
import com.groo.domain.member.repository.MemberRepository;
import com.groo.domain.token.service.RefreshTokenService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @InjectMocks
    private AuthService authService;

    @Mock
    private MemberRepository memberRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtTokenProvider jwtTokenProvider;

    @Mock
    private RefreshTokenService refreshTokenService;

    @Test
    @DisplayName("로그인 성공: 유효한 이메일과 비밀번호 입력 시 토큰을 반환한다.")
    void login_Success() {
        // given
        String email = "test@groo.com";
        String password = "password123!";
        String encodedPassword = "encodedPassword";
        Long memberId = 1L;

        LoginRequest request = new LoginRequest();
        ReflectionTestUtils.setField(request, "email", email);
        ReflectionTestUtils.setField(request, "password", password);

        // Member & Identity Mocking
        Member member = mock(Member.class);
        MemberIdentity memberIdentity = mock(MemberIdentity.class);

        given(member.getMemberId()).willReturn(memberId);
        given(member.getMemberIdentity()).willReturn(memberIdentity);
        given(memberIdentity.getPasswordHash()).willReturn(encodedPassword);

        given(memberRepository.findByMemberIdentity_Email(email)).willReturn(Optional.of(member));
        given(passwordEncoder.matches(password, encodedPassword)).willReturn(true);
        given(jwtTokenProvider.createAccessToken(member)).willReturn("accessToken");
        given(refreshTokenService.createRefreshToken(eq(memberId), any())).willReturn("refreshToken");

        // when
        LoginResponse response = authService.login(request);

        // then
        assertThat(response.getAccessToken()).isEqualTo("accessToken");
        assertThat(response.getRefreshToken()).isEqualTo("refreshToken");
        assertThat(response.getGrantType()).isEqualTo("Bearer");
        
        verify(memberRepository).findByMemberIdentity_Email(email);
        verify(refreshTokenService).createRefreshToken(eq(memberId), any());
    }

    @Test
    @DisplayName("로그인 실패: 존재하지 않는 이메일 입력 시 예외가 발생한다.")
    void login_Fail_MemberNotFound() {
        // given
        String email = "wrong@groo.com";
        String password = "password123!";

        LoginRequest request = new LoginRequest();
        ReflectionTestUtils.setField(request, "email", email);
        ReflectionTestUtils.setField(request, "password", password);

        given(memberRepository.findByMemberIdentity_Email(email)).willReturn(Optional.empty());

        // when & then
        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(BasicException.class)
                .extracting("errorCode")
                .isEqualTo(ErrorCode.MEMBER_NOT_FOUND);
    }

    @Test
    @DisplayName("로그인 실패: 비밀번호 불일치 시 예외가 발생한다.")
    void login_Fail_PasswordMismatch() {
        // given
        String email = "test@groo.com";
        String password = "wrongPassword";
        String encodedPassword = "encodedPassword";

        LoginRequest request = new LoginRequest();
        ReflectionTestUtils.setField(request, "email", email);
        ReflectionTestUtils.setField(request, "password", password);

        Member member = mock(Member.class);
        MemberIdentity memberIdentity = mock(MemberIdentity.class);

        given(member.getMemberIdentity()).willReturn(memberIdentity);
        given(memberIdentity.getPasswordHash()).willReturn(encodedPassword);
        
        given(memberRepository.findByMemberIdentity_Email(email)).willReturn(Optional.of(member));
        given(passwordEncoder.matches(password, encodedPassword)).willReturn(false);

        // when & then
        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(BasicException.class)
                .extracting("errorCode")
                .isEqualTo(ErrorCode.MEMBER_PASSWORD_MISMATCH);
    }

    @Test
    @DisplayName("내 정보 조회 성공: 존재하는 회원 ID로 조회 시 정보를 반환한다.")
    void getAuthMe_Success() {
        // given
        Long memberId = 1L;
        Member member = mock(Member.class);
        MemberIdentity identity = mock(MemberIdentity.class);

        given(member.getMemberId()).willReturn(memberId);
        given(member.getNickname()).willReturn("testUser");
        given(member.getAdminYn()).willReturn("N");
        given(member.getMemberIdentity()).willReturn(identity);
        given(identity.getEmail()).willReturn("test@groo.com");
        given(identity.getSocialLoginYn()).willReturn("N");

        given(memberRepository.findById(memberId)).willReturn(Optional.of(member));

        // when
        AuthMeResponse response = authService.getAuthMe(memberId);

        // then
        assertThat(response.getMemberId()).isEqualTo(memberId);
        assertThat(response.getEmail()).isEqualTo("test@groo.com");
        assertThat(response.getNickname()).isEqualTo("testUser");
        assertThat(response.getSocialLoginYn()).isFalse();
        assertThat(response.getAdminYn()).isFalse();
    }

    @Test
    @DisplayName("내 정보 조회 실패: 존재하지 않는 회원 ID로 조회 시 예외가 발생한다.")
    void getAuthMe_Fail_MemberNotFound() {
        // given
        Long memberId = 999L;
        given(memberRepository.findById(memberId)).willReturn(Optional.empty());

        // when & then
        assertThatThrownBy(() -> authService.getAuthMe(memberId))
                .isInstanceOf(BasicException.class)
                .extracting("errorCode")
                .isEqualTo(ErrorCode.MEMBER_NOT_FOUND);
    }

    @Test
    @DisplayName("로그아웃 성공: 리프레시 토큰이 있으면 삭제 로직을 호출한다.")
    void logout_Success() {
        // given
        String refreshToken = "valid_refresh_token";

        // when
        authService.logout(refreshToken);

        // then
        verify(refreshTokenService).deleteRefreshToken(refreshToken);
    }

    @Test
    @DisplayName("로그아웃: 리프레시 토큰이 없으면(null) 삭제 로직을 호출하지 않는다.")
    void logout_NoToken_Null() {
        // given
        String refreshToken = null;

        // when
        authService.logout(refreshToken);

        // then
        verifyNoInteractions(refreshTokenService);
    }

    @Test
    @DisplayName("로그아웃: 리프레시 토큰이 비어있으면(blank) 삭제 로직을 호출하지 않는다.")
    void logout_NoToken_Blank() {
        // given
        String refreshToken = "   ";

        // when
        authService.logout(refreshToken);

        // then
        verifyNoInteractions(refreshTokenService);
    }

    @Test
    @DisplayName("토큰 재발급 성공: 유효한 리프레시 토큰으로 요청 시 새로운 토큰 쌍을 반환한다.")
    void refresh_Success() {
        // given
        String oldRefreshToken = "old_token";
        String newRefreshToken = "new_token";
        String newAccessToken = "new_access_token";
        Long memberId = 1L;

        com.groo.domain.token.entity.RefreshToken refreshTokenEntity = 
            com.groo.domain.token.entity.RefreshToken.builder()
                .memberId(memberId)
                .tokenValue(oldRefreshToken)
                .build();

        Member member = mock(Member.class);

        given(refreshTokenService.validateRefreshToken(oldRefreshToken)).willReturn(refreshTokenEntity);
        given(refreshTokenService.rotateRefreshToken(eq(oldRefreshToken), any())).willReturn(newRefreshToken);
        given(memberRepository.findById(memberId)).willReturn(Optional.of(member));
        given(jwtTokenProvider.createAccessToken(member)).willReturn(newAccessToken);

        // when
        LoginResponse response = authService.refresh(oldRefreshToken);

        // then
        assertThat(response.getAccessToken()).isEqualTo(newAccessToken);
        assertThat(response.getRefreshToken()).isEqualTo(newRefreshToken);
        verify(refreshTokenService).rotateRefreshToken(eq(oldRefreshToken), any());
    }
}