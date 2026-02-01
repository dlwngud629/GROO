package com.groo.api.domain.child.service;

import com.groo.api.domain.child.dto.ChildCreateRequest;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.service.MemberService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ChildApiService {

    private final MemberService memberService;

    /**
     * 아이 추가 (등록)
     */
    @Transactional
    public Long createChild(Long parentMemberId, ChildCreateRequest request) {
        // 1. 부모 조회
        Member parent = memberService.findMember(parentMemberId);

        // 2. Child Entity 생성 (Member 엔티티 활용)
        Member child = Member.builder()
                .nickname(request.getNickname())
                .birthDate(request.getBirthDate())
                .gender(request.getGender())
                .profileImageUrl(request.getProfileImageUrl())
                .parentMember(parent) // 부모 설정
                .region(parent.getRegion()) // 지역 정보는 부모를 따름
                .city(parent.getCity())
                .adminYn("N")
                .build();

        // 3. 도메인 서비스 호출
        return memberService.addChild(parent, child);
    }
}
