package com.groo.api.domain.policy.service;

import com.groo.api.domain.policy.dto.PolicyDetailResponse;
import com.groo.api.domain.policy.dto.PolicyListResponse;
import com.groo.api.domain.policy.dto.PolicySearchRequest;
import com.groo.common.exception.BasicException;
import com.groo.common.error.ErrorCode;
import com.groo.domain.policy.entity.Policy;
import com.groo.domain.policy.repository.PolicyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PolicyApiService {

    private final PolicyRepository policyRepository;
    
    // TODO: Phase 4에서 PolicyScrapRepository 주입 필요

    /**
     * [정책 목록 조회] 필터링 및 페이징 적용
     */
    public Page<PolicyListResponse> getPolicies(PolicySearchRequest request, Pageable pageable) {
        // 1. QueryDSL로 조건에 맞는 정책 조회
        Page<Policy> policies = policyRepository.findAllByFilters(
                request.getRegion(),
                request.getCategory(),
                request.getKeyword(),
                pageable
        );

        // 2. DTO 변환
        // TODO: 로그인된 사용자의 스크랩 여부 확인 로직 추가 필요 (현재는 false 고정)
        boolean isScrapped = false;

        return policies.map(policy -> PolicyListResponse.from(policy, isScrapped));
    }

    /**
     * [정책 상세 조회]
     */
    public PolicyDetailResponse getPolicyDetail(Long policyId) {
        // 1. 엔티티 조회
        Policy policy = policyRepository.findById(policyId)
                .orElseThrow(() -> new BasicException(ErrorCode.POLICY_NOT_FOUND));

        // 2. DTO 변환
        // TODO: 로그인된 사용자의 스크랩 여부 확인 로직 추가 필요
        boolean isScrapped = false;

        return PolicyDetailResponse.from(policy, isScrapped);
    }
}
