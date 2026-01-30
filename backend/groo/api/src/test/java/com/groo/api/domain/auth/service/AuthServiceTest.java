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
        
        // RefreshToken Entity Mocking
        com.groo.domain.token.entity.RefreshToken mockRefreshToken = 
            com.groo.domain.token.entity.RefreshToken.builder()
                .memberId(memberId)
                .tokenValue("refreshToken")
                .build();

        given(member.getMemberId()).willReturn(memberId);
        given(member.getMemberIdentity()).willReturn(memberIdentity);
        given(memberIdentity.getPasswordHash()).willReturn(encodedPassword);

        given(memberRepository.findByMemberIdentity_Email(email)).willReturn(Optional.of(member));
        given(passwordEncoder.matches(password, encodedPassword)).willReturn(true);
        given(jwtTokenProvider.createAccessToken(member)).willReturn("accessToken");
        // createRefreshToken이 Entity를 반환하도록 수정
        given(refreshTokenService.createRefreshToken(eq(memberId), any())).willReturn(mockRefreshToken);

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
    
    // ... (중간 생략) ...

    @Test
    @DisplayName("토큰 재발급 성공: 유효한 리프레시 토큰으로 요청 시 새로운 토큰 쌍을 반환한다.")
    void refresh_Success() {
        // given
        String oldRefreshToken = "old_token";
        String newRefreshTokenValue = "new_token"; // 변수명 변경 (값)
        String newAccessToken = "new_access_token";
        Long memberId = 1L;

        // 새로운 토큰 엔티티 생성
        com.groo.domain.token.entity.RefreshToken newRefreshTokenEntity = 
            com.groo.domain.token.entity.RefreshToken.builder()
                .memberId(memberId)
                .tokenValue(newRefreshTokenValue)
                .build();

        Member member = mock(Member.class);

        // rotateRefreshToken이 Entity를 반환하도록 수정
        given(refreshTokenService.rotateRefreshToken(eq(oldRefreshToken), any())).willReturn(newRefreshTokenEntity);
        // validateRefreshToken은 더 이상 호출되지 않으므로 제거하거나 그대로 둬도 무관하지만, 깔끔하게 제거.
        
        given(memberRepository.findById(memberId)).willReturn(Optional.of(member));
        given(jwtTokenProvider.createAccessToken(member)).willReturn(newAccessToken);

        // when
        LoginResponse response = authService.refresh(oldRefreshToken);

        // then
        assertThat(response.getAccessToken()).isEqualTo(newAccessToken);
        assertThat(response.getRefreshToken()).isEqualTo(newRefreshTokenValue);
        verify(refreshTokenService).rotateRefreshToken(eq(oldRefreshToken), any());
    }
}