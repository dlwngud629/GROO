package com.groo.api.domain.member.service;

import com.groo.api.domain.member.dto.MemberCreateRequest;
import com.groo.api.domain.member.dto.MemberResponse;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.entity.MemberIdentity;
import com.groo.domain.member.service.MemberService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MemberApiService {

    private final MemberService memberService;
    private final PasswordEncoder passwordEncoder;

    /**
     * 회원 가입 API 로직
     */
    @Transactional
    public Long register(MemberCreateRequest request) {
        // 1. DTO -> Member Entity 변환
        Member member = Member.builder()
                .nickname(request.getNickname())
                .birthDate(request.getBirthDate())
                .gender(request.getGender()) // 추가됨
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
}