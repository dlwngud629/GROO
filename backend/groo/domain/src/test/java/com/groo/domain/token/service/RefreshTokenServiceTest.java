package com.groo.domain.token.service;

import com.groo.common.exception.UnauthorizedException;
import com.groo.domain.token.entity.RefreshToken;
import com.groo.domain.token.repository.RefreshTokenRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RefreshTokenServiceTest {

    @InjectMocks
    private RefreshTokenService refreshTokenService;

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    @Test
    @DisplayName("Refresh Token 생성 성공")
    void createRefreshToken_Success() {
        // given
        Long memberId = 1L;
        Long expiration = 1000L;
        RefreshToken mockToken = RefreshToken.builder()
                .memberId(memberId)
                .tokenValue("mock-uuid")
                .expiration(expiration)
                .build();
        
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenReturn(mockToken);

        // when
        RefreshToken result = refreshTokenService.createRefreshToken(memberId, expiration);

        // then
        assertThat(result).isNotNull();
        assertThat(result.getTokenValue()).isEqualTo("mock-uuid");
        // repository.save가 호출되었는지 검증
        verify(refreshTokenRepository, times(1)).save(any(RefreshToken.class));
    }

    @Test
    @DisplayName("Refresh Token 검증 성공")
    void validateRefreshToken_Success() {
        // given
        String tokenValue = "valid-token";
        RefreshToken refreshToken = RefreshToken.builder()
                .memberId(1L)
                .tokenValue(tokenValue)
                .expiration(10000L) // 충분히 긴 시간
                .build();

        when(refreshTokenRepository.findById(tokenValue)).thenReturn(Optional.of(refreshToken));

        // when
        RefreshToken result = refreshTokenService.validateRefreshToken(tokenValue);

        // then
        assertThat(result).isEqualTo(refreshToken);
    }

    @Test
    @DisplayName("존재하지 않는 토큰 검증 시 예외 발생")
    void validateRefreshToken_NotFound_Fail() {
        // given
        String tokenValue = "invalid-token";
        when(refreshTokenRepository.findById(tokenValue)).thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(() -> refreshTokenService.validateRefreshToken(tokenValue))
                .isInstanceOf(UnauthorizedException.class)
                .hasMessageContaining("Refresh Token을 찾을 수 없습니다");
    }
    
    @Test
    @DisplayName("만료된 토큰 검증 시 예외 발생 및 삭제")
    void validateRefreshToken_Expired_Fail() throws InterruptedException {
        // given
        String tokenValue = "expired-token";
        // 만료 시간을 과거(-1초)로 설정하여 강제로 만료시킴
        // 주의: RefreshToken.isExpired()는 LocalDateTime.now()를 쓰므로 
        // 테스트 환경에서 정확한 제어가 어려울 수 있으나, expiration을 -100L로 주면 생성 즉시 만료됨.
        RefreshToken expiredToken = RefreshToken.builder()
                .memberId(1L)
                .tokenValue(tokenValue)
                .expiration(-100L) 
                .build();
                
        when(refreshTokenRepository.findById(tokenValue)).thenReturn(Optional.of(expiredToken));

        // when & then
        assertThatThrownBy(() -> refreshTokenService.validateRefreshToken(tokenValue))
                .isInstanceOf(UnauthorizedException.class)
                .hasMessageContaining("Refresh Token이 만료되었습니다");
        
        // 만료된 토큰은 삭제되어야 함
        verify(refreshTokenRepository, times(1)).deleteById(tokenValue);
    }

    @Test
    @DisplayName("Refresh Token 회전(Rotation) 성공")
    void rotateRefreshToken_Success() {
        // given
        String oldTokenValue = "old-token";
        Long memberId = 1L;
        Long expiration = 10000L;

        RefreshToken oldToken = RefreshToken.builder()
                .memberId(memberId)
                .tokenValue(oldTokenValue)
                .expiration(expiration)
                .build();

        RefreshToken newToken = RefreshToken.builder()
                .memberId(memberId)
                .tokenValue("new-token")
                .expiration(expiration)
                .build();

        when(refreshTokenRepository.findById(oldTokenValue)).thenReturn(Optional.of(oldToken));
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenReturn(newToken);

        // when
        RefreshToken result = refreshTokenService.rotateRefreshToken(oldTokenValue, expiration);

        // then
        assertThat(result.getTokenValue()).isEqualTo("new-token");
        assertThat(result.getMemberId()).isEqualTo(memberId);
        
        // 기존 토큰 삭제 및 새 토큰 저장이 호출되었는지 검증
        verify(refreshTokenRepository, times(1)).deleteById(oldTokenValue);
        verify(refreshTokenRepository, times(1)).save(any(RefreshToken.class));
    }
}
