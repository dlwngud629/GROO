package com.groo.domain.token.service;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.UnauthorizedException;
import com.groo.domain.token.entity.RefreshToken;
import com.groo.domain.token.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Refresh Token 도메인 서비스
 *
 * [역할]
 * - 토큰과 관련된 순수 비즈니스 로직을 담당.
 * - API 모듈의 Controller나 Service에서 Redis에 직접 접근하지 않고,
 *   이 서비스를 통해 안전하게 토큰을 관리하도록 캡슐화.
 * - 'Batch' 모듈에서도 토큰 관련 작업이 필요하다면 이 서비스를 재사용할 수 있음.
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true) // 기본적으로 읽기 전용 트랜잭션 (Redis는 트랜잭션 개념이 조금 다르지만 관례적으로 사용)
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;

    /**
     * Refresh Token 생성 및 저장
     *
     * @param memberId 회원 ID
     * @param expiration 만료 시간 (초 단위)
     * @return 생성된 UUID 토큰값
     */
    @Transactional
    public RefreshToken createRefreshToken(Long memberId, Long expiration) {
        String tokenValue = UUID.randomUUID().toString();
        RefreshToken refreshToken = RefreshToken.builder()
                .memberId(memberId)
                .tokenValue(tokenValue)
                .expiration(expiration)
                .build();
        return refreshTokenRepository.save(refreshToken);
    }

    public RefreshToken validateRefreshToken(String tokenValue) {
        RefreshToken refreshToken = refreshTokenRepository.findById(tokenValue)
                .orElseThrow(() -> {
                    log.warn("존재하지 않는 Refresh Token 요청: {}", tokenValue);
                    return new UnauthorizedException(ErrorCode.REFRESH_TOKEN_NOT_FOUND);
                });

        if (refreshToken.isExpired()) {
            log.warn("만료된 Refresh Token 발견: memberId={}, tokenValue={}",
                    refreshToken.getMemberId(), tokenValue);
            refreshTokenRepository.deleteById(tokenValue); 
            throw new UnauthorizedException(ErrorCode.REFRESH_TOKEN_EXPIRED);
        }

        return refreshToken;
    }

    @Transactional
    public RefreshToken rotateRefreshToken(String oldTokenValue, Long expiration) {
        RefreshToken oldToken = validateRefreshToken(oldTokenValue);
        refreshTokenRepository.deleteById(oldTokenValue);
        RefreshToken newToken = createRefreshToken(oldToken.getMemberId(), expiration);
        log.info("Refresh Token 회전 완료: memberId={}, old={}, new={}",
                oldToken.getMemberId(), oldTokenValue, newToken.getTokenValue());
        return newToken;
    }

    /**
     * Refresh Token 삭제 (로그아웃)
     *
     * @param tokenValue UUID 토큰값
     */
    @Transactional
    public void deleteRefreshToken(String tokenValue) {
        if (refreshTokenRepository.existsById(tokenValue)) {
            refreshTokenRepository.deleteById(tokenValue);
            log.info("Refresh Token 삭제(로그아웃) 완료: tokenValue={}", tokenValue);
        }
    }

    /**
     * 회원의 모든 Refresh Token 삭제 (전체 로그아웃)
     *
     * @param memberId 회원 ID
     */
    @Transactional
    public void deleteAllRefreshTokensByMemberId(Long memberId) {
        refreshTokenRepository.deleteByMemberId(memberId);
        log.info("회원의 모든 기기 강제 로그아웃 완료: memberId={}", memberId);
    }
}
