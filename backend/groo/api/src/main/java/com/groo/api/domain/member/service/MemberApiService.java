package com.groo.api.domain.member.service;

import com.groo.api.domain.member.dto.MemberCreateRequest;
import com.groo.api.domain.member.dto.MemberUpdateRequest;
import com.groo.api.domain.member.dto.PasswordChangeRequest;
import com.groo.api.domain.member.dto.MemberResponse;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.entity.MemberIdentity;
import com.groo.domain.member.service.MemberService;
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
    private final PasswordEncoder passwordEncoder;
    private final StringRedisTemplate redisTemplate;

    private static final String VERIFIED_PREFIX = "EMAIL_VERIFIED:";

    /**
     * 회원 가입 API 로직
     */
    @Transactional
    public Long register(MemberCreateRequest request) {
        // 0. 이메일 인증 여부 확인
        String verifiedKey = VERIFIED_PREFIX + request.getEmail();
        String isVerified = redisTemplate.opsForValue().get(verifiedKey);

        if (isVerified == null || !isVerified.equals("VERIFIED")) {
            throw new BasicException(ErrorCode.EMAIL_NOT_VERIFIED);
        }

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
        Long memberId = memberService.join(member, identity);

        // 4. 가입 성공 시 인증 상태 데이터 삭제 (Cleanup)
        redisTemplate.delete(verifiedKey);

        return memberId;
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
