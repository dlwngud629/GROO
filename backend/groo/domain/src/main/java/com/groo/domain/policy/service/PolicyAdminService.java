package com.groo.domain.policy.service;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.policy.entity.Policy;
import com.groo.domain.policy.repository.PolicyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PolicyAdminService {

    private final PolicyRepository policyRepository;

    @Transactional
    public void updatePolicyVisibility(Long policyId, boolean isVisible) {
        Policy policy = policyRepository.findById(policyId)
                .orElseThrow(() -> new BasicException(ErrorCode.POLICY_NOT_FOUND));
        policy.updateVisibility(isVisible);
    }
}
