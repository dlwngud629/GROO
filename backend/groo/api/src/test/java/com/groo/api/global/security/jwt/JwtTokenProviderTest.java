package com.groo.api.global.security.jwt;

import com.groo.api.global.security.context.AuthUser;
import com.groo.common.exception.UnauthorizedException;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.entity.MemberIdentity;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;

import java.lang.reflect.Field;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JwtTokenProviderTest {

    @InjectMocks
    private JwtTokenProvider jwtTokenProvider;

    @Mock
    private JwtProperties jwtProperties;

    private Member member;
    private final String SECRET_KEY = "test-secret-key-must-be-at-least-32-bytes-long"; // 32자 이상

    @BeforeEach
    void setUp() throws Exception {
        // 1. JwtProperties Mocking
        when(jwtProperties.getSecretKey()).thenReturn(SECRET_KEY);
        when(jwtProperties.getAccessTokenExpiration()).thenReturn(1000L * 60 * 15); // 15분
        when(jwtProperties.getIssuer()).thenReturn("groo-test");

        // 2. JwtTokenProvider 초기화 (SecretKey 생성)
        jwtTokenProvider.init();

        // 3. 테스트용 Member 객체 생성 (Reflection 활용하여 ID 주입)
        member = Member.builder()
                .nickname("테스트유저")
                .adminYn("N")
                .build();

        // Member ID 주입 (JPA 없이 테스트하므로 리플렉션 사용)
        Field memberIdField = Member.class.getDeclaredField("memberId");
        memberIdField.setAccessible(true);
        memberIdField.set(member, 1L);
        
        // MemberIdentity 주입
        MemberIdentity identity = MemberIdentity.builder()
                .member(member)
                .socialLoginYn("N")
                .email("test@groo.com")
                .build();
                
        Field identityField = Member.class.getDeclaredField("memberIdentity");
        identityField.setAccessible(true);
        identityField.set(member, identity);
    }

    @Test
    @DisplayName("Access Token 생성 및 검증 성공")
    void createAndValidateToken_Success() {
        // given
        String token = jwtTokenProvider.createAccessToken(member);

        // when
        boolean isValid = jwtTokenProvider.validateToken(token);

        // then
        assertThat(token).isNotNull();
        assertThat(isValid).isTrue();
    }

    @Test
    @DisplayName("토큰에서 인증 정보(Authentication) 추출 성공")
    void getAuthentication_Success() {
        // given
        String token = jwtTokenProvider.createAccessToken(member);

        // when
        Authentication authentication = jwtTokenProvider.getAuthentication(token);
        AuthUser authUser = (AuthUser) authentication.getPrincipal();

        // then
        assertThat(authUser.getMemberId()).isEqualTo(1L);
        assertThat(authUser.isSocialLoginYn()).isFalse();
        assertThat(authUser.isAdminYn()).isFalse();
        assertThat(authentication.getAuthorities()).extracting("authority").containsExactly("ROLE_USER");
    }
    
    @Test
    @DisplayName("잘못된 서명(SecretKey)으로 검증 시 예외 발생")
    void validateToken_InvalidSignature_Fail() {
        // given: 다른 키로 서명된 토큰 생성 (위조)
        // (여기서는 단순하게 문자열 조작으로 흉내)
        String token = jwtTokenProvider.createAccessToken(member) + "fake";

        // when & then
        assertThatThrownBy(() -> jwtTokenProvider.validateToken(token))
                .isInstanceOf(UnauthorizedException.class)
                .hasMessageContaining("유효하지 않은 토큰입니다");
    }
}
