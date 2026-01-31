package com.groo.api.domain.policy.service;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.policy.entity.Policy;
import com.groo.domain.policy.entity.PolicyScrap;
import com.groo.domain.policy.repository.PolicyRepository;
import com.groo.domain.policy.repository.PolicyScrapRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class PolicyScrapService {

    private final PolicyRepository policyRepository;
    private final PolicyScrapRepository policyScrapRepository;

    /**
     * [스크랩 생성]
     */
    public void createScrap(Long memberId, Long policyId) {
        // 1. 정책 존재 여부 확인
        Policy policy = policyRepository.findById(policyId)
                .orElseThrow(() -> new BasicException(ErrorCode.POLICY_NOT_FOUND));

        // 2. 이미 스크랩했는지 확인
        if (policyScrapRepository.existsByMemberIdAndPolicy_PolicyId(memberId, policyId)) {
            throw new BasicException(ErrorCode.ALREADY_SCRAPPED);
        }

        // 3. 저장
        PolicyScrap scrap = PolicyScrap.of(memberId, policy);
        policyScrapRepository.save(scrap);
    }

    /**
     * [스크랩 취소]
     */
    public void deleteScrap(Long memberId, Long policyId) {
        // 1. 정책 존재 여부 확인
        if (!policyRepository.existsById(policyId)) {
            throw new BasicException(ErrorCode.POLICY_NOT_FOUND);
        }

        // 2. 스크랩 존재 여부 확인
        if (!policyScrapRepository.existsByMemberIdAndPolicy_PolicyId(memberId, policyId)) {
            throw new BasicException(ErrorCode.NOT_SCRAPPED);
        }

        // 3. 삭제
        policyScrapRepository.deleteByMemberIdAndPolicy_PolicyId(memberId, policyId);
    }
}
