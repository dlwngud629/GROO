package com.groo.domain.policy.repository;

import com.groo.domain.policy.entity.PolicyScrap;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PolicyScrapRepository extends JpaRepository<PolicyScrap, Long> {
    boolean existsByMemberIdAndPolicy_PolicyId(Long memberId, Long policyId);

    void deleteByMemberIdAndPolicy_PolicyId(Long memberId, Long policyId);
    // 추가적인 조회 메서드 필요 시 선언
}
