package com.groo.api.domain.policy.service;

import com.groo.api.domain.policy.dto.PolicyDetailResponse;
import com.groo.api.domain.policy.dto.PolicyListResponse;
import com.groo.api.domain.policy.dto.PolicySearchRequest;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.policy.entity.Policy;
import com.groo.domain.policy.entity.PolicyScrap;
import com.groo.domain.policy.repository.PolicyRepository;
import com.groo.domain.policy.repository.PolicyScrapRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PolicyApiService {

    private final PolicyRepository policyRepository;
    private final PolicyScrapRepository policyScrapRepository;

    /**
     * [정책 목록 조회] 필터링 및 페이징 적용
     * 
     * @param memberId 로그인 사용자 ID (비로그인 시 null)
     */
    public Page<PolicyListResponse> getPolicies(PolicySearchRequest request, Pageable pageable, Long memberId) {
        // 1. QueryDSL로 조건에 맞는 정책 조회
        Page<Policy> policies = policyRepository.findAllByFilters(
                request.getRegion(),
                request.getCategory(),
                request.getKeyword(),
                request.getAge(),
                request.getSortBy(),
                true, // 사용자용 API는 공개된 정책만 조회
                pageable);

        // 2. 스크랩 여부 확인을 위한 Set 생성 (비로그인 시 빈 Set)
        // 성능 최적화: 현재 페이지의 정책 ID들에 대해서만 조회하거나, 유저의 전체 스크랩 ID를 가져옴.
        // 여기서는 간단하게 현재 조회된 정책들에 대해서만 in 쿼리로 조회하는 것이 좋음.
        // 하지만 Repository에 그런 메서드가 없으므로, 일단 유저가 스크랩한 모든 Policy를 가져와서 ID만 추출하거나,
        // N+1을 감수하고 루프 돌거나, PolicyScrapRepository에 메서드 추가가 필요함.
        // 일단은 findAllByMemberId가 없으므로 루프 방식으로 구현하되, 추후 최적화 권장.

        // (수정) N+1 방지를 위해 현재 유저가 스크랩한 정책 ID 목록을 가져오는 것이 좋음.
        // PolicyScrapRepository에 findAllByMemberId 필요. 없으면 일단 단순 반복 호출.

        return policies.map(policy -> {
            boolean isScrapped = false;
            if (memberId != null) {
                isScrapped = policyScrapRepository.existsByMemberIdAndPolicy_PolicyId(memberId, policy.getPolicyId());
            }
            return PolicyListResponse.from(policy, isScrapped);
        });
    }

    /**
     * [정책 상세 조회]
     * 
     * @param memberId 로그인 사용자 ID (비로그인 시 null)
     */
    public PolicyDetailResponse getPolicyDetail(Long policyId, Long memberId) {
        // 1. 엔티티 조회
        Policy policy = policyRepository.findById(policyId)
                .orElseThrow(() -> new BasicException(ErrorCode.POLICY_NOT_FOUND));

        // 2. 스크랩 여부 확인
        boolean isScrapped = false;
        if (memberId != null) {
            isScrapped = policyScrapRepository.existsByMemberIdAndPolicy_PolicyId(memberId, policyId);
        }

        return PolicyDetailResponse.from(policy, isScrapped);
    }
}
