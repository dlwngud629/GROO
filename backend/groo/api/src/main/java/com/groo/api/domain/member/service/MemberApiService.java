package com.groo.api.domain.member.service;

import com.groo.api.domain.member.dto.KakaoSignupRequest;
import com.groo.api.domain.member.dto.MemberCreateRequest;
import com.groo.api.domain.member.dto.MemberUpdateRequest;
import com.groo.api.domain.member.dto.PasswordChangeRequest;
import com.groo.api.domain.member.dto.PasswordResetConfirmRequest;
import com.groo.api.domain.member.dto.MemberDeleteRequest;
import com.groo.api.domain.member.dto.MemberResponse;
import com.groo.api.domain.auth.service.EmailVerificationService;
import com.groo.api.domain.auth.enums.EmailVerificationPurpose;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.entity.MemberIdentity;
import com.groo.domain.member.repository.MemberRepository;
import com.groo.domain.member.service.MemberService;
import com.groo.domain.token.service.RefreshTokenService;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MemberApiService {

    private final MemberService memberService;
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final StringRedisTemplate redisTemplate;
    private final EmailVerificationService emailVerificationService;
    private final RefreshTokenService refreshTokenService;

    /**
     * 카카오 회원 가입 API 로직
     */
    @Transactional
    public Long registerKakao(KakaoSignupRequest request) {
        // 1. 이미 가입된 이메일인지 확인 (일반/소셜 불문하고 이메일 중복 체크)
        // (참고: 소셜 로그인의 이메일이 신뢰할 수 있다면 바로 연동할 수도 있지만,
        //  여기서는 명시적 가입 절차를 따르므로 중복 시 에러 처리)
        memberService.validateDuplicateEmail(request.getEmail());

        // 2. DTO -> Member Entity 변환
        Member member = Member.builder()
                .nickname(request.getNickname())
                .birthDate(request.getBirthDate())
                .gender(request.getGender())
                .region(request.getRegion())
                .city(request.getCity())
                .profileImageUrl(request.getProfileImageUrl())
                .adminYn("N")
                .build();

        // 3. MemberIdentity 생성 (소셜 정보 포함)
        MemberIdentity identity = MemberIdentity.builder()
                .member(member)
                .email(request.getEmail())
                .passwordHash("SOCIAL_LOGIN") // 비밀번호 없음 (더미 값)
                .socialLoginYn("Y")
                .providerType("KAKAO")
                .providerId(request.getProviderId())
                .build();

        // 4. 도메인 서비스 호출
        return memberService.join(member, identity);
    }

    /**
     * 회원 가입 API 로직
     */
    @Transactional
    public Long register(MemberCreateRequest request) {
        // 0. 이메일 인증 여부 확인 및 소비
        emailVerificationService.checkVerifiedAndConsume(request.getEmail(), EmailVerificationPurpose.SIGNUP);

        // 1. DTO -> Member Entity 변환
        Member member = Member.builder()
                .nickname(request.getNickname())
                .birthDate(request.getBirthDate())
                .gender(request.getGender())
                .region(request.getRegion())
                .city(request.getCity())
                .adminYn("N") // 기본 가입은 관리자 아님
                .build();

        // 2. MemberIdentity 생성 및 양방향 매핑
        MemberIdentity identity = MemberIdentity.builder()
                .member(member)
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .socialLoginYn("N")
                .build();

        // 3. 도메인 서비스 호출
        return memberService.join(member, identity);
    }

    /**
     * 비밀번호 재설정 인증 코드 발송
     */
    public void requestPasswordReset(String email) {
        // 1. 가입된 회원인지 확인 (소셜 로그인 여부 포함)
        Member member = memberRepository.findByMemberIdentity_Email(email)
                .orElseThrow(() -> new BasicException(ErrorCode.MEMBER_NOT_FOUND));

        if ("Y".equals(member.getMemberIdentity().getSocialLoginYn())) {
            throw new BasicException(ErrorCode.SOCIAL_MEMBER_PASSWORD_FORBIDDEN);
        }

        // 2. 인증 코드 발송
        emailVerificationService.sendCode(email, EmailVerificationPurpose.PASSWORD_RESET);
    }

    /**
     * 비밀번호 재설정 인증 코드 검증
     */
    public void verifyPasswordReset(String email, String code) {
        emailVerificationService.verify(email, code, EmailVerificationPurpose.PASSWORD_RESET);
    }

    /**
     * 비밀번호 최종 재설정
     */
    @Transactional
    public void confirmPasswordReset(PasswordResetConfirmRequest request) {
        // 1. 인증 상태 확인 및 소비
        emailVerificationService.checkVerifiedAndConsume(request.getEmail(), EmailVerificationPurpose.PASSWORD_RESET);

        // 2. 회원 정보 조회
        Member member = memberRepository.findByMemberIdentity_Email(request.getEmail())
                .orElseThrow(() -> new BasicException(ErrorCode.MEMBER_NOT_FOUND));

        // 3. 비밀번호 업데이트
        member.getMemberIdentity().changePassword(passwordEncoder.encode(request.getNewPassword()));
    }

    /**
     * 회원 탈퇴
     */
    @Transactional
    public void deleteMember(Long memberId, MemberDeleteRequest request) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new BasicException(ErrorCode.MEMBER_NOT_FOUND));
        MemberIdentity identity = member.getMemberIdentity();

        // 1. 일반 회원인 경우 비밀번호 검증
        if ("N".equals(identity.getSocialLoginYn())) {
            if (request.getPassword() == null || !passwordEncoder.matches(request.getPassword(), identity.getPasswordHash())) {
                throw new BasicException(ErrorCode.MEMBER_PASSWORD_MISMATCH);
            }
        }

        // 2. 전체 로그아웃 (Redis 토큰 삭제)
        refreshTokenService.deleteAllRefreshTokensByMemberId(memberId);

        // 3. 회원 삭제 (Cascade로 자녀 데이터도 삭제됨)
        memberService.deleteMember(member);
    }

    /**
     * 회원 조회 API 로직
     */
    @Transactional(readOnly = true)
    public MemberResponse getMember(Long memberId) {
        Member member = memberService.findMember(memberId);
        return MemberResponse.from(member);
    }

    /**
     * 이메일 중복 확인
     */
    @Transactional(readOnly = true)
    public void checkEmailDuplicate(String email) {
        memberService.validateDuplicateEmail(email);
    }

    /**
     * 닉네임 중복 확인
     */
    @Transactional(readOnly = true)
    public void checkNicknameDuplicate(String nickname) {
        memberService.validateDuplicateNickname(nickname);
    }

    /**
     * 회원 정보 수정
     */
    @Transactional
    public void updateMember(Long memberId, MemberUpdateRequest request) {
        memberService.updateMemberProfile(
                memberId,
                request.getNickname(),
                request.getRegion(),
                request.getCity(),
                request.getProfileImageUrl()
        );
    }

    /**
     * 비밀번호 변경
     */
    @Transactional
    public void changePassword(Long memberId, PasswordChangeRequest request) {
        Member member = memberService.findMember(memberId);
        MemberIdentity identity = member.getMemberIdentity();

        // 1. 소셜 로그인 회원 체크
        if ("Y".equals(identity.getSocialLoginYn())) {
            throw new BasicException(ErrorCode.SOCIAL_MEMBER_PASSWORD_FORBIDDEN);
        }

        // 2. 현재 비밀번호 일치 확인
        if (!passwordEncoder.matches(request.getCurrentPassword(), identity.getPasswordHash())) {
            throw new BasicException(ErrorCode.MEMBER_PASSWORD_MISMATCH);
        }

        // 3. 새 비밀번호 암호화 및 변경
        identity.changePassword(passwordEncoder.encode(request.getNewPassword()));
    }
}
