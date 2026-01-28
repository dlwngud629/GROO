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
    public String createRefreshToken(Long memberId, Long expiration) {
        // 1. 보안성이 높은 Random UUID로 토큰 값 생성
        String tokenValue = UUID.randomUUID().toString();

        // 2. Redis 엔티티 생성
        RefreshToken refreshToken = RefreshToken.builder()
                .memberId(memberId)
                .tokenValue(tokenValue)
                .expiration(expiration)
                .build();

        // 3. Redis에 저장
        refreshTokenRepository.save(refreshToken);
        log.info("Refresh Token 생성 완료: memberId={}, tokenValue={}", memberId, tokenValue);

        return tokenValue;
    }

    /**
     * Refresh Token 검증
     *
     * [로직 설명]
     * 1. Redis에서 토큰 값으로 조회를 시도.
     * 2. 없으면 -> "토큰이 없습니다(로그인 필요)" 예외 발생
     * 3. 있는데 만료시간 지났으면 -> "만료되었습니다(로그인 필요)" 예외 발생 + 삭제
     * 4. 다 통과하면 -> 토큰 엔티티 반환
     *
     * @param tokenValue UUID 토큰값
     * @return 검증된 RefreshToken Entity
     * @throws UnauthorizedException 토큰이 존재하지 않거나 만료된 경우
     */
    public RefreshToken validateRefreshToken(String tokenValue) {
        RefreshToken refreshToken = refreshTokenRepository.findById(tokenValue)
                .orElseThrow(() -> {
                    log.warn("존재하지 않는 Refresh Token 요청: {}", tokenValue);
                    return new UnauthorizedException(ErrorCode.REFRESH_TOKEN_NOT_FOUND);
                });

        if (refreshToken.isExpired()) {
            log.warn("만료된 Refresh Token 발견: memberId={}, tokenValue={}",
                    refreshToken.getMemberId(), tokenValue);
            refreshTokenRepository.deleteById(tokenValue); // 쓰레기 데이터 정리
            throw new UnauthorizedException(ErrorCode.REFRESH_TOKEN_EXPIRED);
        }

        return refreshToken;
    }

    /**
     * Refresh Token 회전 (Rotation)
     *
     * [왜 필요한가요?]
     * - Refresh Token 유효기간(2주).
     * - 만약 털리면 2주 동안 해커가 내 행세를 할 수 있음.
     * - 이를 막기 위해 "토큰을 한 번 쓰면 버리고 새 걸로 교환"해주는 방식.
     * - 해커가 훔친 토큰을 쓰려고 해도, 진짜 주인이 이미 새 걸로 바꿨다면
     *   해커의 토큰은 '없는 토큰'이 되어 막히게 됨.
     *
     * @param oldTokenValue 기존 토큰값
     * @param expiration 새로운 만료 시간
     * @return 새로운 UUID 토큰값
     */
    @Transactional
    public String rotateRefreshToken(String oldTokenValue, Long expiration) {
        // 1. 기존 토큰 검증 (유효한지 확인)
        RefreshToken oldToken = validateRefreshToken(oldTokenValue);

        // 2. 기존 토큰 삭제 (이제 못 씀)
        refreshTokenRepository.deleteById(oldTokenValue);

        // 3. 새 토큰 발급 (같은 회원 ID로)
        String newTokenValue = createRefreshToken(oldToken.getMemberId(), expiration);

        log.info("Refresh Token 회전 완료: memberId={}, old={}, new={}",
                oldToken.getMemberId(), oldTokenValue, newTokenValue);

        return newTokenValue;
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
