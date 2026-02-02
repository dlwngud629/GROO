package com.groo.api.domain.policy.service;

import com.groo.api.domain.policy.dto.PolicyListResponse;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.repository.MemberRepository;
import com.groo.domain.policy.entity.Policy;
import com.groo.domain.policy.repository.PolicyRepository;
import com.groo.domain.policy.repository.PolicyScrapRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

/**
 * [정책 추천 서비스]
 * 회원 정보 및 가족 구성원 정보를 기반으로 맞춤 정책을 추천합니다.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PolicyRecommendationService {

    private final MemberRepository memberRepository;
    private final PolicyRepository policyRepository;
    private final PolicyScrapRepository policyScrapRepository;

    /**
     * 맞춤 정책 추천
     * 1. 회원의 지역 정보 조회 (부모/자녀 동일 가정)
     * 2. 가족 구성원(본인, 부모, 형제자매/자녀) 전체 조회
     * 3. 가족 구성원들의 나이 추출
     * 4. 지역 + 나이(OR 조건) 기반 정책 필터링
     * 5. DTO 변환 및 스크랩 여부 확인
     */
    @Transactional(readOnly = true)
    public Page<PolicyListResponse> recommendPolicies(Long memberId, Pageable pageable) {
        // 1. 현재 회원 조회
        Member currentMember = memberRepository.findById(memberId)
                .orElseThrow(() -> new BasicException(ErrorCode.MEMBER_NOT_FOUND));

        // 2. 가족 단위(Family Unit) 식별
        List<Member> familyMembers = new ArrayList<>();

        if (currentMember.getParentMember() == null) {
            // Case A: 현재 회원이 '부모(세대주)'인 경우
            // -> 본인 + 본인의 자녀들
            familyMembers.add(currentMember);
            familyMembers.addAll(currentMember.getChildren());
        } else {
            // Case B: 현재 회원이 '자녀'인 경우
            // -> 부모 + 부모의 모든 자녀(본인 포함 형제자매)
            Member parent = currentMember.getParentMember();
            familyMembers.add(parent);
            familyMembers.addAll(parent.getChildren());
        }

        // 3. 필터링 조건 추출
        // - 지역: 현재 회원의 지역 기준
        String region = currentMember.getRegion();
        if (region == null || region.isBlank()) {
            region = "전국";
        }

        // - 나이: 가족 구성원들의 나이 리스트 (중복 제거)
        List<Integer> ages = familyMembers.stream()
                .map(Member::getAge)
                .filter(Objects::nonNull)
                .distinct()
                .collect(Collectors.toList());

        log.info("[정책 추천] 회원ID: {}, 지역: {}, 대상 나이 목록: {}", memberId, region, ages);

        // 4. 정책 검색
        Page<Policy> policies = policyRepository.findAllByRegionAndAges(region, ages, pageable);

        // 5. DTO 변환 (스크랩 여부 확인)
        return policies.map(policy -> {
            boolean isScrapped = policyScrapRepository.existsByMemberIdAndPolicy_PolicyId(memberId,
                    policy.getPolicyId());
            return PolicyListResponse.from(policy, isScrapped);
        });
    }
}
