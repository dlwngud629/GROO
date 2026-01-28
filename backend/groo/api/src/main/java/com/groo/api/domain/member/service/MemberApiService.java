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

    private final MemberService memberService; // 도메인 서비스 의존
    private final PasswordEncoder passwordEncoder; // 비밀번호 암호화용 (Security 설정 필요)

    /**
     * 회원 가입 API 로직
     */
    @Transactional
    public Long register(MemberCreateRequest request) {
        // 1. DTO -> Member Entity 변환
        Member member = Member.builder()
                .nickname(request.getNickname())
                .userName(request.getUserName())
                .birthDate(request.getBirthDate())
                .region(request.getRegion())
                .city(request.getCity())
                .build();

        // 2. DTO -> MemberIdentity Entity 변환
        MemberIdentity identity = MemberIdentity.builder()
                .member(member) // 중요: 양쪽 연결을 위해 Member 객체 주입
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword())) // 암호화
                .socialLoginYn("N") // 일반 가입이므로 N
                .build();

        // 3. 도메인 서비스 호출 (저장 위임)
        return memberService.join(member, identity);
    }

    /**
     * 회원 조회 API 로직
     */
    @Transactional(readOnly = true)
    public MemberResponse getMember(Long memberId) {
        Member member = memberService.findMember(memberId);
        // Entity를 그대로 반환하지 않고 DTO로 변환해서 반환
        return MemberResponse.from(member);
    }
}