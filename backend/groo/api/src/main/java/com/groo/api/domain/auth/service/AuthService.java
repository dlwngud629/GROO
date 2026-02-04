package com.groo.api.domain.auth.service;

import com.groo.api.domain.auth.dto.LoginRequest;
import com.groo.api.domain.auth.dto.LoginResponse;
import com.groo.api.domain.auth.dto.AuthMeResponse;
import com.groo.api.domain.auth.dto.KakaoLoginRequest;
import com.groo.api.domain.auth.exception.KakaoNeedSignupException;
import com.groo.api.global.kakao.KakaoClient;
import com.groo.api.global.kakao.dto.KakaoUserResponse;
import com.groo.api.global.security.jwt.JwtTokenProvider;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.repository.MemberRepository;
import com.groo.domain.token.entity.RefreshToken;
import com.groo.domain.token.service.RefreshTokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 인증 관련 비즈니스 로직을 처리하는 서비스
 * - 로그인, 로그아웃, 토큰 재발급 등을 담당.
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AuthService {

    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final RefreshTokenService refreshTokenService;
    private final KakaoClient kakaoClient;

    @Value("${jwt.refresh-token-expiration}")
    private Long refreshTokenExpiration;

    /**
     * 카카오 로그인 처리
     * 1. 카카오 토큰으로 사용자 정보 조회 (Provider ID 획득)
     * 2. DB 조회 (Provider Type + ID)
     * 3. 가입된 회원이면 로그인(토큰 발급), 아니면 예외(가입 유도) 발생
     */
    @Transactional
    public LoginResponse loginKakao(KakaoLoginRequest request) {
        // 1. 카카오 API 호출
        KakaoUserResponse kakaoUser = kakaoClient.getUserInfo(request.getAccessToken());
        String providerId = String.valueOf(kakaoUser.getId());
        String email = kakaoUser.getKakaoAccount() != null ? kakaoUser.getKakaoAccount().getEmail() : null;

        // 2. 회원 조회 (KAKAO + ID)
        Member member = memberRepository.findByMemberIdentity_ProviderTypeAndMemberIdentity_ProviderId("KAKAO", providerId)
                .orElseThrow(() -> new KakaoNeedSignupException(email, providerId));

        // 3. 토큰 발급 (로그인 성공)
        String accessToken = jwtTokenProvider.createAccessToken(member);
        String refreshToken = refreshTokenService.createRefreshToken(
                member.getMemberId(),
                refreshTokenExpiration
        ).getTokenValue();

        log.info("카카오 로그인 성공: memberId={}", member.getMemberId());
        return LoginResponse.of(accessToken, refreshToken);
    }

    /**
     * 일반 로그인 처리
     * 1. 이메일로 회원 조회
     * 2. 비밀번호 검증
     * 3. AccessToken 및 RefreshToken 발급
     * 4. RefreshToken Redis 저장
     */
    @Transactional
    public LoginResponse login(LoginRequest request) {
        // 1. 이메일로 회원 조회 (Aggregate Root인 Member를 통해 조회)
        Member member = memberRepository.findByMemberIdentity_Email(request.getEmail())
                .orElseThrow(() -> {
                    log.warn("로그인 실패 - 존재하지 않는 이메일: {}", request.getEmail());
                    return new BasicException(ErrorCode.MEMBER_NOT_FOUND);
                });

        // 2. 비밀번호 검증
        // MemberIdentity가 없는 경우(데이터 무결성 문제)도 방어 로직이 필요할 수 있으나,
        // 회원가입 시 반드시 생성되므로 여기서는 null 체크 생략하고 바로 접근
        String savedPasswordHash = member.getMemberIdentity().getPasswordHash();

        if (!passwordEncoder.matches(request.getPassword(), savedPasswordHash)) {
            log.warn("로그인 실패 - 비밀번호 불일치: memberId={}", member.getMemberId());
            throw new BasicException(ErrorCode.MEMBER_PASSWORD_MISMATCH);
        }

        // 3. 토큰 발급
        String accessToken = jwtTokenProvider.createAccessToken(member);

        // RefreshToken은 Redis에 저장 (Entity 반환)
        String refreshToken = refreshTokenService.createRefreshToken(
                member.getMemberId(),
                refreshTokenExpiration
        ).getTokenValue();

        log.info("로그인 성공: memberId={}, email={}", member.getMemberId(), request.getEmail());

        return LoginResponse.of(accessToken, refreshToken);
    }

    /**
     * 현재 로그인된 사용자 정보 조회 (요약)
     * @param memberId 회원 ID
     * @return 요약된 회원 정보
     */
    public AuthMeResponse getAuthMe(Long memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new BasicException(ErrorCode.MEMBER_NOT_FOUND));

        return AuthMeResponse.from(member);
    }

    /**
     * 로그아웃 처리
     * 1. Redis에 저장된 Refresh Token 삭제
     * 2. (추후 고도화) Access Token 블랙리스트 처리
     *
     * @param refreshToken 클라이언트 쿠키에서 전달받은 리프레시 토큰 값
     */
    @Transactional
    public void logout(String refreshToken) {
        // 토큰이 null이거나 비어있으면 굳이 Redis 탈 필요 없음
        if (refreshToken != null && !refreshToken.isBlank()) {
            refreshTokenService.deleteRefreshToken(refreshToken);
            log.info("로그아웃 성공: Refresh Token 삭제 완료");
        }
    }

    /**
     * 토큰 재발급 (Refresh Token Rotation)
     * 1. 기존 Refresh Token 검증 및 삭제
     * 2. 새로운 Refresh Token 생성 (Redis 저장)
     * 3. 새로운 Access Token 생성
     *
     * @param oldRefreshToken 클라이언트 쿠키에서 전달받은 기존 리프레시 토큰
     * @return 새로운 AccessToken과 RefreshToken을 담은 DTO
     */
    @Transactional
    public LoginResponse refresh(String oldRefreshToken) {
        // 1. Refresh Token 회전 (기존 것 삭제 + 새 것 생성)
        RefreshToken newRefreshTokenEntity = refreshTokenService.rotateRefreshToken(
                oldRefreshToken,
                refreshTokenExpiration
        );

        // 2. 새로운 Access Token 발급을 위한 회원 정보 조회
        Long memberId = newRefreshTokenEntity.getMemberId();

        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new BasicException(ErrorCode.MEMBER_NOT_FOUND));

        String newAccessToken = jwtTokenProvider.createAccessToken(member);

        log.info("토큰 재발급 성공: memberId={}", memberId);

        return LoginResponse.of(newAccessToken, newRefreshTokenEntity.getTokenValue());
    }
}
