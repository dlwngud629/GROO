package com.groo.api.domain.child.service;

import com.groo.api.domain.child.dto.ChildCreateRequest;
import com.groo.api.domain.child.dto.ChildUpdateRequest;
import com.groo.api.domain.child.dto.ChildResponse;
import com.groo.api.domain.child.dto.ChildDetailResponse;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.repository.MemberRepository;
import com.groo.domain.member.service.MemberService;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ChildApiService {

    private final MemberService memberService;
    private final MemberRepository memberRepository;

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

    /**
     * 아이 목록 조회
     */
    @Transactional(readOnly = true)
    public List<ChildResponse> getChildren(Long parentMemberId) {
        Member parent = memberService.findMember(parentMemberId);
        return memberRepository.findByParentMember(parent).stream()
                .map(ChildResponse::from)
                .toList();
    }

    /**
     * 아이 상세 조회
     */
    @Transactional(readOnly = true)
    public ChildDetailResponse getChildDetail(Long parentMemberId, Long childId) {
        Member child = memberService.findMember(childId);

        // 자녀인지 검증 (권한 체크)
        if (child.getParentMember() == null || !child.getParentMember().getMemberId().equals(parentMemberId)) {
            throw new BasicException(ErrorCode.CHILD_ACCESS_DENIED);
        }

        return ChildDetailResponse.from(child);
    }

    /**
     * 아이 정보 수정
     */
    @Transactional
    public void updateChild(Long parentMemberId, Long childId, ChildUpdateRequest request) {
        Member child = memberService.findMember(childId);

        // 권한 검증
        if (child.getParentMember() == null || !child.getParentMember().getMemberId().equals(parentMemberId)) {
            throw new BasicException(ErrorCode.CHILD_ACCESS_DENIED);
        }

        // 닉네임 중복 검사
        if (request.getNickname() != null && !request.getNickname().equals(child.getNickname())) {
            if (memberRepository.existsByParentMemberAndNickname(child.getParentMember(), request.getNickname())) {
                throw new BasicException(ErrorCode.MEMBER_NICKNAME_DUPLICATE);
            }
        }

        child.updateChildInfo(
                request.getNickname(),
                request.getBirthDate(),
                request.getGender(),
                request.getProfileImageUrl()
        );
    }

    /**
     * 아이 삭제
     */
    @Transactional
    public void deleteChild(Long parentMemberId, Long childId) {
        Member child = memberService.findMember(childId);

        // 권한 검증
        if (child.getParentMember() == null || !child.getParentMember().getMemberId().equals(parentMemberId)) {
            throw new BasicException(ErrorCode.CHILD_ACCESS_DENIED);
        }

        // 삭제
        memberService.deleteMember(child);
    }
}
